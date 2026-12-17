// -----------------------------------------------------------------------------
// Device: the "spot + margin" electricity contract of the user.
//
// One device, read by polling: current / next / average prices as sensors, and
// two scene triggers fired on what HAPPENS (the price level changes, tomorrow's
// prices are published).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { clearPriceCache, loadSnapshot } from '../prices.js';

const DEVICE_TYPE = 'spot-contract';
const logger = createLogger({ name: DEVICE_TYPE });

// Stable id of the contract device. The price area lives in the config, not in
// the id: changing it must not orphan the history and the dashboards.
const PLATFORM_DEVICE_ID = 'spot-plus-margin';

export const PRICE_LEVEL_TRIGGER = 'price_level_changed';
export const TOMORROW_TRIGGER = 'tomorrow_prices_published';

export const FEATURE = {
  TOTAL: 'total-price',
  SPOT: 'spot-price',
  NEXT: 'next-price',
  AVERAGE: 'average-price',
};

// NOK/kWh: no NOK unit in the SDK, the unit is in the feature name.
const priceFeature = (ids, key, name) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  min: -10,
  max: 100,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

// Last level and last announced day, to fire one event per transition.
let lastLevel;
let announcedTomorrow;

export function resetEventState() {
  lastLevel = undefined;
  announcedTomorrow = undefined;
}

export const spotContract = {
  key: DEVICE_TYPE,
  sceneTriggers: [PRICE_LEVEL_TRIGGER, TOMORROW_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Fjordkraft / Fortum Norge (spot + margin)',
      external_id: ids.device,
      should_poll: true,
      // The user's own refresh interval is applied by createPoller.
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        priceFeature(ids, FEATURE.TOTAL, 'Price now (NOK/kWh)'),
        priceFeature(ids, FEATURE.SPOT, 'Spot price now (NOK/kWh, excl. margin)'),
        priceFeature(ids, FEATURE.NEXT, 'Next price (NOK/kWh)'),
        priceFeature(ids, FEATURE.AVERAGE, "Today's average price (NOK/kWh)"),
      ],
    };
  },

  actions: {
    async test_prices(gladys, { config }) {
      clearPriceCache();
      const { current, area } = await loadSnapshot(config);
      const price = current.total.toFixed(2);
      return {
        en: `Price service OK: ${price} NOK/kWh now in ${area}.`,
        fr: `Service de prix OK : ${price} NOK/kWh actuellement en ${area}.`,
        de: `Preisdienst OK: derzeit ${price} NOK/kWh in ${area}.`,
        es: `Servicio de precios OK: ${price} NOK/kWh ahora en ${area}.`,
      };
    },
  },

  /** Read the prices, publish them, fire the events. Resolves the snapshot. */
  async onPoll(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const snapshot = await loadSnapshot(config);
    const { current, next, average, level, tomorrow } = snapshot;
    logger.info(`Price now ${current.total} NOK/kWh (${level})`);

    const states = [
      { device_feature_external_id: ids.feature(FEATURE.TOTAL), state: current.total },
      { device_feature_external_id: ids.feature(FEATURE.SPOT), state: current.spot },
      { device_feature_external_id: ids.feature(FEATURE.AVERAGE), state: average },
    ];
    if (next) {
      states.push({ device_feature_external_id: ids.feature(FEATURE.NEXT), state: next.total });
    }
    await gladys.publishStates(states);

    // One event per transition; the first read only records the level.
    if (lastLevel !== undefined && lastLevel !== level) {
      await gladys.publishSceneEvent(PRICE_LEVEL_TRIGGER, {
        level,
        previous_level: lastLevel,
        price: current.total,
        average,
        area: snapshot.area,
      });
    }
    lastLevel = level;

    if (tomorrow && announcedTomorrow !== tomorrow.date) {
      announcedTomorrow = tomorrow.date;
      await gladys.publishSceneEvent(TOMORROW_TRIGGER, {
        date: tomorrow.date,
        average: tomorrow.average,
        min: tomorrow.min,
        max: tomorrow.max,
        area: snapshot.area,
      });
    }
    return snapshot;
  },
};
