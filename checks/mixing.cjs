// Exercise the three connected sheets through the studies catalogue.
const assert = require('node:assert/strict');
const { join } = require('node:path');
const engine = process.env.ENGINE || 'webkit', live = !!process.env.LIVE;
const root = live ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const dist = join(__dirname, '../dist');

async function run() {
  const browser = await require('playwright')[engine].launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 960 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    if (!live) {
      await page.route('**/*', (r) => {
        const url = r.request().url();
        if (!url.startsWith(root)) return r.abort();
        const name = new URL(url).pathname.slice('/redsky/'.length);
        return r.fulfill({ path: join(dist, name, name.endsWith('/') ? 'index.html' : '') });
      });
    }
    const read = (selector) => page.locator(selector).textContent();
    const choose = (name, value) => page.selectOption('[name=' + name + ']', value);
    await page.goto(root + 'studies/');
    await page.click('#mixing figure a');
    await page.waitForSelector('#wells .well');
    assert.deepEqual(errors, []);
    const wells = page.locator('#wells .well');
    assert.equal(await wells.count(), 24);
    await wells.nth(17).click();
    assert.equal(await read('#selected-name'), 'Well 17');
    assert.equal(await read('#selected-original'), '1/4');
    assert.equal(await read('#brush-value'), '3/16');
    assert.match(await read('#draw-story'), /3\/16/);
    assert.equal(await read('#fresh-blue'), '1/8');
    assert.match(await read('#card-total'), /5\/16/);
    await page.uncheck('#toCard');
    assert.match(await read('#card-total'), /brush.*5\/16/);
    await page.check('#toCard');
    const fill = wells.nth(17).locator('.fill i');
    assert.ok(await fill.isVisible());
    assert.ok(
      await fill.evaluate((el) => {
        const [red, green, blue] = getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number);
        return blue > green && green > red;
      }),
    );

    await page.click('#compare');
    assert.match(await read('#comparison-copy'), /palettes agree/);
    await page.click('#reverse');
    assert.match(await read('#read-story'), /read 0 /);
    assert.equal(await read('#fresh-blue'), '0');
    await page.selectOption('#delivery', 'lost');
    assert.match(await read('#reading'), /lost/);
    assert.equal(await read('#fresh-blue'), '1/16');
    await page.selectOption('#delivery', 'unseen');
    assert.match(await read('#read-story'), /No reading/);
    assert.equal(await read('#fresh-blue'), '1/16');
    await page.click('#exchange');
    assert.match(await read('#comparison-copy'), /palettes differ/);
    assert.equal(await read('#selected-original'), '1/2');
    await page.click('#exchange');
    await page.click('#reverse');

    const result = '#deals [role=status]';
    const reveal = () => page.click('#deals button');
    assert.equal(await page.locator('.packets tbody th').count(), 8);
    assert.equal(await read('#deals .guess strong'), '3/16');
    await reveal();
    assert.match(await read(result), /AAA carries 5\/16/);
    await choose('blue', 'original');
    assert.match(await read(result), /odd mean = 0/);
    await choose('studios', '17,19');
    assert.equal(await page.locator('.packets tbody th').count(), 16);
    await choose('blue', 'fresh');
    await choose('cover', 'AAAB');
    assert.equal(await read(result), '');
    await reveal();
    assert.match(await read(result), /AAAB carries 0/);
    assert.match(await read(result), /odd mean = 1\/32/);
    await choose('studios', '4,4');
    await reveal();
    assert.match(await read(result), /odd mean = 0/);
    await page.fill('#first', '14');
    await page.fill('#second', '14');
    assert.equal(await read(result), '');
    await wells.nth(18).click();
    assert.equal(await read('#selected-original'), '1/2');

    await page.setViewportSize({ width: 390, height: 844 });
    const order = '#words article:first-of-type [role=status]';
    await page.click('[data-word=more]');
    assert.match(await read(order), /1\/8 fresh blue/);
    await choose('first', '15');
    assert.match(await read(order), /contradicts/);
    await choose('slip', 'unknown');
    assert.match(await read(order), /Two answers fit.*0 fresh blue.*1\/16 fresh blue/s);
    await choose('first', '13');
    await choose('slip', 'yes');
    await page.click('#words .edit');
    assert.match(await read(order), /1\/8 blue and 1\/8 clear/);
    const picture = '#words article:last-of-type [role=status]';
    await page.click('[data-reading=crop]');
    assert.match(await read(picture), /\s0%/);
    await page.click('[data-reading=return]');
    assert.match(await read(picture), /42\.4%/);
    await choose('lightQuestion', 'deposit');
    assert.match(await read(picture), /Open/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(engine, live ? 'Pages' : 'local', 'Wells, deals, words and narrow view passed.');
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
