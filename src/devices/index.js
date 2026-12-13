// -----------------------------------------------------------------------------
// Thermostat service: discovery, polling, commands and scene triggers of the
// Daikin Skyport thermostats of the account.
//
// One service instance holds the cloud client and the last known state of
// every thermostat (the dashboard widget reads it too).
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { SkyportClient } from '../skyport.js';
import {
  FEATURE,
  MODE_KEYS,
  OPERATING_KEYS,
  buildDevice,
  commandToChanges,
  deviceExternalId,
  featureKeyOf,
  parseData,
} from './thermostat.js';

const logger = createLogger({ name: 'thermostats' });

// Scene triggers the service fires (declared in the manifest `scene_triggers`).
export const MODE_CHANGED_TRIGGER = 'mode_changed';
export const OPERATING_STATE_CHANGED_TRIGGER = 'operating_state_changed';
export const SCENE_TRIGGER_KEYS = [MODE_CHANGED_TRIGGER, OPERATING_STATE_CHANGED_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

export function createThermostatService({ clientFactory = (cfg) => new SkyportClient(cfg) } = {}) {
  let client = null;
  let credentials = '';
  // platform id -> { info, data (parsed), lastRead }
  const thermostats = new Map();

  function configure(config) {
    const next = `${config.email}\n${config.password}`;
    if (next !== credentials || !client) {
      credentials = next;
      client = clientFactory({ email: config.email, password: config.password });
    }
  }

  function requireClient() {
    if (!client) throw new Error('The Daikin Skyport account is not configured');
    return client;
  }

  function platformIdOf(gladys, externalId) {
    for (const id of thermostats.keys()) {
      if (deviceExternalId(gladys, id) === externalId) return id;
    }
    return undefined;
  }

  /** List the thermostats of the account and build the discovery payload. */
  async function discover(gladys) {
    const list = await requireClient().listDevices();
    for (const info of list) {
      const known = thermostats.get(info.id);
      thermostats.set(info.id, { info, data: known?.data ?? {}, lastRead: known?.lastRead });
    }
    return list.map((info) => buildDevice(gladys, info));
  }

  async function publishChanges(gladys, id, previous, next) {
    const ids = gladys.externalIds('thermostat', id);
    const states = Object.entries(next).map(([key, value]) => ({
      device_feature_external_id: ids.feature(key),
      state: value,
    }));
    if (states.length > 0) await gladys.publishStates(states);

    // Triggers fire on a CHANGE only, never on the first read.
    const device = deviceExternalId(gladys, id);
    const base = { device, temperature: next[FEATURE.TEMPERATURE] ?? null };
    if (
      previous[FEATURE.MODE] !== undefined &&
      next[FEATURE.MODE] !== undefined &&
      previous[FEATURE.MODE] !== next[FEATURE.MODE]
    ) {
      await gladys.publishSceneEvent(MODE_CHANGED_TRIGGER, {
        ...base,
        mode: MODE_KEYS[next[FEATURE.MODE]],
        previous_mode: MODE_KEYS[previous[FEATURE.MODE]],
      });
    }
    if (
      previous[FEATURE.OPERATING_STATE] !== undefined &&
      next[FEATURE.OPERATING_STATE] !== undefined &&
      previous[FEATURE.OPERATING_STATE] !== next[FEATURE.OPERATING_STATE]
    ) {
      await gladys.publishSceneEvent(OPERATING_STATE_CHANGED_TRIGGER, {
        ...base,
        state: OPERATING_KEYS[next[FEATURE.OPERATING_STATE]],
      });
    }
  }

  /** Read one thermostat from the cloud and publish what changed. */
  async function refresh(gladys, id) {
    const entry = thermostats.get(id);
    if (!entry) throw new Error(`Unknown thermostat: ${id}`);
    const parsed = parseData(await requireClient().getDeviceData(id));
    const previous = entry.data;
    entry.data = { ...previous, ...parsed };
    entry.lastRead = Date.now();
    await publishChanges(gladys, id, previous, parsed);
    return entry.data;
  }

  async function refreshAll(gladys) {
    if (thermostats.size === 0) await discover(gladys);
    for (const id of thermostats.keys()) {
      await refresh(gladys, id);
    }
    return thermostats.size;
  }

  /**
   * `onPoll` dispatcher: reads at the interval the user chose (Gladys polls
   * once a minute at most). Resolves true when read, false when skipped.
   */
  async function poll(gladys, device, config) {
    let id = platformIdOf(gladys, device.external_id);
    if (id === undefined) {
      await discover(gladys);
      id = platformIdOf(gladys, device.external_id);
    }
    if (id === undefined) return false;
    const { lastRead } = thermostats.get(id);
    if (
      lastRead !== undefined &&
      Date.now() - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await refresh(gladys, id);
    return true;
  }

  /** Run a Gladys command (`onSetValue`) and publish the confirmed state. */
  async function setValue(gladys, device, feature, value) {
    const id = platformIdOf(gladys, device.external_id);
    if (id === undefined) throw new Error(`Unknown thermostat: ${device.external_id}`);
    const key = featureKeyOf(gladys, id, feature.external_id);
    await applyCommand(gladys, id, key, value);
  }

  async function applyCommand(gladys, id, key, value) {
    const entry = thermostats.get(id);
    // The setpoint written depends on the running mode: know it first.
    if (entry.data[FEATURE.MODE] === undefined) await refresh(gladys, id);
    const changes = commandToChanges(key, value, entry.data);
    logger.info(`Command ${key} -> thermostat ${id}`);
    await requireClient().setDeviceData(id, changes);
    // Read back what the thermostat confirms (has_feedback).
    await refresh(gladys, id);
  }

  /** Command by thermostat external_id and feature key (scenes, widgets). */
  async function command(gladys, deviceId, key, value) {
    const id = platformIdOf(gladys, deviceId);
    if (id === undefined) throw new Error(`Unknown thermostat: ${deviceId}`);
    await applyCommand(gladys, id, key, value);
    return thermostats.get(id).data;
  }

  /** Account check for the `test_connection` action. */
  async function testConnection() {
    const list = await requireClient().listDevices();
    return list.length;
  }

  /** Last known state of every thermostat, for the dashboard widget. */
  function snapshot(gladys) {
    return [...thermostats.entries()].map(([id, { info, data }]) => ({
      externalId: deviceExternalId(gladys, id),
      featureId: (key) => gladys.externalIds('thermostat', id).feature(key),
      name: info.name || info.locationName || id,
      data,
    }));
  }

  return {
    configure,
    discover,
    refresh,
    refreshAll,
    poll,
    setValue,
    command,
    testConnection,
    snapshot,
  };
}
