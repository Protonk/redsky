const assert = require('node:assert/strict');

// Measure the displayed box as well as the buffer that determined the seat.
module.exports = async function framing(page) {
  const frames = await page.locator('canvas:visible, img:visible').evaluateAll((elements) =>
    elements.map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      const full = document.documentElement.hasAttribute('data-profile');
      const pixels = e instanceof HTMLCanvasElement ? [e.width, e.height] : [e.naturalWidth, e.naturalHeight];
      return { x, y, width, height, full, pixels, fit: getComputedStyle(e).objectFit };
    })
  );
  assert.ok(frames.length, page.url());
  const view = page.viewportSize();
  const back = frames.some((f) => f.full) ? await page.locator('.return').boundingBox() : null;
  for (const { x, y, width, height, full, pixels: [w, h], fit } of frames) {
    assert.ok(w > 0 && 5 * w === 8 * h, page.url() + ' buffer ' + [w, h]);
    assert.ok(Math.abs(width - height * 8 / 5) < 1, page.url() + ' box ' + [width, height]);
    assert.equal(fit, 'contain');
    if (full) {
      assert.ok(back && back.width >= 44 && back.height >= 44, page.url());
      assert.ok(back.y >= 0 && back.x >= 0 && back.x + back.width <= view.width);
      assert.ok(back.y + back.height <= y || back.x + back.width <= x, page.url() + ' covered by link');
      const side = view.width >= view.height * 8 / 5 + 88;
      const room = side ? view.height : view.height - 44;
      assert.ok(Math.abs(width - Math.min(view.width, room * 8 / 5)) < 1, page.url());
      assert.ok(Math.abs(2 * x + width - view.width) < 1, page.url());
      const top = Math.max(side ? 0 : 44, (view.height - height) / 2);
      assert.ok(Math.abs(y - top) < 1 && y + height <= view.height + .1, page.url());
    }
  }
  return frames.map((f) => f.pixels);
};
