// -----------------------------------------------------------------------------
// Dashboard widget (manifest `widgets`): the thermostats at a glance. The
// device-bound tiles are LIVE (they follow the published states); the status
// rows and the refresh button come from this handler.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { MESSAGES } from './i18n.js';
import { FEATURE, MODE_KEYS, OPERATING_KEYS } from './devices/thermostat.js';

const logger = createLogger({ name: 'widgets' });

export const THERMOSTATS_WIDGET = 'thermostats';
export const REFRESH_ACTION = 'refresh';

// Keep the content inside the widget budget.
const MAX_THERMOSTATS = 3;

const STATE_COLORS = {
  idle: WIDGET_COLORS.NEUTRAL,
  heating: WIDGET_COLORS.DANGER,
  cooling: WIDGET_COLORS.INFO,
  fan: WIDGET_COLORS.NEUTRAL,
};

export function createWidgets(service) {
  return {
    [THERMOSTATS_WIDGET]: {
      async get(gladys) {
        logger.debug(`onWidgetGet <- ${THERMOSTATS_WIDGET}`);
        const thermostats = service.snapshot(gladys).slice(0, MAX_THERMOSTATS);
        const components = [];
        if (thermostats.length === 0) {
          components.push({
            type: 'text',
            variant: 'body',
            text: {
              en: 'No thermostat yet: configure the account.',
              fr: 'Pas encore de thermostat : configurez le compte.',
              de: 'Noch kein Thermostat: Konto konfigurieren.',
              es: 'Aún no hay termostatos: configure la cuenta.',
            },
          });
        }
        for (const thermostat of thermostats) {
          const mode = MODE_KEYS[thermostat.data[FEATURE.MODE]];
          const state = OPERATING_KEYS[thermostat.data[FEATURE.OPERATING_STATE]];
          components.push(
            { type: 'text', variant: 'heading', text: thermostat.name },
            {
              type: 'value',
              label: { en: 'Temperature', fr: 'Température', de: 'Temperatur', es: 'Temperatura' },
              icon: 'thermometer',
              device_feature: thermostat.featureId(FEATURE.TEMPERATURE),
            },
            {
              type: 'value',
              label: { en: 'Setpoint', fr: 'Consigne', de: 'Sollwert', es: 'Consigna' },
              icon: 'target',
              device_feature: thermostat.featureId(FEATURE.SETPOINT),
            },
            {
              type: 'status',
              items: [
                {
                  label: { en: 'Mode', fr: 'Mode', de: 'Modus', es: 'Modo' },
                  icon: 'settings',
                  value: mode ? MESSAGES.modes[mode] : '-',
                  color: WIDGET_COLORS.NEUTRAL,
                },
                {
                  label: { en: 'State', fr: 'État', de: 'Zustand', es: 'Estado' },
                  icon: 'activity',
                  value: state ? MESSAGES.states[state] : '-',
                  color: STATE_COLORS[state] ?? WIDGET_COLORS.NEUTRAL,
                },
              ],
            },
          );
        }
        components.push({
          type: 'button',
          label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
          icon: 'refresh-cw',
          style: 'secondary',
          action: { key: REFRESH_ACTION },
        });
        // The computed rows change with each poll: re-pull them often.
        return { ttl_seconds: 60, components };
      },

      async action(gladys, { actionKey }) {
        logger.info(`onWidgetAction <- ${THERMOSTATS_WIDGET}.${actionKey}`);
        if (actionKey === REFRESH_ACTION) {
          return MESSAGES.refreshed(await service.refreshAll(gladys));
        }
        throw new Error(`Unknown widget action: ${actionKey}`);
      },
    },
  };
}

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  gladys.requestWidgetRefresh(THERMOSTATS_WIDGET);
}
