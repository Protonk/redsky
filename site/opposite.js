import { GPU } from './gpu.js';
import { paintStep, World } from './world.js';
import { ds, nx } from './pool.js';
import { Optics } from './optics.js';
import { Painter } from './painter.js';
import { paintOptions } from './instrument.js';

// Reflect the first observer about the vertical through the mean wet
// position. A horizontal mirror there connects the two eyes. Keep the
// far edge of this oblique window on the surveyed side of z=0.
export function opposite(world, env, aspect) {
  const { pool } = world;
  const { eye } = env;
  if (!pool) {
    // A dry seat moves to the side by half its clearance above ground.
    const clearance = eye - world.datum;
    return { station: [.5 * clearance, 0], facing: 1, eye, center: env.center, size: env.size };
  }
  let x = 0, z = 0;
  for (const i of pool.wet) {
    x += (i % nx + .5) * ds - 2.56;
    z += (Math.floor(i / nx) + .5) * ds + 2;
  }
  x = x / pool.wet.length + pool.shift[0];
  z = z / pool.wet.length + pool.shift[1];
  const height = Math.min(.90 * eye / z, .95 / aspect);
  const size = [height * aspect, height];
  return {
    station: [2 * x, 2 * z],
    facing: -1,
    eye,
    size,
    center: [.5 - x / (z * size[0]), .5 + eye / (z * size[1])],
  };
}

// Optional paired viewing. One atmosphere, one set of ground projections,
// one simulation tick and two independent persistent films.
export function createPair(canvas, settings, options) {
  const world = new World(settings), gpu = new GPU(canvas);
  let optics, camera, painters, rectangles;
  let stamp = 0, lag = 0;
  const raw = options.raw;
  function expose(dt, stage = -1) {
    const first = optics.render(world);
    const second = optics.other(camera);
    for (const [i, light] of [first, second].entries()) {
      gpu.viewport = rectangles[i];
      const painter = painters[i];
      if (dt > 0 || stage >= 0) painter.paint(light, dt, stage);
      else painter.show();
      if (raw) painter.reference(light);
    }
    gpu.viewport = null;
  }
  function resize(width, height) {
    const row = width > height;
    const w = Math.max(1, row ? Math.floor(width / 2) : width),
      h = Math.max(1, row ? height : Math.floor(height / 2));
    if (optics && canvas.width === (row ? 2 * w : w) && canvas.height === (row ? h : 2 * h)) return;
    canvas.width = row ? 2 * w : w;
    canvas.height = row ? h : 2 * h;
    rectangles = [[0, row ? 0 : h, w, h], [row ? w : 0, 0, w, h]];
    gpu.clear();
    optics = new Optics(gpu, world, w, h, settings);
    camera = opposite(world, optics.env, w / h);
    painters = [0, 1].map(() => new Painter(gpu, w, h, paintOptions(settings)));
    if (!world.prepared) {
      let stage = 0;
      world.prepare((dt) => expose(dt, stage++));
    } else expose(0, 0);
    stamp = 0;
  }
  function advance() {
    expose(world.exposure());
  }
  function frame(now) {
    if (now && stamp && !options.paused) {
      lag += (now - stamp) * settings.speed * .001;
      if (lag >= paintStep) {
        advance();
        lag -= paintStep;
      }
    }
    stamp = now;
  }
  resize(options.width, options.height);
  return {
    world,
    gpu,
    get optics() {
      return optics;
    },
    get painters() {
      return painters;
    },
    get camera() {
      return camera;
    },
    frame,
    advance,
    resize,
    pause() {
      options.paused = true;
    },
    dispose() {
      gpu.dispose();
    },
  };
}
