// The article and the collection share a host. Each plate has its own
// world and canvas. Its ordinary link also works with only the still.
import { getProfile } from './profiles.js';
import { createPainting } from './main.js';
import { settingsFrom } from './settings.js';
import { frame } from './frame.js';

const front = document.documentElement.hasAttribute('data-entrance');
exhibit();

function exhibit() {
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
  function hang(plate) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const size = frame(plate.getBoundingClientRect().width, front ? 1440 : 960);
    const profile = getProfile(plate.dataset.painting);
    const p = createPainting(canvas, settingsFrom(profile), size);
    paintings.set(plate, p);
    plate.append(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      visible.delete(plate);
      observer.unobserve(plate);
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
