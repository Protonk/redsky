// The historical paint and weather are controls. No scene labels enter the brush.
// Both the online reconstruction and the archived plates use this instrument.
import { createPainting } from '../main.js';
import { settingsFrom } from '../settings.js';
import { getProfile } from '../profiles.js';
import { Film } from '../paint.js';
export const windowRect = [420, 30, 220, 180];
export const patch = [505, 95, 50, 51];
export const rates = { slow: .5, ordinary: 1, fast: 2 };
export function studyFilm(f, policy, speed) {
  const rate = rates[speed];
  if (!rate || !['visit', 'transfer'].includes(policy)) throw Error('Unknown hand');
  f.hand = { speed: 250 * rate, service: .025 / rate, requireTransfer: policy === 'transfer' };
  const touch = new Uint32Array(f.n), last = new Uint32Array(f.n), lastLight = new Uint32Array(f.n);
  const changed = new Uint8Array(f.n), colors = f.previous.slice();
  let frame = 0;
  const cells = [];
  for (let i = 0; i < f.n; i++) {
    const x = 960 * (i % f.w + .5) / f.w, y = 600 * (1 - (Math.floor(i / f.w) + .5) / f.h);
    if (x >= 505 && x < 555 && y >= 95 && y < 146) cells.push(i);
  }
  f.observe = (i, _give, _take, _pressure, moved) => {
    touch[i]++;
    if (moved) {
      last[i] = frame;
      changed[i] = 1;
    }
  };
  return {
    film: f,
    record(samples) {
      frame++;
      // Light history independent of the policy's memory. Three counts since the last recorded change.
      for (const i of cells) {
        const j = i * 4;
        if (
          Math.abs(samples[j] - colors[j]) + Math.abs(samples[j + 1] - colors[j + 1]) +
              Math.abs(samples[j + 2] - colors[j + 2]) >= 3
        ) {
          lastLight[i] = frame;
          colors[j] = samples[j];
          colors[j + 1] = samples[j + 1];
          colors[j + 2] = samples[j + 2];
        }
      }
    },
    report() {
      const values = cells.map(
        (i) => [
          i,
          touch[i],
          last[i],
          lastLight[i],
          +f.free[i].toFixed(5),
          ...Array.from(f.mass.subarray(9 * i, 9 * i + 9), (x) => +x.toFixed(5)),
          ...Array.from(f.setMass.subarray(9 * i, 9 * i + 9), (x) => +x.toFixed(5)),
        ],
      );
      const stats = {
        frame,
        w: f.w,
        h: f.h,
        contacts: cells.reduce((s, i) => s + touch[i], 0),
        moved: cells.reduce((s, i) => s + changed[i], 0),
        values,
      };
      changed.fill(0);
      touch.fill(0);
      return stats;
    },
    inspect(i) {
      return [
        i,
        touch[i],
        last[i],
        cells.includes(i) ? lastLight[i] : null,
        f.free[i],
        ...f.mass.subarray(9 * i, 9 * i + 9),
        ...f.setMass.subarray(9 * i, 9 * i + 9),
      ];
    },
  };
}
export function clearing(canvas, condition, choices) {
  // Match the recorded sea phases, including their effect on the shared palette.
  const cfg = settingsFrom(
    getProfile('monkeys-birthday'),
    new URLSearchParams(
      'sea=1&hand=historical&reach=square&prime=0&gain=3.85&pitch=2.45&response=full&opacity=4.6&air=historical',
    ),
  );
  const app = createPainting(canvas, cfg, { width: 960, height: 600, paused: true });
  if (condition === 'tree') app.controls({ rates: { trees: 0 } });
  else if (condition === 'sky') {
    // Keep radiation from a fixed atmospheric snapshot. Weather still drives the moving trees.
    const sky = app.world.weather;
    const volume = sky.volume().slice();
    const held = {
      volume: () => volume,
      previous: sky.previous.slice(),
      flow: sky.flow.slice(),
      clock: sky.clock,
    };
    const optics = app.optics, render = optics.render;
    optics.render = function (world, power) {
      const proxy = Object.create(world);
      proxy.weather = held;
      return render.call(this, proxy, power);
    };
  } else if (condition !== 'both') throw Error('Unknown control');
  const painter = app.painter, initial = painter.film;
  // Copy after the same five exposures of preparation, before changing the hands.
  const copies = choices.map((_, i) =>
    i ? Object.assign(Object.create(Film.prototype), structuredClone(initial)) : initial
  );
  const controls = choices.map(([policy, rate], i) => studyFilm(copies[i], policy, rate));
  // Sample once. Consumers have no feedback into one another or into the light.
  painter.paint = function (light, dt) {
    const samples = this.sample(light);
    for (const control of controls) {
      control.record(samples);
      control.film.apply(samples, dt);
    }
  };
  function show(index = 0) {
    if (index === -1) painter.reference(app.optics.light);
    else {
      painter.film = controls[index].film;
      painter.show();
    }
  }
  return { app, controls, show, advance: (n) => app.advance(n / 15), dispose: () => app.dispose() };
}
