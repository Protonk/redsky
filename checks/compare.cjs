// Same reader, installed under the Pages prefix, with both display paths.
const assert = require('node:assert/strict');
const path = require('node:path');
const { mkdirSync, readFileSync } = require('node:fs');
const { STILLS, LIVE, ENGINE = 'webkit' } = process.env;
const root = LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';

async function run() {
  const browser = await require('playwright')[ENGINE].launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    if (!LIVE) {
      await page.route('**/*', (r) => {
        const u = new URL(r.request().url());
        if (u.protocol === 'blob:') return r.continue();
        if (!r.request().url().startsWith(root)) return r.abort();
        const file = u.pathname.slice('/redsky/'.length);
        return r.fulfill({
          path: path.join(__dirname, '../dist', file, file.endsWith('/') ? 'index.html' : ''),
        });
      });
    }
    const done = async (name) => {
      await page.waitForSelector('#run:enabled');
      assert.deepEqual(errors, []);
      assert.ok(await page.isVisible('#result'), await page.textContent('#status'));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const images = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll('canvas'),
          (c) => c.getContext('2d').getImageData(0, 0, 1, 1).data[3],
        )
      );
      assert.ok(images.length >= 2 && images.every((v) => v === 255));
      if (STILLS) {
        mkdirSync(STILLS, { recursive: true });
        await page.screenshot({ path: path.join(STILLS, name + '.png'), fullPage: true });
      }
      await page.locator('#accounts').evaluate((d) => d.open = true);
      const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
      if (STILLS) await download.saveAs(path.join(STILLS, name + '.json'));
      return JSON.parse(readFileSync(await download.path(), 'utf8'));
    };
    await page.goto(root + 'compare/');
    const first = await done('desk');
    assert.equal(first.evidence.input.source, 'the-ledge');
    assert.deepEqual(first.evidence.pairs[0].answers.map((q) => q.met), [true, false]);
    assert.equal(await page.locator('figure:visible').count(), 2);
    console.log(ENGINE, await page.textContent('#caption'));
    await page.click('#views button:last-child');
    assert.equal(await page.locator('figure:visible').count(), 1);
    await page.fill('#frame', '0');
    assert.equal(await page.textContent('output'), '0 / 60');
    await page.selectOption('#examples', { label: 'The Ledge Below · second exposure' });
    const flash = await done('flash');
    assert.deepEqual(flash.evidence.pairs[0].answers.map((a) => a.met), [true, false]);
    await page.click('#exposure-label');
    assert.match(await page.innerText('#exposure-table'), /Credit in/);
    const worked = (flash.evidence.reports[0].intervals[1].worked / flash.evidence.second).toFixed(3);
    assert.ok((await page.innerText('#exposure-table')).includes(worked));
    await page.fill('#frame', '1');
    assert.ok(!(await page.innerText('#exposure-table')).includes(worked));
    await page.click('#exposure-label');
    await page.selectOption('#examples', { index: 3 });
    assert.equal((await done('pulse')).evidence.input.frames, 2);
    await page.selectOption('#examples', { label: 'Rose · a borrowed start' });
    const rose = await done('rose');
    assert.equal(await page.inputValue('#site'), '3');
    assert.equal(await page.locator('canvas').first().getAttribute('width'), '37');
    assert.deepEqual(rose.evidence.reports.map((r) => r.intervals[16].contacts), [4, 0, 4]);
    const before = await page.locator('canvas').first().evaluate((c) => c.toDataURL());
    const reading = await page.textContent('#pictures');
    await page.check('#amplify');
    assert.notEqual(await page.locator('canvas').first().evaluate((c) => c.toDataURL()), before);
    assert.equal(await page.textContent('#pictures'), reading);
    await page.fill('#frame', '2');
    await page.click('#exposure-label');
    assert.match(await page.innerText('#exposure-table'), /Starts relayed/);
    await page.selectOption('#examples', { label: 'One site · four test cards' });
    assert.equal((await done('card')).evidence.reports.length, 4);
    assert.match(await page.innerText('#table'), /Removed/);
    await page.fill('#frame', '1');
    assert.match(await page.innerText('#exposure-table'), /Card RGB/);
    await page.click('#exposure-label');
    await page.selectOption('#examples', { label: 'The Ledge Below · three weights' });
    const weights = await done('weights');
    assert.ok(weights.passed);
    assert.equal(weights.evidence.reports[3].rule.tools[0].weight, 'pickup');
    assert.ok(weights.evidence.reports[3].totals.uses > 0);
    await page.selectOption('#examples', { label: 'Monkey’s birthday · cool at opening' });
    const shared = await done('shared');
    assert.equal(shared.evidence.from.name, 'proposed');
    assert.ok(shared.evidence.pairs[0].answers[1].met);
    assert.match(await page.textContent('#pictures'), /19 → 12 °C/);
    assert.match(await page.textContent('#caption'), /Prepared by proposed/);
    await page.selectOption('#examples', { index: 1 });
    assert.equal((await done('three')).evidence.reports.length, 3);
    assert.equal(await page.inputValue('#frame'), '60');
    await page.setViewportSize({ width: 390, height: 810 });
    const text =
      '(painter sibling proposed) (compare proposed sibling (on monkeys-birthday 6) (require (same rgb)))';
    await page.fill('#study', text);
    await page.click('#run');
    const custom = await done('phone');
    assert.ok(custom.passed);
    assert.equal(await page.locator('figure:visible').count(), 1);
    await page.reload();
    assert.deepEqual((await done('reload')).evidence, custom.evidence);
    const replay = async (data) => {
      await page.setInputFiles('#replay', {
        name: 'reading.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data, null, 2)),
      });
      await page.waitForSelector('#run:enabled');
    };
    await replay(shared);
    assert.match(await page.textContent('#status'), /Verified/);
    const otherRoom = structuredClone(shared);
    otherRoom.evidence.handover.studios[0] = 'changed';
    await replay(otherRoom);
    assert.match(
      await page.textContent('#status'),
      /Readings and verdicts agree.*handover studio digests differ/,
    );
    assert.equal(await page.isVisible('#result'), false);
    const old = JSON.parse(readFileSync(path.join(__dirname, '../docs/sittings/cool-at-opening.json')));
    await replay(old);
    assert.match(await page.textContent('#status'), /format 1, instrument 9.*revision/);
    await replay(custom);
    assert.match(await page.textContent('#status'), /Verified/);
    const changed = structuredClone(custom);
    changed.evidence.reports[0].film.direction = 'changed';
    await replay(changed);
    assert.match(await page.textContent('#status'), /direction/);
    await page.fill('#study', '(compare present missing (on pulse))');
    await page.click('#run');
    assert.match(await page.textContent('#status'), /Unknown painter/);
    assert.equal(await page.isVisible('#result'), false);
    // Follow another shared comparison without opening a new document.
    await page.evaluate((text) => location.hash = encodeURIComponent(text), flash.text);
    await page.waitForSelector('#result:visible');
    assert.equal(await page.inputValue('#study'), flash.text);
    assert.deepEqual((await done('fragment')).evidence, flash.evidence);
    await page.evaluate(() => location.hash = '%ff');
    await page.waitForFunction(() =>
      document.querySelector('#status').textContent === 'Invalid comparison link'
    );
    assert.equal(await page.isVisible('#result'), false);
    assert.deepEqual(errors, []);
    console.log(ENGINE, root, 'passages, program, evidence, replay, invalid name and narrow view passed');
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
