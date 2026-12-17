// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the object
// received from the SDK, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

export const PRICE_AREAS = ['NO1', 'NO2', 'NO3', 'NO4', 'NO5'];
export const VAT_MODES = ['included', 'excluded'];

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  price_area: 'NO1', // Oslo / Østlandet
  margin: 0, // the supplier's påslag, in øre/kWh, excl. VAT
  vat: 'included', // 'included' | 'excluded'
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

const finiteOr = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Merge the user config with the defaults, forcing the types (a form may send
 * numbers as strings) and falling back on the default for an unknown choice.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    price_area: PRICE_AREAS.includes(raw.price_area) ? raw.price_area : DEFAULT_CONFIG.price_area,
    margin: finiteOr(raw.margin, DEFAULT_CONFIG.margin),
    vat: VAT_MODES.includes(raw.vat) ? raw.vat : DEFAULT_CONFIG.vat,
    poll_frequency: finiteOr(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
