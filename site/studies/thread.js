import { paintOptions } from '../instrument.js';
import { paintStep, shoreOf, World } from '../world.js';
import { settingsFrom } from '../settings.js';
import { getProfile } from '../profiles.js';
import { Optics } from '../optics.js';
import { Lens, seat } from './lens.js';
import { opening } from './section.js';
import { coast, depth, transmit } from './shear.js';
import { Pair } from './pair.js';

// A held reading gets the same five preparatory looks as Study VII.
// In a moving trial neither canvas skips a look, even if hidden.
function held(pair, light, exposure) {
  pair.read(light, exposure);
  for (let i = 0; i < 5; i++) pair.apply(paintStep, i);
}

export function thread(gpu, start, reverse) {
  const { width, height } = gpu.gl.canvas;
  const pair = new Pair(gpu, width, height);
  const data = new Float32Array(width * height * 4);
  const light = gpu.texture(width, height);
  let flow, frame = 0;
  function update() {
    flow = coast(start + frame * paintStep, reverse);
    gpu.upload(light, transmit(data, width, height, flow));
  }
  // Keep the meter on the upright thread even for the held bend.
  gpu.upload(light, transmit(data, width, height, coast(0, reverse)));
  const exposure = pair.point.measure(light);
  update();
  held(pair, light, exposure);
  return {
    pair,
    get flow() {
      return flow;
    },
    next() {
      frame++;
      update();
      pair.read(light, exposure);
      pair.apply(paintStep);
    },
  };
}

export function pool(gpu, record, level, state, stone) {
  const { width, height } = gpu.gl.canvas;
  const pair = new Pair(gpu, width, height);
  const world = opening();
  if (world.seed !== record.seed) throw Error('Mismatched sky and shore');
  const lens = new Lens(gpu, width, height, shoreOf(world).sample, record);
  const exposure = pair.point.measure(lens.render(0));
  lens.waves(world.pool);
  lens.stone(stone, stone === 'coarse' ? world.terrain : undefined);
  lens.place(0, seat(level));
  held(pair, lens.render(state), exposure);
  return {
    pair,
    next() {
      const dt = world.exposure();
      lens.waves(world.pool);
      pair.read(lens.render(state), exposure);
      pair.apply(dt);
    },
  };
}

// Reproduce the preparation and clocks of createPainting. Only one world
// and one render per exposure, including all five moving preparatory frames.
export function landscape(gpu, id) {
  const { width, height } = gpu.gl.canvas;
  const settings = settingsFrom(getProfile(id));
  const world = new World(settings);
  const optics = new Optics(gpu, world, width, height, settings);
  const pair = new Pair(gpu, width, height, paintOptions(settings));
  function paint(dt, stage) {
    const light = optics.render(world);
    pair.read(light, pair.point.expose(light, dt));
    pair.apply(dt, stage);
  }
  let stage = 0;
  world.prepare((dt) => paint(dt, stage++));
  return { pair, next: () => paint(world.exposure()) };
}

// Independent observer, after the hands have worked. Read all centre
// and flank sites, including those where the bundle declined a bearing.
export function compare({ pair, flow }) {
  const { w, h } = pair.point;
  const errors = [[], [], [], []];
  let accepted = 0;
  for (let y = 4; y < h - 4; y++) {
    const z = (h - y - .5) * depth / h;
    const tangent = Math.atan2(1, -flow.slope(z));
    for (const dx of [-.002, 0, .002]) {
      const i = y * w + Math.floor(w / 2 + (flow.travel(z) + dx) * h / depth);
      accepted += pair.bearings.accepted[i];
      const angles = [
        pair.samples[0][4 * i + 3],
        pair.samples[1][4 * i + 3],
        pair.point.film.direction[i],
        pair.bundle.film.direction[i],
      ];
      angles.forEach((byte, k) => {
        const delta = Math.PI * (byte / 255 - .5) - tangent;
        errors[k].push(Math.asin(Math.abs(Math.sin(delta))) * 180 / Math.PI);
      });
    }
  }
  for (const e of errors) e.sort((a, b) => a - b);
  const percentile = (p) => errors.map((e) => e[Math.floor(p * e.length)]);
  return { accepted, total: errors[0].length, median: percentile(.5), p95: percentile(.95) };
}

// Observe the finished canvas, independently of brush directions.
// Stay away from both ends and the depth where the tracks cross.
export function contrast({ pair, flow }, view) {
  pair.show(view);
  const { gl } = pair.point.gpu;
  const { width, height } = gl.canvas;
  const pixels = new Uint8Array(width * height * 4);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  const total = [0, 0];
  let rows = 0;
  for (let j = 0; j < height; j++) {
    const u = 1 - (j + .5) / height;
    if (u < .1 || (u > .3 && u < .6) || u > .8) continue;
    const at = (x) => {
      const i = Math.floor(width / 2 + x * height / depth);
      const p = 4 * (j * width + i);
      return .27 * pixels[p] + .62 * pixels[p + 1] + .11 * pixels[p + 2];
    };
    const dip = (x) => .5 * (at(x - .006) + at(x + .006)) - at(x);
    total[0] += dip(flow.travel(u * depth));
    total[1] += dip(0);
    rows++;
  }
  return total.map((x) => x / rows);
}
