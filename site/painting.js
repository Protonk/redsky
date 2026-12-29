import { getProfile } from './profiles.js';

const query = new URLSearchParams(location.search);
const profile = getProfile(document.documentElement.dataset.profile);
if (query.has('studio')) document.title += ' · Studio';
const canvas = document.querySelector('canvas');
start(canvas, profile).catch((error) => {
  console.error(error);
  const still = new Image();
  still.alt = profile.description + ', still image';
  still.style.objectPosition = profile.focus + '% 50%';
  still.src = new URL(profile.poster, import.meta.url);
  canvas.replaceWith(still);
});

async function start(canvas, profile) {
  const [{ createPainting }, { settingsFrom }] = await Promise.all([
    import('./main.js'),
    import('./settings.js'),
  ]);
  const settings = settingsFrom(profile, query);
  const dev = query.has('dev') || query.has('toys');
  const pair = query.has('pair');
  const make = pair ? (await import('./opposite.js')).createPair : createPainting;
  const instruments = dev && !pair ? await import('./soundings/browser.js') : null;
  function dimensions() {
    const scale = Math.min(devicePixelRatio, settings.resolution / Math.max(innerWidth, innerHeight));
    return {
      width: Math.max(1, Math.round(innerWidth * scale)),
      height: Math.max(1, Math.round(innerHeight * scale)),
    };
  }
  const painting = make(canvas, settings, {
    ...dimensions(),
    paused: dev && query.has('paused'),
    raw: query.has('raw'),
  });
  const events = new AbortController();
  const { signal } = events;
  let timer, request, api;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const { width, height } = dimensions();
      if (width === canvas.width && height === canvas.height) return;
      api?.soundings.close();
      painting.resize(width, height);
    }, 180);
  }, { signal });
  document.addEventListener('visibilitychange', () => painting.frame(0), { signal });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    api?.soundings.close();
    painting.pause();
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => location.reload(), { signal });
  function refresh(now) {
    if (!document.hidden) painting.frame(now);
    request = requestAnimationFrame(refresh);
  }
  request = requestAnimationFrame(refresh);
  if (dev && pair) globalThis.redsky = painting;
  if (instruments) {
    const dispose = painting.dispose;
    painting.dispose = () => {
      events.abort();
      clearTimeout(timer);
      cancelAnimationFrame(request);
      dispose();
    };
    api = instruments.install(painting, canvas, settings, signal);
    globalThis.redsky = api;
  }
}
