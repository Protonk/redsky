// Short navigation and live calculation test. FULL=1 follows the first
// set into the return. LIVE=1 walks the deployed site instead of dist.
const assert = require('node:assert/strict');
const path = require('node:path');
const { mkdirSync } = require('node:fs');
const engine = process.env.ENGINE || 'webkit', live = !!process.env.LIVE;
const root = live ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const shots = process.env.STILLS;
async function check(browser) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 868 } });
  p.setDefaultTimeout(120000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (!r.ok() && r.status() >= 400) errors.push(r.url());
  });
  if (!live) {
    await p.route('**/*', (r) => {
      if (!r.request().url().startsWith(root)) return r.abort();
      const file = new URL(r.request().url()).pathname.slice('/redsky/'.length);
      return r.fulfill({
        path: path.join(__dirname, '../dist', file, file.endsWith('/') ? 'index.html' : ''),
      });
    });
  }
  async function picture() {
    await p.waitForFunction(() =>
      !document.getElementById('study').hidden &&
      !document.getElementById('pictures').hasAttribute('aria-busy')
    );
    const ok = await p.evaluate(() =>
      [...document.querySelectorAll('figure:not([hidden]) canvas')].map((c) =>
        c.getContext('2d').getImageData(320, 210, 1, 1).data[3]
      )
    );
    assert.ok(ok.length && ok.every((a) => a === 255));
    assert.equal(await p.locator('#status').textContent(), '');
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  async function snap(name) {
    if (!shots) return;
    mkdirSync(shots, { recursive: true });
    await p.screenshot({ path: path.join(shots, name + '.png'), fullPage: true });
  }
  const click = async (selector) => {
    await p.click(selector);
    await picture();
  };
  const view = (n) => click('[data-view="' + n + '"]');
  await p.goto(root + 'studies/');
  await p.click('#hours a');
  await picture();
  assert.equal(await p.locator('figure:visible').count(), 3);
  await snap('desktop');
  await click('figure:first-child button');
  assert.equal(await p.locator('.frame[aria-pressed=true]').count(), 5);
  const offset = await p.locator('figure:first-child button').evaluate((b) => {
    const frame = b.getBoundingClientRect(), canvas = b.firstElementChild.getBoundingClientRect();
    return (canvas.left + canvas.width / 2) - (frame.left + frame.width / 2);
  });
  assert.ok(Math.abs(offset) < 4, 'The selected centre moved under magnification');
  await snap('enlarge');
  await p.keyboard.press('Escape');
  await click('#accounts summary');
  await p.waitForSelector('#tables td');
  assert.deepEqual(
    await p.locator('#tables table:first-child tbody tr:first-child td').allTextContents(),
    Array(3).fill('12.800'),
  );
  await p.selectOption('#material', 'linseed oil');
  await p.waitForSelector('#inventory tr:nth-child(6)');
  await snap('accounts');
  await click('#accounts summary');
  await view(2);
  await click('[data-t="64"]');
  await view(4);
  await view(3);
  await view('all');
  await click('[data-t="60"]');
  await p.click('#run');
  await p.waitForFunction(() =>
    !document.getElementById('transport').hidden ||
    document.getElementById('status').textContent.includes('stopped')
  );
  assert.equal(await p.locator('#status').textContent(), '');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'play');
  // A software WebGL frame can outlast the pointer actionability check.
  await p.locator('#play').evaluate((b) => b.click());
  await p.waitForSelector('#step:enabled');
  const now = await p.locator('#clock').textContent();
  await p.click('#step');
  assert.notEqual(await p.locator('#clock').textContent(), now);
  await view(1);
  await view('all');
  console.log(engine, 'stepped', now, await p.locator('#clock').textContent());
  if (process.env.FULL) {
    await p.click('#play');
    for (const date of ['60.00 s', '64.00 s']) {
      await p.waitForFunction(
        (t) => document.getElementById('clock').textContent === t || !document.getElementById('run').hidden,
        date,
        { timeout: 600000 },
      );
      assert.equal(await p.locator('#status').textContent(), '');
      await snap('live-' + date.slice(0, 2));
      console.log('Reached', date);
      if (date === '60.00 s') await p.click('#play');
    }
  }
  await click('#stop');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'run');
  for (const id of ['monkeys-birthday', 'the-ledge']) {
    await p.selectOption('#painting', id);
    await picture();
    await snap(id);
    for (const value of ['long', 'k384', 't30', 'equal']) {
      await p.selectOption('#allocation', value);
      await picture();
    }
  }
  await p.setViewportSize({ width: 393, height: 852 });
  await p.goto(root + 'studies/hours.html?scene=the-ledge');
  await picture();
  assert.equal(await p.locator('figure:visible').count(), 1);
  await snap('phone');
  await view(2);
  await click('#accounts summary');
  await p.waitForSelector('#tables td');
  await p.setViewportSize({ width: 320, height: 650 });
  await picture();
  await snap('narrow');
  assert.deepEqual(errors, []);
  console.log(engine, root, 'IX catalogue, stills, accounts, zoom, local work, stepping, phone passed');
}
async function run() {
  const b = await require('playwright')[engine].launch();
  try {
    await check(b);
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
