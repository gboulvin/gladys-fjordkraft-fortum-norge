import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps valid user values and coerces form strings', () => {
  const config = normalizeConfig({
    price_area: 'NO5',
    margin: '4.9',
    vat: 'excluded',
    poll_frequency: '600',
  });
  assert.deepEqual(config, {
    price_area: 'NO5',
    margin: 4.9,
    vat: 'excluded',
    poll_frequency: 600,
  });
});

test('normalizeConfig falls back on the defaults for unknown or invalid values', () => {
  const config = normalizeConfig({ price_area: 'SE3', margin: 'abc', vat: 'maybe' });
  assert.equal(config.price_area, DEFAULT_CONFIG.price_area);
  assert.equal(config.margin, DEFAULT_CONFIG.margin);
  assert.equal(config.vat, DEFAULT_CONFIG.vat);
});
