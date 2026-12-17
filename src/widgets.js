// -----------------------------------------------------------------------------
// Dashboard widget: the current price, today's curve and a refresh shortcut.
// Content is declarative (see the SDK README); texts are multi-language.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { clearPriceCache, loadSnapshot } from './prices.js';
import { FEATURE, spotContract } from './devices/spotContract.js';

const logger = createLogger({ name: 'widgets' });

export const SPOT_PRICES_WIDGET = 'spot_prices';
const ACTIONS = { REFRESH: 'refresh' };

const LEVELS = {
  low: {
    color: WIDGET_COLORS.SUCCESS,
    value: { en: 'Low', fr: 'Bas', de: 'Niedrig', es: 'Bajo' },
  },
  normal: {
    color: WIDGET_COLORS.NEUTRAL,
    value: { en: 'Normal', fr: 'Normal', de: 'Normal', es: 'Normal' },
  },
  high: {
    color: WIDGET_COLORS.DANGER,
    value: { en: 'High', fr: 'Élevé', de: 'Hoch', es: 'Alto' },
  },
};

export const WIDGETS = {
  [SPOT_PRICES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${SPOT_PRICES_WIDGET}`);
      const snapshot = await loadSnapshot(config);
      const level = LEVELS[snapshot.level];
      const ids = gladys.externalIds('spot-contract', 'spot-plus-margin');
      return {
        ttl_seconds: 300,
        components: [
          // Live tile bound to the device feature.
          {
            type: 'value',
            label: {
              en: 'Price now',
              fr: 'Prix actuel',
              de: 'Aktueller Preis',
              es: 'Precio actual',
            },
            icon: 'zap',
            device_feature: ids.feature(FEATURE.TOTAL),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Price level',
                  fr: 'Niveau de prix',
                  de: 'Preisniveau',
                  es: 'Nivel de precio',
                },
                icon: 'trending-up',
                value: level.value,
                color: level.color,
              },
              {
                label: {
                  en: 'Price area',
                  fr: 'Zone de prix',
                  de: 'Preiszone',
                  es: 'Zona de precio',
                },
                icon: 'map-pin',
                value: snapshot.area,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'chart',
            chart_type: 'stepline',
            title: {
              en: "Today's prices",
              fr: "Prix d'aujourd'hui",
              de: 'Heutige Preise',
              es: 'Precios de hoy',
            },
            unit: 'kr/kWh',
            now_marker: true,
            series: [
              {
                name: 'NOK/kWh',
                points: snapshot.entries.map((entry) => ({
                  t: new Date(entry.start).toISOString(),
                  v: entry.total,
                })),
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh prices',
              fr: 'Actualiser les prix',
              de: 'Preise aktualisieren',
              es: 'Actualizar precios',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${SPOT_PRICES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        clearPriceCache();
        await spotContract.onPoll(gladys, config);
        return {
          en: 'Prices refreshed.',
          fr: 'Prix actualisés.',
          de: 'Preise aktualisiert.',
          es: 'Precios actualizados.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
