import { MarineLayer } from './air/marine.js';
import { Inshore } from './water/inshore.js';
import { Weather } from './air/weather.js';
import { Sea } from './water/sea.js';
import { poolStep } from './water/pool.js';
import { sun } from './light/light.js';

export const tick = 1 / 30;
export const paintStep = 2 * tick;
export const proportional = { weather: 1, trees: 1, pool: 1, sea: 1, sun: 1, paint: 1 };

// All fields here have a physical meaning. Construction of the actual
// geometry, joints and wet cells belongs to the scene assembler.
export class Simulation {
  constructor(
    {
      seed,
      rates,
      elevation,
      exchange,
      fetch,
      latitude,
      bearing,
      view,
      seaLevel,
      datum,
      air,
      liquid,
      surface,
      forest,
      pool,
      wash,
    },
  ) {
    this.seed = seed;
    this.rates = { ...proportional, ...rates };
    this.elevation = elevation;
    this.latitude = latitude;
    this.bearing = bearing;
    this.view = view;
    this.seaLevel = seaLevel;
    this.datum = datum;
    this.exchange = exchange;
    this.weather = new Weather(seed, air);
    this.forest = forest;
    this.sea = new Sea(seed, this.weather.wind(0, 0), fetch);
    if (liquid > 0) this.fog = new MarineLayer(seed, this.weather, liquid);
    this.local = new Inshore(seed, this.weather, this.fog, surface);
    if (wash) this.wash = wash.attach(this.sea);
    if (pool) this.pool = pool;
    this.clocks = { weather: 0, trees: 0, pool: 0, sea: 0, sun: 0, paint: 0 };
    this.ticks = 0;
    this.credit = { trees: 0, pool: 0 };
    // Prehistory independent of the presentation mode.
    for (let i = 0; i < 120; i++) this.step(proportional);
    this.ticks = 0;
    for (const key in this.clocks) this.clocks[key] = 0;
  }
  get sun() {
    return sun(this.clocks.sun, this.elevation, this.latitude, this.bearing);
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
  exposure(observer) {
    this.step(this.rates, observer);
    this.step(this.rates, observer);
    return paintStep * this.rates.paint;
  }
  step(rates = this.rates, observer) {
    this.ticks++;
    for (const key in this.clocks) this.clocks[key] += tick * rates[key];
    this.weather.advance(tick * rates.weather);
    this.sea.advance(tick * rates.sea, this.weather.wind(0, 0));
    this.fog?.advance(tick * rates.weather, this.weather);
    this.local.advance(tick * rates.weather);
    this.wash?.advance(tick * rates.sea, this.sea);
    this.credit.trees += tick * rates.trees;
    while (this.credit.trees >= tick) {
      this.forest.step(tick, this.local);
      this.credit.trees -= tick;
    }
    if (!this.pool) return;
    this.credit.pool += tick * rates.pool;
    if (this.credit.pool >= poolStep) this.pool.stress(this.local);
    const head = this.exchange
      ? this.sea.sample(0.45 + this.pool.shift[0], 4.65 + this.pool.shift[1]).height + this.seaLevel
      : null;
    while (this.credit.pool >= poolStep) {
      observer?.beforePool(head);
      this.pool.step(head);
      // Fresh stock on the first pool tick after prehistory.
      if (this.prepared) this.pool.pollen?.step(this.forest, this.local);
      this.credit.pool -= poolStep;
      observer?.afterPool();
    }
  }
}
