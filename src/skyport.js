// -----------------------------------------------------------------------------
// Client of the Daikin Skyport cloud API (the one the Daikin ONE+ app uses).
//
// The thermostat has no documented local API: everything goes through the
// cloud. Tokens live in memory only; the password is never logged.
// -----------------------------------------------------------------------------

export const API_URL = 'https://api.daikinskyport.com';

// Refresh the access token a little before it expires.
const EXPIRY_MARGIN_MS = 60_000;
const REQUEST_TIMEOUT_MS = 15_000;

export class SkyportError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'SkyportError';
    this.status = status;
  }
}

export class SkyportClient {
  constructor({ email, password, baseUrl = API_URL } = {}) {
    this.email = email;
    this.password = password;
    this.baseUrl = baseUrl;
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = 0;
  }

  async #request(method, path, { body, token } = {}) {
    let response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new SkyportError(`Daikin Skyport is unreachable: ${err.message}`);
    }
    if (!response.ok) {
      throw new SkyportError(`Daikin Skyport answered HTTP ${response.status}`, response.status);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  #storeTokens(data) {
    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken ?? this.refreshToken;
    this.expiresAt = Date.now() + Number(data.accessTokenExpiresIn ?? 3600) * 1000;
  }

  async login() {
    if (!this.email || !this.password) {
      throw new SkyportError('The Daikin Skyport account is not configured');
    }
    const data = await this.#request('POST', '/users/auth/login', {
      body: { email: this.email, password: this.password },
    });
    if (!data.accessToken) {
      throw new SkyportError('Daikin Skyport refused the login', 401);
    }
    this.#storeTokens(data);
  }

  async #token() {
    if (this.accessToken && Date.now() < this.expiresAt - EXPIRY_MARGIN_MS) {
      return this.accessToken;
    }
    if (this.refreshToken) {
      try {
        const data = await this.#request('POST', '/users/auth/token', {
          body: { email: this.email, refreshToken: this.refreshToken },
        });
        if (data.accessToken) {
          this.#storeTokens(data);
          return this.accessToken;
        }
      } catch {
        // Fall back to a full login below.
      }
    }
    await this.login();
    return this.accessToken;
  }

  async #authed(method, path, body) {
    try {
      return await this.#request(method, path, { body, token: await this.#token() });
    } catch (err) {
      if (err.status !== 401) throw err;
      // The token was revoked: one fresh login, then give up.
      this.accessToken = null;
      this.refreshToken = null;
      return this.#request(method, path, { body, token: await this.#token() });
    }
  }

  /** @returns {Promise<Array<{ id: string, name: string, model?: string }>>} */
  listDevices() {
    return this.#authed('GET', '/devices');
  }

  getDeviceData(id) {
    return this.#authed('GET', `/deviceData/${encodeURIComponent(id)}`);
  }

  setDeviceData(id, changes) {
    return this.#authed('PUT', `/deviceData/${encodeURIComponent(id)}`, changes);
  }
}
