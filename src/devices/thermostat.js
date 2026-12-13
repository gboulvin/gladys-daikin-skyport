// -----------------------------------------------------------------------------
// Device type: Daikin ONE+ thermostat (one per Skyport device of the account).
//
// Pure functions: the Skyport payload -> Gladys features, and a Gladys command
// -> the Skyport fields to change. No network here (see src/skyport.js).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'thermostat';

// Feature keys, kept in one place so discovery, polling and commands agree.
export const FEATURE = {
  TEMPERATURE: 'temperature',
  HUMIDITY: 'humidity',
  OUTDOOR_TEMPERATURE: 'outdoor-temperature',
  SETPOINT: 'setpoint',
  MODE: 'mode',
  OPERATING_STATE: 'operating-state',
  FAN_MODE: 'fan-mode',
  FAN_SPEED: 'fan-speed',
};

// Skyport `mode` 0..3 (4, emergency heat, reads as heat). Gladys keeps the
// same numbers; the keys are what scenes and triggers use.
export const MODE_KEYS = ['off', 'heat', 'cool', 'auto'];
export const OPERATING_KEYS = ['idle', 'heating', 'cooling', 'fan'];
export const FAN_MODE_KEYS = ['auto', 'on', 'schedule'];
export const FAN_SPEED_KEYS = ['low', 'medium', 'high'];

// Skyport `equipmentStatus`: 1 cooling, 2 over-cooling (dehumidify), 3 heating,
// 4 fan only, 5 idle -> index in OPERATING_KEYS.
const EQUIPMENT_STATUS = { 1: 2, 2: 2, 3: 1, 4: 3, 5: 0 };

// Setpoint range accepted by the thermostat, in °C.
export const SETPOINT_MIN = 10;
export const SETPOINT_MAX = 32;

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/**
 * Read the Skyport `deviceData` payload. A field the thermostat did not send
 * is left out, so its feature keeps its last state.
 */
export function parseData(data = {}) {
  const mode = data.mode === 4 ? 1 : data.mode;
  const parsed = {
    [FEATURE.TEMPERATURE]: data.tempIndoor,
    [FEATURE.HUMIDITY]: data.humIndoor,
    [FEATURE.OUTDOOR_TEMPERATURE]: data.tempOutdoor,
    [FEATURE.MODE]: mode,
    [FEATURE.SETPOINT]: mode === 1 ? data.hspHome : data.cspHome,
    [FEATURE.OPERATING_STATE]: EQUIPMENT_STATUS[data.equipmentStatus],
    [FEATURE.FAN_MODE]: data.fanCirculate,
    [FEATURE.FAN_SPEED]: data.fanCirculateSpeed,
  };
  return Object.fromEntries(Object.entries(parsed).filter(([, value]) => isNumber(value)));
}

export function deviceExternalId(gladys, platformId) {
  return gladys.externalIds(DEVICE_TYPE, platformId).device;
}

export function featureKeyOf(gladys, platformId, featureExternalId) {
  const ids = gladys.externalIds(DEVICE_TYPE, platformId);
  return Object.values(FEATURE).find((key) => ids.feature(key) === featureExternalId);
}

const READ_ONLY = { read_only: true, has_feedback: false };
const COMMAND = { read_only: false, has_feedback: true };

/**
 * The discovery payload of one thermostat. Every feature carries name, min,
 * max, read_only and has_feedback (Gladys stores them NOT NULL).
 */
export function buildDevice(gladys, info) {
  const ids = gladys.externalIds(DEVICE_TYPE, info.id);
  const { TEMPERATURE_SENSOR, HUMIDITY_SENSOR, THERMOSTAT, FAN } = DEVICE_FEATURE_CATEGORIES;
  return {
    name: info.name || info.locationName || 'Daikin ONE+',
    external_id: ids.device,
    should_poll: true,
    // The user's own interval is applied by the poller (src/devices/index.js).
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Indoor temperature',
        external_id: ids.feature(FEATURE.TEMPERATURE),
        category: TEMPERATURE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.CELSIUS,
        min: -50,
        max: 60,
        ...READ_ONLY,
        keep_history: true,
      },
      {
        name: 'Indoor humidity',
        external_id: ids.feature(FEATURE.HUMIDITY),
        category: HUMIDITY_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        ...READ_ONLY,
        keep_history: true,
      },
      {
        name: 'Outdoor temperature',
        external_id: ids.feature(FEATURE.OUTDOOR_TEMPERATURE),
        category: TEMPERATURE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.CELSIUS,
        min: -50,
        max: 60,
        ...READ_ONLY,
        keep_history: true,
      },
      {
        name: 'Setpoint',
        external_id: ids.feature(FEATURE.SETPOINT),
        category: THERMOSTAT,
        type: DEVICE_FEATURE_TYPES.THERMOSTAT.TARGET_TEMPERATURE,
        unit: DEVICE_FEATURE_UNITS.CELSIUS,
        min: SETPOINT_MIN,
        max: SETPOINT_MAX,
        ...COMMAND,
        keep_history: true,
      },
      {
        name: 'Mode (0 off, 1 heat, 2 cool, 3 auto)',
        external_id: ids.feature(FEATURE.MODE),
        category: THERMOSTAT,
        type: DEVICE_FEATURE_TYPES.THERMOSTAT.MODE,
        min: 0,
        max: MODE_KEYS.length - 1,
        ...COMMAND,
        keep_history: true,
      },
      {
        name: 'Operating state (0 idle, 1 heating, 2 cooling, 3 fan)',
        external_id: ids.feature(FEATURE.OPERATING_STATE),
        category: THERMOSTAT,
        type: DEVICE_FEATURE_TYPES.THERMOSTAT.OPERATING_STATE,
        min: 0,
        max: OPERATING_KEYS.length - 1,
        ...READ_ONLY,
        keep_history: true,
      },
      {
        name: 'Fan (0 auto, 1 on, 2 schedule)',
        external_id: ids.feature(FEATURE.FAN_MODE),
        category: FAN,
        type: DEVICE_FEATURE_TYPES.FAN.MODE,
        min: 0,
        max: FAN_MODE_KEYS.length - 1,
        ...COMMAND,
        keep_history: false,
      },
      {
        name: 'Fan speed (0 low, 1 medium, 2 high)',
        external_id: ids.feature(FEATURE.FAN_SPEED),
        category: FAN,
        type: DEVICE_FEATURE_TYPES.FAN.SPEED,
        min: 0,
        max: FAN_SPEED_KEYS.length - 1,
        ...COMMAND,
        keep_history: false,
      },
    ],
  };
}

/**
 * Translate a Gladys command into the Skyport fields to PUT. `current` is the
 * last parsed data: the setpoint written depends on the running mode.
 * Throws on a value the thermostat would refuse.
 */
export function commandToChanges(featureKey, value, current = {}) {
  const number = Number(value);
  const oneOf = (keys) => Number.isInteger(number) && number >= 0 && number < keys.length;
  switch (featureKey) {
    case FEATURE.MODE:
      if (!oneOf(MODE_KEYS)) throw new Error(`Invalid mode: ${value}`);
      return { mode: number };
    case FEATURE.FAN_MODE:
      if (!oneOf(FAN_MODE_KEYS)) throw new Error(`Invalid fan mode: ${value}`);
      return { fanCirculate: number };
    case FEATURE.FAN_SPEED:
      if (!oneOf(FAN_SPEED_KEYS)) throw new Error(`Invalid fan speed: ${value}`);
      return { fanCirculateSpeed: number };
    case FEATURE.SETPOINT: {
      if (!Number.isFinite(number) || number < SETPOINT_MIN || number > SETPOINT_MAX) {
        throw new Error(`Setpoint must be between ${SETPOINT_MIN} and ${SETPOINT_MAX} °C`);
      }
      // schedOverride: hold the setpoint instead of the thermostat schedule
      // putting the previous one back at the next period.
      const field = current[FEATURE.MODE] === 1 ? 'hspHome' : 'cspHome';
      return { [field]: number, schedOverride: 1 };
    }
    default:
      throw new Error(`The feature "${featureKey}" cannot be controlled`);
  }
}
