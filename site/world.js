import { firs } from './firs.js';
import { getProfile } from './profiles.js';
import { beach, grove } from './island.js';
import { bluff, headland } from './ledge.js';
import { desert, flowering } from './flor.js';
import { MarineLayer } from './marine.js';
import { Wash } from './wash.js';
import { Weather } from './weather.js';
import { Forest } from './forest.js';
import { Sea } from './sea.js';
import { Pool, poolStep } from './pool.js';
import { Pollen } from './pollen.js';
import { coast, seaLevel } from './shore.js';
import { sun } from './light.js';

export const tick = 1 / 30;
export const paintStep = 2 * tick;
export const proportional = { weather: 1, trees: 1, pool: 1, sea: 1, sun: 1, paint: 1 };
const landscapes = {
  coast: { shore: coast, plant: firs },
  bluff: { shore: bluff, plant: headland, marine: 1, wash: true },
  desert: { shore: desert, plant: flowering, marine: .009, dry: true },
  island: { shore: beach, plant: grove },
};

// The weather experiments and the visitor load the same stand, including
// its attachments to the shore and its mechanical time step.
export function vegetation(profile, seed = profile.seed, shore) {
  const landscape = landscapes[profile.landscape];
  return new Forest(
    seed,
    landscape.plant,
    shore ?? landscape.shore(seed, profile.view.eye),
  );
}

export class World {
  constructor(options = {}) {
    const profile = this.profile = getProfile(options.profile);
    const {
      seed = profile.seed,
      rates = {},
      forcing = {},
      elevation = profile.elevation,
      exchange = false,
      fetch = profile.fetch,
    } = options;
    const landscape = landscapes[profile.landscape];
    this.seed = seed;
    this.rates = { ...proportional, ...rates };
    this.elevation = elevation;
    this.exchange = exchange;
    this.shore = landscape.shore(seed, profile.view.eye);
    this.weather = new Weather(seed, {
      weatherModel: options.weatherModel,
      wind: profile.wind,
      humidity: profile.humidity,
      temperature: profile.temperature,
      ...forcing,
    });
    this.forest = vegetation(profile, seed, this.shore);
    this.sea = new Sea(seed, this.weather.wind(0, 0), fetch);
    if (landscape.marine) this.fog = new MarineLayer(seed, this.weather, landscape.marine);
    if (landscape.wash) this.wash = new Wash(this.shore, this.sea);
    if (!landscape.dry) {
      this.pool = new Pool(this.shore);
      if (options.pollen) this.pool.pollen = new Pollen(this.pool);
    }
    this.clocks = { weather: 0, trees: 0, pool: 0, sea: 0, sun: 0, paint: 0 };
    this.ticks = 0;
    this.credit = { trees: 0, pool: 0 };
    // Prehistory independent of the presentation mode.
    for (let i = 0; i < 120; i++) this.step(proportional);
    this.ticks = 0;
    for (const key in this.clocks) this.clocks[key] = 0;
  }
  get sun() {
    return sun(this.clocks.sun, this.elevation, this.profile.latitude, this.profile.bearing);
  }
  // Expose the last third of a second of prehistory once, even with several observers.
  prepare(expose) {
    if (this.prepared) return;
    if (this.ticks) throw Error('Prepare the world before advancing it');
    const count = 5;
    for (const k in this.clocks) this.clocks[k] = -count * paintStep;
    for (let i = 0; i < count; i++) {
      this.step(proportional);
      this.step(proportional);
      expose?.(paintStep);
    }
    for (const k in this.clocks) this.clocks[k] = 0;
    this.ticks = 0;
    this.prepared = true;
  }
  step(rates = this.rates) {
    this.ticks++;
    for (const key in this.clocks) this.clocks[key] += tick * rates[key];
    this.weather.advance(tick * rates.weather);
    this.sea.advance(tick * rates.sea, this.weather.wind(0, 0));
    this.fog?.advance(tick * rates.weather, this.weather);
    this.wash?.advance(tick * rates.sea, this.sea);
    this.credit.trees += tick * rates.trees;
    while (this.credit.trees >= tick) {
      this.forest.step(tick, this.weather);
      this.credit.trees -= tick;
    }
    if (!this.pool) return;
    this.credit.pool += tick * rates.pool;
    if (this.credit.pool >= poolStep) this.pool.stress(this.weather);
    const head = this.exchange
      ? this.sea.sample(0.45 + this.pool.shift[0], 4.65 + this.pool.shift[1]).height + seaLevel
      : null;
    while (this.credit.pool >= poolStep) {
      this.pool.step(head);
      // Fresh stock on the first pool tick after prehistory, as in tracers.mjs.
      if (this.prepared) this.pool.pollen?.step(this.forest, this.weather);
      this.credit.pool -= poolStep;
    }
  }
}
