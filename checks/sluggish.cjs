// Run against the Pages build, the live release or the source (--plate).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const { LIVE, ENGINE, STILLS } = process.env;
const plate = process.argv.includes('--plate');
const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const engine = ENGINE === 'chromium' ? chromium : webkit;

async function visit(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()]);
  });
  if (!LIVE) {
    await page.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (!u.href.startsWith(root)) return r.abort();
      const file = path.join(
        __dirname,
        plate ? '../site' : '../dist',
        u.pathname.slice('/redsky/'.length),
        u.pathname.endsWith('/') ? 'index.html' : '',
      );
      return r.fulfill({ path: file });
    });
  }
  if (plate) await page.goto(root + 'studies/sluggish.html');
  else {
    await page.goto(root + 'studies/');
    const card = page.locator('#sluggish img');
    assert.equal(await card.evaluate((i) => i.naturalWidth), 1536);
    await card.click();
    await page.waitForURL(root + 'studies/sluggish.html');
  }
  async function tick(n) {
    await page.waitForFunction((t) => document.querySelector('#section').dataset.tick === String(t), n, {
      timeout: 12000,
    });
  }
  async function seek(n) {
    await page.locator('#time').evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input'));
    }, n);
    await tick(n);
  }
  const still = async (name) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (STILLS) {
      fs.mkdirSync(STILLS, { recursive: true });
      await page.screenshot({ path: path.join(STILLS, name + '-' + width + '.png'), fullPage: true });
    }
  };
  const row = (key) =>
    page.locator('[data-event="' + key + '"]').first().locator('td').evaluateAll((cols) =>
      cols.map((c) => Number(c.textContent))
    );
  const picture = () => page.locator('#section').evaluate((c) => c.toDataURL());
  await tick(48);
  assert.equal(await page.locator('#clock').textContent(), '5:00');
  const first = await picture();
  if (plate && width > 800) {
    fs.writeFileSync(
      path.resolve(__dirname, '../site/studies/plates/sluggish.png'),
      Buffer.from(first.split(',')[1], 'base64'),
    );
  }
  await still('section');
  await page.locator('#section').press('ArrowDown');
  const where = await page.locator('#placeName').textContent();
  await page.locator('#section').click({ position: { x: 4, y: 4 } });
  assert.notEqual(await page.locator('#placeName').textContent(), where);
  await page.locator('#start').click();
  await tick(0);
  assert.deepEqual(await row('input'), [0, 0, 0]);
  await page.locator('#rate').selectOption('60');
  await page.locator('#play').click();
  await page.waitForFunction(() => document.querySelector('#section').dataset.tick >= 2);
  await page.locator('#play').click();
  assert.equal(await page.locator('#play').textContent(), 'Play');
  // Within a single optical step the displayed field and account
  // advance together. Pause and compare the same instant in grey.
  await seek(48);
  await page.locator('#rate').selectOption('1');
  await page.locator('#play').click();
  await page.waitForFunction(() => Number(document.querySelector('#section').dataset.tick) > 48.06);
  await page.locator('#play').click();
  const position = await page.locator('#section').getAttribute('data-tick');
  assert.ok(Number(position) > 48 && Number(position) < 49);
  assert.ok((await picture()) !== first);
  await page.locator('#stone').selectOption('grey');
  await tick(position);
  await page.locator('#stone').selectOption('shale');
  await tick(position);
  await seek(96);
  const shale = await row('emerged');
  assert.ok(shale[0] > shale[2] && shale[2] > 0);
  assert.ok((await row('afterTurn')).every((v, i) => v > 0 && v < shale[i]));
  const whole = await picture();
  for (const layer of ['first', 'rock', 'under']) {
    await page.locator('#layer').selectOption(layer);
    assert.ok((await picture()) !== whole);
    assert.deepEqual(await row('emerged'), shale);
  }
  await still('turned');
  await page.locator('#layer').selectOption('all');
  assert.ok((await picture()) === whole);
  await page.locator('#stone').selectOption('grey');
  await tick(96);
  const grey = await row('emerged');
  assert.ok(grey[0] < grey[2]);
  await page.locator('#stone').selectOption('shale');
  await tick(96);
  const water = await row('water');
  await page.locator('#loss').selectOption('pool');
  await tick(96);
  assert.ok((await row('water')).every((v, i) => v > water[i]));
  await page.locator('details summary').click();
  await still('account');
  await page.locator('#loss').selectOption('clear');
  await tick(96);
  await seek(192);
  assert.ok((await row('error')).every((v) => v < 1e-11));
  await seek(48);
  assert.ok((await picture()) === first, 'Replaying the same exposure');
  await page.locator('header a[href*="#"]').click();
  await page.waitForURL(root + 'studies/#sluggish');
  assert.deepEqual(errors, []);
  console.log(engine.name(), width, root, shale, grey, 'passed');
  await page.close();
}

(async () => {
  assert.ok(!plate || !LIVE);
  const browser = await engine.launch();
  try {
    await visit(browser, 1080, 880);
    await visit(browser, 375, 820);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
