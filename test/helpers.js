import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createThermostatService } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ email: 'me@example.com', password: 'secret' });

// A raw Skyport payload, as the cloud returns it.
export const RAW = {
  tempIndoor: 21.5,
  humIndoor: 45,
  tempOutdoor: 8,
  mode: 1,
  cspHome: 25,
  hspHome: 20,
  equipmentStatus: 3,
  fanCirculate: 0,
  fanCirculateSpeed: 1,
};

/** A fake Skyport cloud: one thermostat, commands applied to its data. */
export function fakeSkyport(raw = { ...RAW }) {
  const calls = { puts: [] };
  const client = {
    calls,
    raw,
    listDevices: async () => [{ id: 'abc123', name: 'Living room' }],
    getDeviceData: async () => ({ ...raw }),
    setDeviceData: async (id, changes) => {
      calls.puts.push({ id, changes });
      Object.assign(raw, changes);
    },
  };
  return client;
}

export async function setup(raw) {
  const gladys = createFakeGladys();
  const client = fakeSkyport(raw);
  const service = createThermostatService({ clientFactory: () => client });
  service.configure(config);
  const [device] = await service.discover(gladys);
  return { gladys, client, service, device };
}
