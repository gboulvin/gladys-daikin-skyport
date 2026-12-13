import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SkyportClient, SkyportError } from '../src/skyport.js';

const json = (body, status = 200) => ({
  ok: status < 400,
  status,
  text: async () => JSON.stringify(body),
});

test('the client logs in once, then reuses the token', async (t) => {
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    seen.push({ url, method: init.method, auth: init.headers.Authorization });
    if (url.endsWith('/users/auth/login')) {
      return json({ accessToken: 'tok', refreshToken: 'ref', accessTokenExpiresIn: 3600 });
    }
    return json([{ id: 'abc' }]);
  });
  const client = new SkyportClient({ email: 'a@b.c', password: 'pw' });
  assert.deepEqual(await client.listDevices(), [{ id: 'abc' }]);
  await client.listDevices();
  assert.equal(seen.filter((call) => call.url.endsWith('/login')).length, 1);
  assert.equal(seen.at(-1).auth, 'Bearer tok');
});

test('a 401 triggers one fresh login and a retry', async (t) => {
  let logins = 0;
  let first = true;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/users/auth/login')) {
      logins += 1;
      return json({ accessToken: `tok${logins}`, accessTokenExpiresIn: 3600 });
    }
    if (first) {
      first = false;
      return json({}, 401);
    }
    return json({ mode: 1 });
  });
  const client = new SkyportClient({ email: 'a@b.c', password: 'pw' });
  assert.deepEqual(await client.getDeviceData('abc'), { mode: 1 });
  assert.equal(logins, 2);
});

test('putting data sends the changes as JSON', async (t) => {
  let sent;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.endsWith('/login')) return json({ accessToken: 't', accessTokenExpiresIn: 3600 });
    sent = { url, method: init.method, body: JSON.parse(init.body) };
    return json({});
  });
  const client = new SkyportClient({ email: 'a@b.c', password: 'pw' });
  await client.setDeviceData('abc', { mode: 2 });
  assert.equal(sent.method, 'PUT');
  assert.match(sent.url, /\/deviceData\/abc$/);
  assert.deepEqual(sent.body, { mode: 2 });
});

test('errors are explicit and never leak the password', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => json({}, 500));
  const client = new SkyportClient({ email: 'a@b.c', password: 'topsecret' });
  await assert.rejects(client.listDevices(), (err) => {
    assert.ok(err instanceof SkyportError);
    assert.ok(!err.message.includes('topsecret'));
    return true;
  });
  await assert.rejects(new SkyportClient().login(), /not configured/);
});
