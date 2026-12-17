import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearPriceCache, loadSnapshot, osloDate, totalPrice } from '../src/prices.js';
import { normalizeConfig } from '../src/config.js';
import { dayRows, mockPrices } from './helpers.js';

const config = normalizeConfig({ price_area: 'NO1', margin: 10, vat: 'included' });

test.beforeEach(() => clearPriceCache());

test('totalPrice = (spot + margin) with 25 % VAT, no VAT in NO4 or when excluded', () => {
  assert.equal(totalPrice(1, config), 1.375); // (100 + 10) / 100 * 1.25
  assert.equal(totalPrice(1, { ...config, vat: 'excluded' }), 1.1);
  assert.equal(totalPrice(1, { ...config, price_area: 'NO4' }), 1.1);
});

test('osloDate uses the Norwegian calendar day', () => {
  assert.equal(osloDate(new Date('2026-01-10T23:30:00Z')), '2026-01-11');
});

test('loadSnapshot picks the current and next interval and the day statistics', async (t) => {
  mockPrices(t, { '2026-01-10': dayRows('2026-01-10') });
  const now = new Date('2026-01-10T10:30:00+01:00'); // hour 10 → spot 1.0
  const snapshot = await loadSnapshot(config, now);
  assert.equal(snapshot.current.spot, 1);
  assert.equal(snapshot.current.total, 1.375);
  assert.equal(snapshot.next.spot, 1.1);
  assert.equal(snapshot.entries.length, 24);
  assert.equal(snapshot.min, totalPrice(0, config));
  assert.equal(snapshot.max, totalPrice(2.3, config));
  assert.equal(snapshot.level, 'normal');
  assert.equal(snapshot.tomorrow, null, 'tomorrow is not asked before 13:00');
});

test('the level is low or high against the day average', async (t) => {
  mockPrices(t, { '2026-01-10': dayRows('2026-01-10') });
  assert.equal((await loadSnapshot(config, new Date('2026-01-10T01:00:00+01:00'))).level, 'low');
  assert.equal((await loadSnapshot(config, new Date('2026-01-10T22:00:00+01:00'))).level, 'high');
});

test('tomorrow is read after 13:00, and a missing day is not asked at every poll', async (t) => {
  const calls = mockPrices(t, { '2026-01-10': dayRows('2026-01-10') });
  const now = new Date('2026-01-10T14:00:00+01:00');
  assert.equal((await loadSnapshot(config, now)).tomorrow, null);
  await loadSnapshot(config, new Date(now.getTime() + 60_000));
  assert.equal(calls.length, 2, 'today once, tomorrow once (404 cached)');

  clearPriceCache();
  mockPrices(t, { '2026-01-10': dayRows('2026-01-10'), '2026-01-11': dayRows('2026-01-11') });
  const { tomorrow } = await loadSnapshot(config, now);
  assert.equal(tomorrow.date, '2026-01-11');
});

test('loadSnapshot fails when today has no price, or the API is down', async (t) => {
  mockPrices(t, {});
  await assert.rejects(loadSnapshot(config, new Date('2026-01-10T10:00:00+01:00')), /No price/);
  clearPriceCache();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(loadSnapshot(config, new Date('2026-01-10T10:00:00+01:00')), /HTTP 503/);
});
