// Common seat for visits, passages and the paired Flor observation.
// Build dist using node experiments/pages.mjs before recording.
const assert = require('node:assert/strict');
const path = require('node:path');
const frames = [1, 15, 60, 150, 300, 600, 900];

async function seat(browser, id) {
  const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
  const page = await browser.newPage({ viewport: { width: 640, height: 420 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (!process.env.LIVE) {
    await page.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (!url.href.startsWith(root)) return r.abort();
      const name = url.pathname.slice('/redsky/'.length);
      return r.fulfill({
        path: path.join(__dirname, '../dist', name, url.pathname.endsWith('/') ? 'index.html' : ''),
      });
    });
  }
  await page.goto(root + id + '/?dev&paused&resolution=640');
  await page.waitForFunction(() => !!globalThis.redsky?.soundings);
  const { settings, width, height, frames } = await page.evaluate(() => redsky.bookmark());
  assert.deepEqual([settings.profile, width, height, frames], [id, 640, 420, 0]);
  return {
    page,
    async finish() {
      await page.close();
      assert.deepEqual(errors, []);
    },
  };
}
module.exports = { seat, frames };
