import { pageProfile } from './profiles.js';

const profile = pageProfile();
const canvas = document.querySelector('canvas');
document.title = 'Red Sky · ' + profile.name;
canvas.setAttribute('aria-label', profile.description);
import('./main.js').catch((error) => {
  console.error(error);
  const still = new Image();
  still.alt = profile.description + ', still image';
  still.src = new URL(profile.poster, import.meta.url);
  canvas.replaceWith(still);
});
