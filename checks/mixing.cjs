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
    const paper = 'https://github.com/Protonk/paddlewheel/blob/main/';
    assert.equal(await page.locator(`footer a[href="${paper}MIXING.md"]`).count(), 1);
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
    const picture = '#words article:nth-of-type(2) [role=status]';
    await page.click('[data-reading=crop]');
    assert.match(await read(picture), /\s0%/);
    const cropSource = paper + 'history/MIXING-WORKSHOP-PLAN.md#leaving-the-beach-out';
    assert.equal(await page.locator(`${picture} a[href="${cropSource}"]`).count(), 1);
    await page.click('[data-reading=return]');
    assert.match(await read(picture), /42\.4%/);
    await choose('lightQuestion', 'deposit');
    assert.match(await read(picture), /Open/);
    await page.click('#words .desk-link a');
    const checkCut = async (rows) => {
      const width = await page.locator('#another-inch .paper-cut img').evaluate(async (image, height) => {
        await image.decode();
        const box = image.parentElement.getBoundingClientRect();
        const plate = image.getBoundingClientRect();
        return image.naturalWidth === 640 && image.naturalHeight === 420 &&
          Math.abs(box.height - box.width * height / 640) < 1 &&
          Math.abs(plate.top - box.top) < 1 && Math.abs(plate.height - box.width * 420 / 640) < 1 &&
          getComputedStyle(image.parentElement).overflow === 'hidden' && box.width;
      }, rows);
      assert.ok(width > 0 && width <= 640);
      return width;
    };
    const firstWidth = await checkCut(240);
    assert.equal(await page.locator('#another-inch').count(), 1);
    assert.match(await read('#another-inch .another-passage'), /“More of the same, please\.”/);
    assert.match(await read('#another-inch .another-passage'), /We left the beach out/);
    assert.match(await read('#another-inch [role=status]'), /Dido wrote 1\/2 blue/);
    assert.match(await read('#another-inch [role=status]'), /1\/2 blue|1\/4 blue/);
    await choose('anotherFirst', '');
    assert.match(await read('#another-inch [role=status]'), /15 then 13 · Dido wrote 0 blue/);
    assert.match(await read('#another-inch .trial-note'), /stock quarter is 0 blue/);
    await choose('anotherFirst', '15');
    await page.click('#another-inch [data-word=please]');
    assert.match(await read('#another-inch [role=status]'), /got no fresh blue/);
    await page.click('#another-inch [data-word=byThen]');
    await choose('anotherQuestion', 'oil');
    assert.match(await read('#another-inch [role=status]'), /remains open/);
    await page.click('#another-inch [data-word=inch]');
    await choose('anotherQuestion', 'stone');
    await choose('anotherReading', 'crop');
    assert.match(await read('#another-inch [role=status]'), /includes the stone and its shadow/);
    assert.equal(
      await page.locator(`#another-inch [role=status] a[href="${paper}docs/workshop/inch-plan.md"]`).count(),
      1,
    );
    await choose('anotherReading', 'meter');
    assert.match(await read('#another-inch [role=status]'), /full picture/);
    await choose('anotherQuestion', 'buyPaint');
    assert.equal(
      await page.locator(`#another-inch [role=status] a[href="${paper}docs/workshop/inch.md"]`).count(),
      1,
    );
    assert.match(await read('#another-inch [role=status]'), /decrease of 301\.73 nL/);
    assert.match(await read('#another-inch [role=status]'), /Cobalt blue withdrawal rose 5\.59 nL/);
    await page.click('#another-inch [data-leaf=II]');
    assert.equal(await checkCut(360), firstWidth);
    assert.match(await read('#another-inch .trial-note'), /Either order fits leaf II/);
    await page.click('#another-inch [data-word=same]');
    assert.equal(await page.locator('#another-inch [role=status] details').count(), 2);
    assert.match(await read('#another-inch [role=status]'), /13 then 15 · Dido wrote 1\/2 blue/);
    assert.match(await read('#another-inch [role=status]'), /15 then 13 · Dido wrote 0 blue/);
    assert.equal(await page.locator('[name=anotherFirst]').inputValue(), '');
    assert.match(await read('#another-inch .another-passage'), /slip had gone astray/);
    assert.match(await read('#another-inch .another-passage'), /holding the beach down/);
    await choose('anotherFirst', '15');
    assert.match(await read('#another-inch .trial-note'), /Either order fits leaf II/);
    await page.click('#another-inch [data-word=same]');
    assert.match(await read('#another-inch [role=status]'), /Dido wrote (?:1\/2|0) blue/);
    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal(await checkCut(360), 640);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(engine, live ? 'Pages' : 'local', 'Wells, deals, words and narrow and wide views passed.');
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
