// The article and the collection share a host. Each plate has its own
// world and canvas. Its ordinary link also works with only the still.
import { getProfile } from './profiles.js';

const front = document.documentElement.hasAttribute('data-entrance');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await exhibit();

async function exhibit() {
  const [{ createPainting }, { settingsFrom }] = await Promise.all([
    import('./main.js'),
    import('./settings.js'),
  ]);
  const paintings = new Map();
  const visible = new Set();
  let request;
  function draw(now) {
    request = undefined;
    if (document.hidden || !visible.size) return;
    for (const plate of visible) paintings.get(plate).frame(now);
    request = requestAnimationFrame(draw);
  }
  function wake() {
    if (!request && visible.size && !document.hidden) request = requestAnimationFrame(draw);
  }
  function size(plate) {
    const { width, height } = plate.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, (front ? 1440 : 960) / Math.max(width, height));
    return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
  }
  const resize = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const p = paintings.get(target);
      const [w, h] = size(target);
      if (p && (p.gpu.gl.canvas.width !== w || p.gpu.gl.canvas.height !== h)) p.resize(w, h);
    }
  });
  function hang(plate) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const [width, height] = size(plate);
    const profile = getProfile(plate.dataset.painting);
    const p = createPainting(canvas, settingsFrom(profile), { width, height });
    paintings.set(plate, p);
    plate.append(canvas);
    resize.observe(plate);
    canvas.addEventListener('webglcontextlost', () => {
      visible.delete(plate);
      observer.unobserve(plate);
      resize.unobserve(plate);
      paintings.delete(plate);
      canvas.remove();
      p.dispose();
    });
  }
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        visible.delete(target);
        paintings.get(target)?.frame(0);
        continue;
      }
      try {
        if (!paintings.has(target)) hang(target);
        visible.add(target);
      } catch (error) {
        observer.unobserve(target);
        console.warn('Keeping the still for', target.dataset.painting, error);
      }
    }
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    for (const p of paintings.values()) p.frame(0);
    wake();
  });
  for (const plate of document.querySelectorAll('[data-painting]')) observer.observe(plate);
}
