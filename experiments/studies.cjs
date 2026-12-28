// Playwright on the packaged studies. Run node experiments/pages.mjs first.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
async function run() {
  const type = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const browser = await type.launch(type === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 376, height: 830 } });
    const errors = [], versions = new Set();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.origin !== 'https://redsky.test') return route.abort();
      if (u.pathname.endsWith('.js')) versions.add(u.searchParams.get('v'));
      return route.fulfill({ path: path.join(__dirname, '../dist', u.pathname) });
    });
    const open = async (name) => {
      await page.goto('https://redsky.test/studies/' + name + '.html?dev');
      assert.deepEqual(errors, []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 376);
    };
    await open('index');
    await page.selectOption('#stage', '3');
    await page.locator('#wait').fill('480');
    assert.match(await page.innerText('#result'), /0\.000/);
    await page.locator('#white').fill('20');
    assert.match(await page.innerText('#chips'), /74/);
    await open('column');
    const release = async (ticks, contrast = '.12') =>
      page.evaluate(([t, c]) => {
        document.querySelector('#ticks').value = t;
        document.querySelector('#contrast').value = c;
        return study.update();
      }, [ticks, contrast]);
    const same = await release(0), still = await release(12, '0'), step = await release(1);
    assert.equal(same.changed + same.marks + still.changed + still.marks, 0);
    assert.ok(step.changed > 0 && Math.abs(step.delta - step.prediction) < 1e-15);
    let witness = step;
    for (const tick of [3, 6, 12, 24, 30]) {
      if (witness.marks) break;
      witness = await release(tick);
    }
    assert.ok(witness.marks > 0, 'No consequence for any sampled deposit');
    if (witness.marks) {
      await page.click('#isolate');
      assert.match(await page.innerText('#pixel'), /Replacing pixel/);
      console.log(await page.innerText('#pixel'));
    }
    console.log('Column', step);

    assert.deepEqual(errors, []);
    assert.ok(versions.size === 1 && !versions.has(null));
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
