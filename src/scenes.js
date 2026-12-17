// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and keyed by the same
// `key`. Scene TRIGGERS are fired by the device (src/devices/spotContract.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { clearPriceCache } from './prices.js';
import { spotContract } from './devices/spotContract.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Re-read the prices now, publish them, and hand them to the next actions.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    clearPriceCache();
    const snapshot = await spotContract.onPoll(gladys, config);
    return { price: snapshot.current.total, level: snapshot.level, area: snapshot.area };
  },
};
