let player;
self.onmessage = async ({ data }) => {
  if (!data.canvas) {
    player.show(data.visible);
    return;
  }
  try {
    const { playback } = await import('./playback.js');
    player = playback(data.canvas, data.settings, data.options, () => self.postMessage('lost'));
    player.show(true);
    self.postMessage('ready');
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
