// Document import maps don't extend into workers. The packaged worker and
// its relative imports live together under the document's release number.
const revision = new URL(import.meta.url).searchParams.get('v');
const workerURL = new URL((revision ? './v/' + revision + '/' : '') + 'paint-worker.js', import.meta.url);

// Give the browser a paint and an input opportunity between starts. This
// matters most when a whole world has to be prepared on the main thread.
const local = new Set();
let queue = Promise.resolve();
function yieldFrame() {
  return new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
}

export function display(host, settings, options) {
  let visible = false, player, queued = false, losses = 0;
  let threaded = typeof Worker === 'function' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;

  function stop() {
    local.delete(player);
    player.stop();
    player = null;
    host.querySelector('canvas')?.remove();
  }
  function lost() {
    stop();
    // Keep the poster after a second loss. Don't loop on a failing device.
    losses++;
    wake();
  }
  function background(canvas) {
    const worker = new Worker(workerURL, { type: 'module' });
    function fallback(error) {
      stop();
      threaded = false;
      console.warn('Trying the local canvas', error);
      wake();
    }
    player = {
      show(show) {
        // A quick departure can cancel imports. Don't keep a half-built
        // painting in the back/forward cache or finish an invisible one.
        if (!show && !canvas.isConnected) stop();
        else worker.postMessage({ visible: show });
      },
      stop() {
        worker.onmessage = worker.onerror = null;
        worker.terminate();
      },
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fallback(event.message);
    };
    worker.onmessage = ({ data }) => {
      if (data.error) fallback(data.error);
      else if (data === 'lost') lost();
      else if (data === 'ready') host.append(canvas);
    };
    try {
      const surface = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: surface, settings, options }, [surface]);
    } catch (error) {
      fallback(error);
    }
  }
  async function start() {
    queued = false;
    if (!visible) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = options.width;
    canvas.height = options.height;
    if (threaded) {
      try {
        background(canvas);
        return;
      } catch {
        threaded = false;
      }
    }
    queued = true;
    try {
      const { playback } = await import('./playback.js');
      if (!visible) return;
      player = playback(canvas, settings, options, lost);
      host.append(canvas);
      local.add(player);
      player.show(true);
    } catch (error) {
      console.warn('Keeping the still for', settings.profile, error);
    } finally {
      queued = false;
      // Preparation time is not elapsed time for the neighbouring paintings.
      for (const other of local) other.reset();
    }
  }
  function wake() {
    if (!visible || player || queued || losses > 1) return;
    queued = true;
    queue = queue.then(yieldFrame).then(start);
  }
  return (show) => {
    if (visible === show) return;
    visible = show;
    if (player) player.show(visible);
    else wake();
  };
}
