import { getProfile } from './profiles.js';
import { settingsFrom } from './settings.js';
import { frame } from './frame.js';
import { display } from './display.js';

const front = document.documentElement.hasAttribute('data-entrance');
const plates = new Map();
const visible = new Set();
function update() {
  for (const [plate, show] of plates) show(!document.hidden && visible.has(plate));
}
const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) {
      if (!plates.has(target)) {
        const size = frame(target.getBoundingClientRect().width, front ? 1440 : 960);
        const settings = settingsFrom(getProfile(target.dataset.painting));
        plates.set(target, display(target, settings, size));
      }
      visible.add(target);
    } else {
      visible.delete(target);
    }
  }
  update();
});
document.addEventListener('visibilitychange', update);
addEventListener('pagehide', () => {
  for (const show of plates.values()) show(false);
});
addEventListener('pageshow', update);
for (const plate of document.querySelectorAll('[data-painting]')) observer.observe(plate);
