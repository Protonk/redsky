// Select the model once. The caller keeps the catalogue metadata.
import { firs } from './firs.js';
import { getProfile } from './profiles.js';
import { beach, grove } from './island.js';
import { bluff, headland } from './ledge.js';
import { desert, flowering } from './flor.js';
import { Wash } from './wash.js';
import { Forest } from './forest.js';
import { Pool } from './pool.js';
import { Pollen } from './pollen.js';
import { coast } from './shore.js';
import { Simulation } from './simulation.js';
export { paintStep, proportional, tick } from './simulation.js';

const landscapes = {
  coast: { shore: coast, plant: firs },
  bluff: { shore: bluff, plant: headland },
  desert: { shore: desert, plant: flowering },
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

// Only the controlled studies that rebuild water need the analytic shore.
// The optical pass receives the sampled survey and no model callbacks.
const shores = new WeakMap();
export function shoreOf(world) {
  return shores.get(world);
}

export class World extends Simulation {
  constructor(options = {}, profile = getProfile(options.profile)) {
    const {
      seed = profile.seed,
      rates,
      forcing = {},
      elevation = profile.elevation,
      exchange = false,
      fetch = profile.fetch,
      liquid = profile.liquid,
    } = options;
    const { view, latitude, bearing, wind, humidity, temperature, seaLevel } = profile;
    const shore = landscapes[profile.landscape].shore(seed, view.eye);
    const pool = shore.edge ? new Pool(shore) : undefined;
    if (pool && options.pollen) pool.pollen = new Pollen(pool);
    const wash = shore.height ? new Wash(shore, seaLevel) : undefined;
    const datum = shore.height ? shore.height(0, .5) : view.eye + shore.ground(0, .5);
    super({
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
      air: { weatherModel: options.weatherModel, wind, humidity, temperature, ...forcing },
      liquid,
      forest: vegetation(profile, seed, shore),
      pool,
      wash,
    });
    shores.set(this, shore);
  }
  get terrain() {
    return this.map ??= shoreOf(this).survey();
  }
}
