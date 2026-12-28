// Only a developer page imports this host. The original canvas, targets,
// exposure key, clocks and film stay in place behind one reusable canvas.
import { GPU } from '../gpu.js';
import { paintOptions } from '../instrument.js';
import { Optics } from '../optics.js';
import { Painter } from '../painter.js';
import { open } from './index.js';

export function install(home, canvas, settings, signal) {
  const screen = document.createElement('canvas');
  screen.style.cssText = 'position:fixed;inset:0';
  let current = null;
  function close() {
    return current?.close() ?? false;
  }
  function mount(world, film) {
    const { width, height } = canvas;
    screen.width = width;
    screen.height = height;
    const gpu = new GPU(screen);
    try {
      const optics = new Optics(gpu, world, width, height, home.optics);
      const painter = new Painter(gpu, width, height, paintOptions(settings));
      painter.film = film;
      painter.key = home.painter.key;
      painter.gain = home.painter.gain;
      let light = home.showingLight;
      const raw = (on) => {
        light = on;
        if (on) painter.reference(optics.light);
        else painter.show();
      };
      optics.render(world);
      raw(light);
      const paused = home.stats().paused;
      canvas.after(screen);
      home.pause();
      return {
        expose(dt) {
          const rgb = optics.render(world);
          if (dt > 0) painter.paint(rgb, dt);
          if (light) painter.reference(rgb);
        },
        controls(values) {
          if (!values) return { gain: painter.gain, opacity: optics.opacity };
          painter.gain = values.gain ?? painter.gain;
          optics.opacity = values.opacity ?? optics.opacity;
        },
        probe: (u, v) => optics.probe(u, v),
        raw,
        png: () => screen.toDataURL(),
        close() {
          screen.remove();
          current = null;
          home.pause(paused);
          gpu.dispose();
        },
      };
    } catch (error) {
      gpu.dispose();
      throw error;
    }
  }
  function start({ limit } = {}) {
    if (signal.aborted) throw Error('Painting disposed');
    if (current) throw Error('Close the current sounding first');
    current = open(home.world, { film: home.painter.film, display: mount, limit });
    return current;
  }
  // A mistyped first request must not quietly park a running painting.
  function call(path, args) {
    const fresh = !current;
    const run = current ?? start();
    try {
      const receiver = path.length === 2 ? run[path[0]] : run;
      const value = receiver[path.at(-1)](...args);
      if (fresh && value instanceof Promise) {
        return value.catch((error) => {
          run.close();
          throw error;
        });
      }
      return value;
    } catch (error) {
      if (fresh) run.close();
      throw error;
    }
  }
  function methods(names, ...prefix) {
    return Object.freeze(Object.fromEntries(names.map((k) => [k, (...args) => call([...prefix, k], args)])));
  }
  const soundings = Object.freeze({
    open: start,
    close,
    get current() {
      return current;
    },
    ...methods(['advance', 'advanceSync', 'stats', 'controls', 'raw', 'png']),
    watch: methods(['face', 'deposit', 'ray', 'sample'], 'watch'),
    follow: methods(['pickup', 'pigment', 'mixture', 'well', 'richest'], 'follow'),
    reply: methods(['wind'], 'reply'),
    omit: methods(['wind'], 'omit'),
  });
  signal.addEventListener('abort', close, { once: true });
  screen.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    close();
  }, { signal });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.repeat && !e.isComposing && !e.defaultPrevented) close();
  }, { signal });
  const api = Object.defineProperties({}, Object.getOwnPropertyDescriptors(home));
  api.soundings = soundings;
  for (const key of ['advance', 'frame', 'pause', 'replay', 'record', 'compare', 'raw', 'resize']) {
    api[key] = (...args) => {
      if (current) throw Error('The morning is parked. Use redsky.soundings or close it first.');
      return home[key](...args);
    };
  }
  api.controls = (change) => {
    if (current && change !== undefined) {
      throw Error('The morning is parked. Use redsky.soundings.controls().');
    }
    return home.controls(change);
  };
  return api;
}
