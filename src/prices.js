// -----------------------------------------------------------------------------
// Spot prices and the "spot + margin" contract maths.
//
// Source: the free public hvakosterstrommen.no API (Nord Pool day-ahead prices
// per price area, NOK/kWh excl. VAT, no account, no key). The user's own
// margin and the VAT are applied here, so the figures follow the Fjordkraft /
// Fortum "spot + påslag" contract shape without any account access.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'prices' });

const API_BASE = 'https://www.hvakosterstrommen.no/api/v1/prices';
const VAT_RATE = 0.25;
// Day-ahead prices for tomorrow are published around 13:00 Oslo time.
const TOMORROW_PUBLISHED_HOUR = 13;
// A day not published yet is asked again after this delay, not at every poll.
const MISSING_RETRY_MS = 10 * 60 * 1000;
// Level thresholds, relative to the day's average total price.
export const LOW_RATIO = 0.8;
export const HIGH_RATIO = 1.2;

const dayCache = new Map();

const round4 = (value) => Math.round(value * 10000) / 10000;

// Built once: an Intl formatter holds native memory the GC does not see, so
// creating one at every call grows the container's memory.
const OSLO_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Oslo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

const osloParts = (date) => {
  const parts = Object.fromEntries(
    OSLO_FORMATTER.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
};

/** Calendar date ("YYYY-MM-DD") of an instant in Norway. */
export const osloDate = (now) => osloParts(now).date;

/** Total price in NOK/kWh: spot + margin (øre/kWh), then VAT (none in NO4). */
export function totalPrice(spotNokPerKwh, config) {
  const vat = config.vat === 'included' && config.price_area !== 'NO4' ? 1 + VAT_RATE : 1;
  return round4(((spotNokPerKwh * 100 + config.margin) / 100) * vat);
}

/** Forget the cached days: the next read asks the API again. */
export function clearPriceCache() {
  dayCache.clear();
}

async function fetchDay(area, date) {
  const [year, month, day] = date.split('-');
  const url = `${API_BASE}/${year}/${month}-${day}_${area}.json`;
  logger.debug('Price request ->', url);
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (response.status === 404) {
    return null; // not published (yet)
  }
  if (!response.ok) {
    throw new Error(`hvakosterstrommen.no HTTP ${response.status}`);
  }
  const body = await response.json();
  if (!Array.isArray(body) || body.length === 0) {
    throw new Error('hvakosterstrommen.no returned no price');
  }
  return body.map((row) => ({
    start: Date.parse(row.time_start),
    end: Date.parse(row.time_end),
    spot: Number(row.NOK_per_kWh),
  }));
}

async function getDay(area, date, nowMs) {
  const key = `${area}:${date}`;
  const cached = dayCache.get(key);
  if (cached && (cached.rows || nowMs - cached.at < MISSING_RETRY_MS)) {
    return cached.rows;
  }
  const rows = await fetchDay(area, date);
  dayCache.set(key, { rows, at: nowMs });
  return rows;
}

const withTotals = (rows, config) =>
  rows.map((row) => ({ ...row, total: totalPrice(row.spot, config) }));

/**
 * The prices of the contract right now.
 * @returns {Promise<{ area, date, level, current, next, average, min, max, entries, tomorrow }>}
 *   `entries` are today's intervals `{ start, end, spot, total }` (ms epoch),
 *   `tomorrow` is `{ date, average, min, max }` once published, else null.
 */
export async function loadSnapshot(config, now = new Date()) {
  const nowMs = now.getTime();
  const date = osloDate(now);
  const todayRows = await getDay(config.price_area, date, nowMs);
  if (!todayRows) {
    throw new Error(`No price published for ${config.price_area} on ${date}`);
  }
  const entries = withTotals(todayRows, config);
  const current = entries.find((entry) => entry.start <= nowMs && nowMs < entry.end);
  if (!current) {
    throw new Error(`No price interval covers ${now.toISOString()}`);
  }
  const next = entries.find((entry) => entry.start >= current.end) ?? null;
  const totals = entries.map((entry) => entry.total);
  const average = round4(totals.reduce((sum, value) => sum + value, 0) / totals.length);
  const ratio = average > 0 ? current.total / average : 1;
  const level = ratio <= LOW_RATIO ? 'low' : ratio >= HIGH_RATIO ? 'high' : 'normal';

  let tomorrow = null;
  if (osloParts(now).hour >= TOMORROW_PUBLISHED_HOUR) {
    const tomorrowDate = osloDate(new Date(nowMs + 24 * 3600 * 1000));
    try {
      const rows = await getDay(config.price_area, tomorrowDate, nowMs);
      if (rows) {
        const values = withTotals(rows, config).map((entry) => entry.total);
        tomorrow = {
          date: tomorrowDate,
          average: round4(values.reduce((sum, value) => sum + value, 0) / values.length),
          min: Math.min(...values),
          max: Math.max(...values),
        };
      }
    } catch (err) {
      // Tomorrow is a bonus: never fail today's read because of it.
      logger.warn(`Tomorrow's prices unavailable: ${err.message}`);
    }
  }

  return {
    area: config.price_area,
    date,
    level,
    current,
    next,
    average,
    min: Math.min(...totals),
    max: Math.max(...totals),
    entries,
    tomorrow,
  };
}
