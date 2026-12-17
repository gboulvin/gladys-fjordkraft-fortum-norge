// Fake hvakosterstrommen.no: a flat day of 24 hourly prices, no network.
export const DAY_PRICES = Array.from({ length: 24 }, (_, hour) => hour * 0.1); // NOK/kWh

// A day built for the Oslo date of the request, in winter (UTC+1).
export function dayRows(date, prices = DAY_PRICES) {
  return prices.map((price, hour) => {
    const start = new Date(Date.parse(`${date}T00:00:00+01:00`) + hour * 3600_000);
    return {
      NOK_per_kWh: price,
      time_start: start.toISOString(),
      time_end: new Date(start.getTime() + 3600_000).toISOString(),
    };
  });
}

/**
 * Mock global fetch: `days` maps "YYYY-MM-DD" to rows (missing = 404).
 * Resolves the list of requested URLs.
 */
export function mockPrices(t, days) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(String(url));
    const match = String(url).match(/(\d{4})\/(\d{2})-(\d{2})_NO\d\.json$/);
    const rows = match && days[`${match[1]}-${match[2]}-${match[3]}`];
    return rows
      ? { ok: true, status: 200, json: async () => rows }
      : { ok: false, status: match ? 404 : 500, json: async () => ({}) };
  });
  return calls;
}
