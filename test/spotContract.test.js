import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { FEATURE, resetEventState, spotContract } from '../src/devices/spotContract.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { clearPriceCache } from '../src/prices.js';
import { normalizeConfig } from '../src/config.js';
import { dayRows, mockPrices } from './helpers.js';

const config = normalizeConfig({ margin: 0, vat: 'excluded' });
const day = (date) => ({ [date]: dayRows(date) });

test.beforeEach(() => {
  clearPriceCache();
  resetEventState();
});

test('Gladys accepts the discovery payload and every feature has its columns', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of buildDiscoveredDevices(gladys, config)[0].features) {
    assert.ok(feature.name.length > 0);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the device is polled every minute and routed back to its blueprint', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(findBlueprintByDevice(gladys, device), spotContract);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
  assert.equal(DEVICE_BLUEPRINTS.length, 1);
});

test('onPoll publishes the current, spot, next and average prices', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T10:30:00+01:00') });
  mockPrices(t, day('2026-01-10'));
  const gladys = createFakeGladys();
  await spotContract.onPoll(gladys, config);
  const id = (key) => `${spotContract.deviceExternalId(gladys)}:${key}`;
  assert.equal(gladys.fake.lastState(id(FEATURE.TOTAL)), 1);
  assert.equal(gladys.fake.lastState(id(FEATURE.SPOT)), 1);
  assert.equal(gladys.fake.lastState(id(FEATURE.NEXT)), 1.1);
  assert.equal(gladys.fake.lastState(id(FEATURE.AVERAGE)), 1.15);
});

test('the level trigger fires once per transition, not on the first read', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T01:30:00+01:00') });
  mockPrices(t, day('2026-01-10'));
  const gladys = createFakeGladys();
  await spotContract.onPoll(gladys, config);
  await spotContract.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first reads only record the level');

  t.mock.timers.tick(21 * 3600_000); // 22:30 → high
  await spotContract.onPoll(gladys, config);
  await spotContract.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'price_level_changed');
  assert.equal(event.data.level, 'high');
  assert.equal(event.data.previous_level, 'low');
});

test('the tomorrow trigger fires once per published day', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T14:00:00+01:00') });
  mockPrices(t, { ...day('2026-01-10'), ...day('2026-01-11') });
  const gladys = createFakeGladys();
  await spotContract.onPoll(gladys, config);
  await spotContract.onPoll(gladys, config);
  const events = gladys.fake.sceneEvents.filter((e) => e.key === 'tomorrow_prices_published');
  assert.equal(events.length, 1);
  assert.equal(events[0].data.date, '2026-01-11');
  assert.equal(events[0].data.min, 0);
});

test('the poller applies the refresh interval and retries a failed read', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T10:30:00+01:00') });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: spotContract.deviceExternalId(gladys) };
  const cfg = normalizeConfig({ poll_frequency: 300 });

  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(pollDevice(gladys, device, cfg), /503/);

  clearPriceCache();
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    status: 200,
    json: async () => dayRows('2026-01-10'),
  }));
  assert.equal(await pollDevice(gladys, device, cfg), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, cfg), false, 'skipped inside the interval');
  t.mock.timers.tick(4 * DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, cfg), true);
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, cfg), false);
});

test('the test_prices action answers in four languages', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T10:30:00+01:00') });
  mockPrices(t, day('2026-01-10'));
  const message = await spotContract.actions.test_prices(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /1\.00/);
  }
});

test('the refresh_prices scene action publishes and returns the declared outputs', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-01-10T10:30:00+01:00') });
  mockPrices(t, day('2026-01-10'));
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_prices(gladys, { config });
  assert.deepEqual(outputs, { price: 1, level: 'normal', area: 'NO1' });
  assert.ok(gladys.fake.states.length > 0);
});
