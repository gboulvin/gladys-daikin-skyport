// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Each handler receives the RESOLVED
// fields and returns the declared outputs. Scene TRIGGERS need no handler: the
// thermostat service fires them with publishSceneEvent (src/devices/index.js).
// -----------------------------------------------------------------------------

import { FEATURE, MODE_KEYS } from './devices/thermostat.js';

export function createSceneActions(service) {
  return {
    async set_mode(gladys, { fields }) {
      const mode = MODE_KEYS.indexOf(fields.mode);
      if (mode === -1) throw new Error(`Unknown mode: ${fields.mode}`);
      await service.command(gladys, fields.device, FEATURE.MODE, mode);
      return { mode: fields.mode };
    },

    async set_temperature(gladys, { fields }) {
      const temperature = Number(fields.temperature);
      await service.command(gladys, fields.device, FEATURE.SETPOINT, temperature);
      return { temperature };
    },

    async refresh_thermostats(gladys) {
      return { count: await service.refreshAll(gladys) };
    },
  };
}
