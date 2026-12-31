// Run the same painting on either side of the worker boundary. A pause
// clears the wall clock stamp. The next exposure still follows the last.
import { createPainting } from './main.js';

export function playback(canvas, settings, options, lost) {
  const painting = createPainting(canvas, settings, options);
  canvas.addEventListener('webglcontextlost', lost, { once: true });
  let request;
  function draw(now) {
    painting.frame(now);
    request = requestAnimationFrame(draw);
  }
  function show(visible) {
    cancelAnimationFrame(request);
    painting.frame(0);
    if (visible) request = requestAnimationFrame(draw);
  }
  return {
    show,
    reset: () => painting.frame(0),
    stop() {
      show(false);
      canvas.removeEventListener('webglcontextlost', lost);
      painting.dispose();
    },
  };
}
