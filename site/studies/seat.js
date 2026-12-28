import { World } from '../world.js';
import { GPU } from '../gpu.js';
import { Optics } from '../optics.js';
import { Painter } from '../painter.js';
import { getProfile } from '../profiles.js';
import { settingsFrom } from '../settings.js';

// Same projection, geometry and programs as a public painting. Keep all
// scenery, sky and exposure fixed for the duration of a measurement.
export function seat(id = 'firline') {
  const w = 800, h = 500, canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const settings = settingsFrom(getProfile(id));
  const world = new World(settings);
  world.prepare();
  const gpu = new GPU(canvas);
  const optics = new Optics(gpu, world, w, h, settings);
  const painter = new Painter(gpu, w, h, { ...settings, exposure: settings.gain });
  const light = optics.render(world);
  const exposure = painter.measure(light);
  function project([x, z]) {
    const { eye, size, center } = optics.env;
    return [center[0] + x / z / size[0], 1 - center[1] + eye / z / size[1]];
  }
  function crop(target, [u, v], width, height) {
    const ctx = target.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      canvas,
      Math.round(w * u - width / 2),
      Math.round(h * v - height / 2),
      width,
      height,
      0,
      0,
      target.width,
      target.height,
    );
  }
  return { canvas, w, h, gpu, world, optics, painter, exposure, light, project, crop };
}
export function showError(error) {
  const target = document.getElementById('status');
  target.textContent = 'The study stopped. ' + error.message;
  target.setAttribute('role', 'alert');
  console.error(error);
}
