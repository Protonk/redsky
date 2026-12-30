import { instrument, present } from './instrument.js';
import { getProfile } from './profiles.js';
import { proportional } from './world.js';
import { validStock } from './paint.js';

const clocks = Object.fromEntries(Object.keys(proportional).map((k) => [k, [0, k === 'sun' ? 600 : 32]]));
// All seats share this viewing tempo. Preparation and bare World runs
// keep proportional time. The URL can still set any individual clock.
const viewingRates = { ...proportional, sea: .35, paint: present.rate };
const forcing = { wind: [0, 14], humidity: [-.6, .4], temperature: [-20, 45] };
const controls = { rates: clocks, forcing, exchange: Boolean, opacity: [0, 24], gain: [.01, 100] };

// A bad experiment link should still open a moving painting. Preserve explicit zeros.
export function settingsFrom(profile = getProfile(), query = new URLSearchParams()) {
  const num = (key, fallback, [lo, hi] = [-Infinity, Infinity]) => {
    const raw = query.get(key)?.trim();
    const n = Number(raw);
    return raw && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
  };
  const amounts = query.get('stock')?.split(',').map((v) => v.trim() ? Number(v) : NaN);
  const painter = query.get('painter');
  function select(key, values, fallback) {
    const v = query.get(key);
    return values.includes(v) ? v : fallback;
  }
  return {
    profile: profile.id,
    seed: num('seed', profile.seed),
    elevation: num('elev', profile.elevation, [-15, 40]),
    exchange: query.has('exchange'),
    pollen: query.has('pollen'),
    rates: Object.fromEntries(
      Object.entries(clocks).map(([k, range]) => [k, num(k, viewingRates[k], range)]),
    ),
    forcing: {
      wind: num('wind', profile.wind, forcing.wind),
      humidity: num('humidity', profile.humidity, forcing.humidity),
    },
    fetch: num('fetch', profile.fetch, [100, 100000]),
    opacity: num('opacity', instrument.opacity, controls.opacity),
    haze: num('haze', 1, [0, 6]),
    gain: num('gain', instrument.gain, controls.gain),
    pitch: num('pitch', null, [1, 15]),
    grain: num('grain', instrument.grain, [0, 5]),
    speed: num('speed', 1, [0, 16]),
    mode: ['A', 'B', 'C'].includes(painter) ? painter : instrument.mode,
    budget: amounts && validStock(amounts) ? amounts : undefined,
    resolution: num('resolution', 1440, [320, 3200]),
    hand: select(
      'hand',
      ['looking', 'following', 'historical', 'transfer'],
      instrument.hand,
    ),
    meterMode: select(
      'meter',
      ['instant', 'locked', 'slow'],
      query.has('studio') ? 'slow' : instrument.meterMode,
    ),
    response: select('response', ['partial', 'full'], instrument.response),
    reach: select(
      'reach',
      ['square', 'overlap'],
      instrument.reach,
    ),
    raking: num('rake', instrument.raking, [0, 10]),
    prime: num('prime', instrument.prime, [0, 50]),
    studioTemperature: num('room', instrument.studioTemperature, [0, 40]),
    weatherModel: select(
      'air',
      ['historical', 'coupled'],
      query.has('studio') ? 'coupled' : instrument.weatherModel,
    ),
  };
}

// Recorded interventions are strict. Validate the entire edit before changing any live value.
export function validateChange(change) {
  function check(values, schema, path) {
    if (!values || Object.getPrototypeOf(values) !== Object.prototype) throw TypeError('Invalid ' + path);
    for (const [key, value] of Object.entries(values)) {
      const name = path + '.' + key;
      if (!Object.hasOwn(schema, key)) throw RangeError('Unknown ' + name);
      const rule = schema[key];
      if (rule === Boolean) {
        if (typeof value !== 'boolean') throw TypeError('Expected a boolean for ' + name);
      } else if (Array.isArray(rule)) {
        if (!Number.isFinite(value) || value < rule[0] || value > rule[1]) {
          throw RangeError('Invalid ' + name);
        }
      } else check(value, rule, name);
    }
  }
  check(change, controls, 'controls');
}
