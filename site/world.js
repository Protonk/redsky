import { Weather } from './weather.js';
import { Forest } from './forest.js';
import { Sea } from './sea.js';
import { Pool, poolStep } from './pool.js';
import { coast, seaLevel } from './shore.js';
import { sun } from './light.js';

export const tick = 1 / 30;
export const proportional = { weather: 1, trees: 1, pool: 1, sea: 1, sun: 1, paint: 1 };

export class World {
  constructor({ seed = 41, rates = {}, forcing = {}, elevation = -3, exchange = false, fetch = 14000 } = {}) {
    this.seed = seed;
    this.rates = { ...proportional, ...rates };
    this.elevation = elevation;
    this.exchange = exchange;
    this.shore = coast(seed);
    this.weather = new Weather(seed, forcing);
    this.forest = new Forest(seed);
    this.sea = new Sea(seed, this.weather.wind(0, 0), fetch);
    this.pool = new Pool(this.shore);
    this.clocks = { weather: 0, trees: 0, pool: 0, sea: 0, sun: 0, paint: 0 };
    this.ticks = 0;
    this.credit = { trees: 0, pool: 0 };
    // Prehistory independent of the presentation mode.
    for (let i = 0; i < 120; i++) this.step(proportional);
    this.ticks = 0;
    for (const key in this.clocks) this.clocks[key] = 0;
  }
  get sun() {
    return sun(this.clocks.sun, this.elevation);
  }
  step(rates = this.rates) {
    this.ticks++;
    for (const key in this.clocks) this.clocks[key] += tick * rates[key];
    this.weather.advance(tick * rates.weather);
    this.sea.advance(tick * rates.sea, this.weather.wind(0, 0));
    this.credit.trees += tick * rates.trees;
    while (this.credit.trees >= tick) {
      this.forest.step(tick, this.weather);
      this.credit.trees -= tick;
    }
    this.credit.pool += tick * rates.pool;
    if (this.credit.pool >= poolStep) this.pool.stress(this.weather);
    const head = this.exchange ? this.sea.sample(0.45, 4.65).height + seaLevel : null;
    while (this.credit.pool >= poolStep) {
      this.pool.step(head);
      this.credit.pool -= poolStep;
    }
  }
}
