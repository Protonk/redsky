// Exercise real IndexedDB including a new tab, one common exposure history,
// the zero-wait control and a repeat from the original moment of departure.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { webkit, chromium } = require('playwright');
const root = process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;

async function visit(browser, profile, width, remember) {
  const context = await browser.newContext({ viewport: { width, height: 884 } });
  // As in soundings.cjs, allow for cold shader compilation on software WebGL.
  context.setDefaultTimeout(180000);
  if (!remember) {
    await context.addInitScript(() => Object.defineProperty(globalThis, 'indexedDB', { value: undefined }));
  }
  const errors = [];
  if (!process.env.LIVE) {
    await context.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (!url.href.startsWith(root)) return r.abort();
      return r.fulfill({ path: path.join(__dirname, '../dist', url.pathname.slice('/redsky/'.length)) });
    });
  }
  const tab = async () => {
    const page = await context.newPage();
    page.on('console', (message) => {
      if (message.type() === 'error') console.error(message.text());
    });
    page.on('pageerror', (error) => {
      console.error(error);
      errors.push(error.message);
    });
    await page.goto(root + 'studies/sitting.html');
    return page;
  };
  let p = await tab();
  const still = () => p.locator('canvas').evaluate((el) => el.toDataURL());
  const snap = async (name) => {
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    if (process.env.STILLS) {
      await p.screenshot({
        path: path.join(process.env.STILLS, profile + '-' + name + '.png'),
        fullPage: true,
      });
    }
  };
  const select = async (name) => {
    await p.click('[data-view=' + name + ']');
    return still();
  };
  async function resume(value) {
    await p.selectOption('#duration', value);
    await p.click('#return');
    await p.waitForSelector('#views');
  }
  const go = (count) =>
    p.evaluate((n) => {
      for (let i = 0; i < n; i++) document.querySelector('#step').click();
    }, count);
  async function change(pair) {
    await p.click('#record summary');
    await p.selectOption('#pair', pair);
    await p.click('#try');
    assert.equal(await p.inputValue('#pair'), pair);
    assert.equal(await p.textContent('#time'), '0.00 s');
  }
  await p.waitForSelector('#moving');
  assert.equal(await p.inputValue('#painting'), 'firline');
  if (profile !== 'firline') await p.selectOption('#painting', profile);
  await p.waitForFunction(() => parseFloat(document.querySelector('#time').textContent) > .2);
  await p.click('#play');
  await snap('first');
  const original = await still();
  await p.click('#leave');
  await p.waitForSelector('#away');
  console.log(profile, await p.textContent('#hint'), await p.textContent('#status'));
  assert.ok((await still()) === original, 'Changed on leaving');
  await snap('away');
  if (remember) {
    assert.match(await p.innerText('#hint'), /Saved in this browser/);
    const directory = process.env.RELIEF ?? process.env.REFERENCE;
    if (directory) {
      // Independent WebKit recording on the same device. Repeating the visit
      // must leave the reader's own saved departure untouched.
      const match = async (name) => {
        const bytes = readFileSync(path.join(directory, profile, name + '.png'));
        assert.ok(bytes.equals(Buffer.from((await still()).split(',')[1], 'base64')), name);
      };
      const relief = !!process.env.RELIEF;
      await p.goto(root + 'studies/sitting.html?visit=' + profile + (relief ? '&pair=mobile-level' : ''));
      await p.waitForSelector('#views', { timeout: 240000 });
      for (
        const pair of relief
          ? ['mobile-level', 'ground', 'half-level', 'level', 'half', 'mobile-ground', 'mobile']
          : ['mobile']
      ) {
        if (await p.inputValue('#pair') !== pair) await change(pair);
        assert.equal(!!(await p.textContent('#limit')), pair.includes('ground'));
        await match(relief ? 'departure' : 'past900');
        await go(60);
        const [one, two] = pair.split('-');
        await match(relief ? one + '-open60' : 'open60');
        await select('two');
        await match(relief ? (two ? two + '-open60' : one + '-sealed60') : 'sealed60');
        await select('light');
        await match('light60');
      }
      console.log(profile, 'matched the recorded departure and four-second views');
    }
    await p.close();
    p = await tab();
    await p.waitForSelector('#away');
    assert.equal(await p.inputValue('#painting'), profile);
    assert.ok((await still()) === original, 'Changed on reopening');
  } else {
    assert.match(await p.innerText('#hint'), /Keep this tab open/);
  }
  await resume('28800');
  assert.ok((await still()) === original && (await select('two')) === original, 'Changed during absence');
  await go(15);
  const second = await still(), first = await select('one');
  assert.ok(first !== original && first !== second, 'No separation');
  assert.ok((await select('light')) !== first);
  assert.ok((await select('before')) === original);
  assert.ok((await select('two')) === second);
  await p.click('#record summary');
  await snap('return');
  await p.click('#replay');
  assert.ok((await still()) === original);
  await go(15);
  assert.ok((await still()) === second && (await select('one')) === first, 'Replay mismatch');
  await p.click('#again');
  await resume('0');
  await go(5);
  assert.ok((await still()) === (await select('two')), 'Zero wait changed the second hand');
  await p.click('#again');
  await resume('clock');
  await go(1);
  assert.match(await p.textContent('#pass'), /µL/);
  await change('mobile-level');
  assert.ok((await still()) === original);
  await go(1);
  assert.ok((await still()) !== (await select('two')), 'The change of brush had no effect');
  await p.click('#replay');
  assert.equal(await p.inputValue('#pair'), 'mobile-level');
  p.on('dialog', (d) => d.accept());
  await p.click('#erase');
  await p.waitForSelector('#leave');
  if (remember) {
    await p.reload();
    await p.waitForSelector('#leave');
  }
  assert.deepEqual(errors, []);
  console.log(profile, 'passed');
  await context.close();
}

(async () => {
  const angle = process.platform === 'darwin' && !process.env.SOFTWARE
    ? '--use-angle=metal'
    : '--enable-unsafe-swiftshader';
  const browser = await engine.launch(engine === webkit ? {} : { args: [angle] });
  try {
    const ids = process.argv.slice(2);
    if (!ids.length) ids.push(...Object.keys((await import('../site/profiles.js')).profiles));
    for (const [i, id] of ids.entries()) await visit(browser, id, i % 2 ? 375 : 1180, true);
    if (process.env.PRIVATE) await visit(browser, ids[0], 320, false);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
