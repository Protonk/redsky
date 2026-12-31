import { getProfile } from './profiles.js';
import { display } from './display.js';
import { settingsFrom } from './settings.js';
import { frame } from './frame.js';

const query = new URLSearchParams(location.search);
const profile = getProfile(document.documentElement.dataset.profile);
if (query.has('studio')) document.title += ' · Studio';
const host = document.querySelector('.view');
const dev = query.has('dev') || query.has('toys');
const pair = query.has('pair');

start().catch((error) => {
  host.dataset.still = '';
  console.error(error);
});

async function start() {
  const settings = settingsFrom(profile, query);
  const size = frame(Math.max(innerWidth, innerHeight), settings.resolution);
  if (!dev && !pair) {
    const show = display(host, settings, { ...size, raw: query.has('raw') });
    const update = () => show(!document.hidden);
    document.addEventListener('visibilitychange', update);
    addEventListener('pagehide', () => show(false));
    addEventListener('pageshow', update);
    update();
    return;
  }
  // A console or comparison needs direct access to the painting.
  const { createPainting } = await import('./main.js');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  // A paired view and experiments with specified capture dimensions own their framing.
  const viewport = pair || (dev && query.has('viewport'));
  if (viewport) document.body.classList.add('viewport');
  const make = pair ? (await import('./opposite.js')).createPair : createPainting;
  const instruments = dev && !pair ? await import('./soundings/browser.js') : null;
  function viewportSize() {
    const scale = Math.min(devicePixelRatio, settings.resolution / Math.max(innerWidth, innerHeight));
    return {
      width: Math.max(1, Math.round(innerWidth * scale)),
      height: Math.max(1, Math.round(innerHeight * scale)),
    };
  }
  const painting = make(canvas, settings, {
    ...(viewport ? viewportSize() : size),
    paused: dev && query.has('paused'),
    raw: query.has('raw'),
  });
  host.append(canvas);
  const events = new AbortController();
  const { signal } = events;
  let timer, request, api;
  if (viewport) {
    addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const { width, height } = viewportSize();
        if (width === canvas.width && height === canvas.height) return;
        api?.soundings.close();
        painting.resize(width, height);
      }, 180);
    }, { signal });
  }
  document.addEventListener('visibilitychange', () => painting.frame(0), { signal });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    canvas.hidden = true;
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
