// Walk the packaged or deployed site at its actual repository prefix.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { webkit, chromium } = require('playwright');
const framing = require('./framing.cjs');
const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
const stills = process.env.STILLS;

async function visit(b, width, height, js = true) {
  // The work itself keeps moving on a desktop with Reduce Motion enabled.
  const reducedMotion = width >= 1024 ? 'reduce' : 'no-preference';
  const p = await b.newPage({ viewport: { width, height }, javaScriptEnabled: js, reducedMotion });
  if (js) {
    assert.equal(
      await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
      reducedMotion === 'reduce',
    );
  }
  const errors = [], versions = new Set();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  p.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.endsWith('.js')) {
      versions.add(u.searchParams.get('v') ?? u.pathname.match(/\/v\/([0-9a-f]{16})\//)?.[1]);
    }
    if (u.pathname.includes('/soundings/')) errors.push('Visitor loaded ' + u.pathname);
  });
  if (!process.env.LIVE) {
    await p.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (!url.href.startsWith(root)) return r.abort();
      const name = url.pathname.slice('/redsky/'.length);
      return r.fulfill({
        path: path.join(__dirname, '../dist', name, url.pathname.endsWith('/') ? 'index.html' : ''),
      });
    });
  }
  async function check(name) {
    await p.waitForLoadState();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, name);
    assert.ok(
      await p.locator('pre').evaluateAll((blocks) => blocks.every((b) => b.scrollWidth <= b.clientWidth)),
    );
    assert.ok(
      await p.evaluate(() =>
        !globalThis.redsky && Array.from(document.images).every((i) => i.naturalWidth > 0)
      ),
      name,
    );
    if (stills && js) {
      fs.mkdirSync(stills, { recursive: true });
      await p.screenshot({ path: path.join(stills, name + '-' + width + '.png'), fullPage: true });
    }
  }
  async function watch(count) {
    if (!js) return framing(p);
    await p.waitForFunction((n) => document.querySelectorAll('canvas[width]').length >= n, count);
    // A transferred canvas can be read here, but its context belongs to the worker.
    const first = await p.evaluateHandle(() => new WeakMap());
    await p.waitForFunction(
      ({ first, count }) => {
        const images = Array.from(document.querySelectorAll('canvas'), (canvas) => {
          const pixels = canvas.toDataURL();
          if (pixels.length < 100) return false;
          if (!first.has(canvas)) first.set(canvas, pixels);
          return first.get(canvas) !== pixels;
        });
        return images.length >= count && images.every(Boolean);
      },
      { first, count },
      { polling: 500 },
    );
    await first.dispose();
    return framing(p);
  }
  async function exitLink(id) {
    const back = p.getByRole('link', { name: /^Back to / });
    assert.equal(await back.getAttribute('href'), '../paintings/' + id + '/');
    assert.equal(await p.locator('a,button,input').count(), 1);
    await back.focus();
    assert.ok(await back.evaluate((b) => document.activeElement === b));
  }
  const follow = async (where, href) => {
    await p.locator(where).first().click();
    await p.waitForURL(root + href);
  };
  await p.goto(root + 'studies/');
  await check('studies');
  assert.equal(versions.size, 0);
  assert.equal(await p.locator('input,button,select,canvas,script').count(), 0);
  assert.equal(await p.locator('a .whole,.whole a').count(), 0);
  const areas = await p.locator('.whole rect').evaluateAll((rects) =>
    rects.map((r) => ['x', 'y', 'width', 'height'].map((k) => Number(r.getAttribute(k))))
  );
  assert.deepEqual(areas, [[259, 412, 160, 70], [420, 30, 220, 180]]);
  if (js) {
    for (
      const [id, file] of [
        ['paint', 'swatch'],
        ['water', 'column'],
        ['light', 'light'],
        ['hand', 'clearing'],
        ['return', 'sitting'],
        ['sluggish', 'sluggish'],
        ['seam', 'seam'],
        ['thread', 'thread'],
      ]
    ) {
      await follow('#' + id + ' figure a', 'studies/' + file + '.html');
      await check(file);
      if (file === 'sitting' || file === 'thread') {
        const selector = file === 'sitting' ? '#painting option' : '#scene optgroup option';
        assert.deepEqual(await p.locator(selector).evaluateAll((options) => options.map((o) => o.value)), [
          'firline',
          'monkeys-birthday',
          'the-ledge',
        ]);
      }
      assert.ok(await p.locator('input,select').count());
      await follow('header a[href*="#"]', 'studies/#' + id);
    }
    if (width < 450) {
      await p.locator('#ridge figure a').click();
      const plates = p.locator('.frame');
      const second = plates.nth(1);
      await second.waitFor();
      await second.evaluate((b) => scrollBy(0, b.getBoundingClientRect().top - 75));
      const before = await second.boundingBox();
      await second.click();
      const after = await second.boundingBox();
      assert.ok(after.y >= 0 && Math.abs(after.y - before.y) < 1, JSON.stringify({ before, after }));
      await second.press('Enter');
      assert.ok(await plates.first().evaluate((b) => document.activeElement === b));
      await p.locator('details summary').first().click();
      await p.click('#run');
      await p.waitForSelector('#play');
      assert.ok(
        await p.locator('#play').evaluate((b) =>
          document.activeElement === b && b.getBoundingClientRect().top >= 0 &&
          b.getBoundingClientRect().bottom <= innerHeight
        ),
      );
      await p.click('#stop');
      assert.equal(await p.evaluate(() => document.activeElement.id), 'run');
    }
  }
  await p.goto(root);
  await watch(1);
  await check('home');
  const picture = await p.locator('.front .plate').boundingBox();
  await p.mouse.click(picture.x + picture.width / 2, picture.y + picture.height / 2);
  await p.waitForURL(root + 'firline/');
  await watch(1);
  await exitLink('firline');
  await p.goBack();
  await follow('#paintings a', 'paintings/');
  assert.deepEqual(
    await p.locator('.collection .plate').evaluateAll((plates) => plates.map((x) => x.dataset.painting)),
    ['firline', 'monkeys-birthday', 'the-ledge'],
  );
  await watch(width >= 1024 ? 3 : 2);
  if (width >= 1024) assert.equal(await p.evaluate(() => document.documentElement.scrollHeight), height);
  await check('paintings');
  for (
    const [id, poster, title] of [
      ['firline', 'before.jpg', 'Firline'],
      ['monkeys-birthday', 'monkeys-birthday.jpg', 'Monkey’s birthday'],
      ['the-ledge', 'the-ledge.jpg', 'The Ledge Below'],
    ]
  ) {
    await follow('.collection a[href="./' + id + '/"]', 'paintings/' + id + '/');
    await watch(1);
    assert.equal(await p.locator('.front .plate').getAttribute('data-painting'), id);
    assert.ok((await p.locator('.front img').getAttribute('src')).endsWith('/' + poster));
    assert.ok((await p.locator('#source p').innerText()).trim());
    assert.ok((await p.locator('#model').innerText()).trim());
    assert.equal(await p.locator('input,button,select').count(), 0);
    const details = p.locator('#particulars details');
    assert.equal(await details.locator('dt').count(), 5);
    assert.equal(await details.getAttribute('open'), null);
    await details.locator('summary').click();
    assert.ok(await details.locator('dl').isVisible());
    await check('note-' + id);
    await follow('.front figcaption a', id + '/');
    await watch(1);
    assert.equal(await p.locator('html').getAttribute('data-profile'), id);
    assert.equal(await p.title(), 'Red Sky · ' + title);
    await exitLink(id);
    if (!js) assert.ok((await p.locator('img').getAttribute('src')).endsWith('/' + poster));
    await check(id);
    if (width < 450) {
      const original = await framing(p);
      await p.setViewportSize({ width: height, height: width });
      assert.deepEqual(await watch(1), original);
      await p.setViewportSize({ width, height });
      assert.deepEqual(await watch(1), original);
    }
    await follow('.return', 'paintings/' + id + '/');
    await follow('header a', 'paintings/#' + id);
  }
  await follow('header a', '#paintings');
  await follow('#studies a', 'studies/');
  if (js && width >= 1024) {
    await p.goto(root + 'firline/?studio');
    await watch(1);
    assert.equal(await p.title(), 'Red Sky · Firline · Studio');
    assert.ok(await p.evaluate(() => !globalThis.redsky));
    await exitLink('firline');
  }
  assert.deepEqual(errors, []);
  if (js) assert.ok(versions.size === 1 && /^[0-9a-f]{16}$/.test([...versions][0]));
  console.log({ root, width, js, versions: [...versions] });
  await p.close();
}
(async () => {
  // Playwright's headless Chromium defaults to software Vulkan on macOS.
  // Exercise the same path as an ordinary hardware-accelerated visit here.
  const angle = process.platform === 'darwin' && !process.env.SOFTWARE
    ? '--use-angle=metal'
    : '--enable-unsafe-swiftshader';
  const b = await engine.launch(engine === webkit ? {} : { args: [angle] });
  try {
    await visit(b, 1250, 830);
    await visit(b, 393, 852);
    await visit(b, 360, 780, false);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
