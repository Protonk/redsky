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
  page.setDefaultTimeout(120000);
  if (plate) await page.goto(root + 'studies/seam.html');
  else {
    await page.goto(root + 'studies/');
    const card = page.locator('#seam img');
    await card.click();
    await page.waitForURL(root + 'studies/seam.html');
  }
  const at = (selector) => page.locator(selector);
  await at('#bench:enabled').waitFor();
  const click = (value) => at('label:has([value="' + value + '"]) span').click();
  const picture = () => at('#image').evaluate((canvas) => canvas.toDataURL());
  const readings = () =>
    at('#rows tr').evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.cells).slice(1).map((v) => v.textContent === '—' ? null : parseFloat(v.textContent))
      )
    );
  const still = async (name) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width);
    if (!STILLS) return;
    fs.mkdirSync(STILLS, { recursive: true });
    await page.screenshot({ path: path.join(STILLS, 'seam-' + name + '.png'), fullPage: true });
  };
  const eye = (name, value) =>
    at('#' + name).evaluate((slider, v) => {
      slider.value = v;
      slider.dispatchEvent(new Event('input'));
    }, value);
  const first = await picture();
  if (plate) {
    fs.writeFileSync(
      path.resolve(__dirname, '../site/studies/plates/seam.png'),
      Buffer.from(first.split(',')[1], 'base64'),
    );
  }
  await at('#measures summary').first().click();
  await at('#rows tr').first().waitFor();
  const opening = await readings();
  console.log('Opening', opening);
  assert.ok(opening.flat().every(Number.isFinite));
  assert.equal(opening[0][2], 1);
  assert.ok(opening[1][2] > 1 && opening[2][0] > 120);
  assert.ok(await picture() === first, 'Marks entered the image');
  await still('full');
  await click('oil');
  assert.ok(await picture() !== first, 'Missing oil');
  const oil = await readings();
  console.log('Oil', oil);
  assert.deepEqual(oil.map((r) => r.slice(0, 4)), opening.map((r) => r.slice(0, 4)));
  await click('light');
  await click(0);
  const dry = await readings();
  await click(1);
  const drained = await readings();
  console.log('Dry', dry, 'Drained', drained);
  for (const a of [dry, drained]) {
    assert.ok(a.every((r) => r[0] === 0 && r[2] === 1));
    assert.ok(a[1][1] < opening[1][1] && a[1][3] > opening[1][3]);
  }
  assert.notDeepEqual(dry, drained);
  // The rim hides the far cut in air. With water it can be seen again.
  await eye('level', 27);
  assert.equal((await readings())[2][0], null);
  await at('#section summary').click();
  await at('#crossing circle').first().waitFor();
  assert.match(await at('#straight').textContent(), /blocked by 20 mm/);
  assert.match(await at('#bent').textContent(), /clears the lip by 37 mm/);
  await click(2);
  const low = await readings();
  console.log('Low', low);
  assert.ok(low[2][0] > 120 && low[2][3] < opening[2][3]);
  assert.equal(low[1][0], null);
  await still('low');
  await click('oil');
  console.log('Low in oil', await readings());
  await page.setViewportSize({ width: 390, height: 824 });
  await still('phone');
  await click('light');
  await eye('level', 73);
  await click(3);
  assert.ok(first === await picture(), 'Returning to the same seat changed the light');
  await at('#swap').click();
  const right = await picture();
  await at('#swap').click();
  assert.ok(right !== await picture() && right !== first);
  await eye('eye', 0);
  await at('#play').click();
  await page.waitForFunction(() => Number(document.querySelector('#image').dataset.ticks) >= 6);
  await at('#play').click();
  assert.ok(first !== await picture(), 'Stationary pool');
  assert.ok(await at('#marks').isVisible());
  await at('#reset').click();
  assert.ok(first === await picture(), 'Rewind changed the opening');
  await at('#tools').locator('..').locator('summary').click();
  await at('#loss').selectOption('pool');
  const turbid = await readings();
  assert.ok(turbid[1][3] < opening[1][3] && turbid[2][3] < opening[2][3]);
  await at('#stone').selectOption('bare');
  assert.notDeepEqual(turbid, await readings());
  await at('#loss').selectOption('clear');
  const raw = await readings();
  console.log('Original beds', raw);
  await eye('level', 27);
  await click(1);
  assert.equal((await readings())[2][0], null);
  await click(2);
  assert.ok((await readings())[2][0] > 120);
  await eye('level', 73);
  await click(3);
  await still('beds');
  await at('#stone').selectOption('coarse');
  const coarse = await readings();
  console.log('Coarse colour', coarse);
  assert.deepEqual(raw.map((r) => r.slice(0, 3)), coarse.map((r) => r.slice(0, 3)));
  assert.ok(coarse[2][3] < raw[2][3]);
  await still('coarse');
  await at('#stone').selectOption('fine');
  assert.ok(first === await picture(), 'Survey switch changed the light');
  const gl = await at('#image').evaluate((c) => c.getContext('webgl2').getError());
  assert.equal(gl, 0);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await engine.launch(engine === chromium ? { args: ['--enable-unsafe-swiftshader'] } : {});
  try {
    await visit(browser, 1120, 900);
    console.log('One seam passed in ' + engine.name());
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
