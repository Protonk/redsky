import { getProfile } from './profiles.js';

const query = new URLSearchParams(location.search);
const requested = document.documentElement.dataset.profile || query.get('profile');
let profile;
try {
  profile = getProfile(requested);
} catch {
  // An unknown bookmark should invite a choice instead of showing the wrong picture.
  location.replace(new URL('./profiles/', import.meta.url));
}
if (profile) {
  const canvas = document.querySelector('canvas');
  document.title = 'Red Sky · ' + profile.name;
  canvas.setAttribute('aria-label', profile.description);
  start(canvas, profile).catch((error) => {
    console.error(error);
    const still = new Image();
    still.alt = profile.description + ', still image';
    still.style.objectPosition = profile.focus + '% 50%';
    still.src = new URL(profile.poster, import.meta.url);
    canvas.replaceWith(still);
  });
}

async function start(canvas, profile) {
  const [{ createPainting }, { settingsFrom }] = await Promise.all([
    import('./main.js'),
    import('./settings.js'),
  ]);
  const settings = settingsFrom(profile, query);
  const dev = query.has('dev') || query.has('toys');
  function dimensions() {
    const scale = Math.min(devicePixelRatio, settings.resolution / Math.max(innerWidth, innerHeight));
    return {
      width: Math.max(1, Math.round(innerWidth * scale)),
      height: Math.max(1, Math.round(innerHeight * scale)),
    };
  }
  const painting = createPainting(canvas, settings, {
    ...dimensions(),
    paused: dev && query.has('paused'),
    raw: query.has('raw'),
  });
  const events = new AbortController();
  const { signal } = events;
  let timer, request;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const { width, height } = dimensions();
      painting.resize(width, height);
    }, 180);
  }, { signal });
  document.addEventListener('visibilitychange', () => painting.frame(0), { signal });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    painting.pause();
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => location.reload(), { signal });
  function refresh(now) {
    if (!document.hidden) painting.frame(now);
    request = requestAnimationFrame(refresh);
  }
  request = requestAnimationFrame(refresh);
  if (dev) {
    const dispose = painting.dispose;
    painting.dispose = () => {
      events.abort();
      clearTimeout(timer);
      cancelAnimationFrame(request);
      dispose();
    };
    globalThis.redsky = painting;
  }
}
