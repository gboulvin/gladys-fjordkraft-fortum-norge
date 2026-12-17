import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { clearPriceCache } from '../src/prices.js';
import { SPOT_PRICES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { dayRows, mockPrices } from './helpers.js';

const config = normalizeConfig();
const widget = WIDGETS[SPOT_PRICES_WIDGET];

test.beforeEach(() => clearPriceCache());

async function getContent(t, gladys) {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T10:30:00+01:00') });
  mockPrices(t, { '2026-01-10': dayRows('2026-01-10') });
  return widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
}

test('the widget content is rendered exactly as sent', async (t) => {
  const content = await getContent(t, createFakeGladys());
  assert.deepEqual(validateWidgetContent(content), []);
  const chart = content.components.find((c) => c.type === 'chart');
  assert.equal(chart.series[0].points.length, 24);
});

test('the live tile references a feature the integration publishes', async (t) => {
  const gladys = createFakeGladys();
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const content = await getContent(t, gladys);
  const tiles = content.components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the refresh button re-reads the prices and answers a toast', async (t) => {
  const gladys = createFakeGladys();
  const content = await getContent(t, gladys);
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
  assert.ok(message.en && message.fr && message.de && message.es);
  assert.ok(gladys.fake.states.length > 0);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'unknown', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
