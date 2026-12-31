// Exercise the published reader including its network order. The first
// prediction must not fetch the missing film, even transiently.
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { mkdirSync, readFileSync } = require('node:fs');
const engine = process.env.ENGINE || 'webkit', live = !!process.env.LIVE;
const root = live ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/redsky/';
const dist = join(__dirname, '../dist');
async function run() {
  const browser = await require('playwright')[engine].launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 960 } });
    page.setDefaultTimeout(60000);
    const errors = [], requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.on('request', (r) => {
      if (r.url().endsWith('.bin')) requests.push(r.url().split('/').at(-1));
    });
    if (!live) {
      await page.route('**/*', (r) => {
        const url = r.request().url();
        if (!url.startsWith(root)) return r.abort();
        const name = new URL(url).pathname.slice('/redsky/'.length);
        return r.fulfill({ path: join(dist, name, name.endsWith('/') ? 'index.html' : '') });
      });
    }
    const snapshot = async (name) => {
      const dir = process.env.STILLS;
      if (!dir) return;
      mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: join(dir, name + '.png'), fullPage: true });
    };
    const read = (id) => page.locator(id).textContent();
    const ready = async () => {
      await page.waitForSelector('#seat:enabled');
      assert.deepEqual(errors, []);
      assert.equal(await read('#status'), '');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const choose = async (id, v) => {
      await page.selectOption('#' + id, String(v));
      await ready();
    };
    const click = async (id) => {
      await page.click('#' + id);
      await ready();
    };
    const expected = (id, f) =>
      JSON.parse(readFileSync(join(dist, 'studies/records/eighth', id, 'readings.json'))).history.find(
        (row) => row.frame === f,
      );
    const match = async (vector, scale = 1) => {
      const values = await page.locator('#rows td:nth-child(2)').allTextContents();
      assert.deepEqual(values, [1, 2, 0].map((i) => (vector[i].rms / scale).toFixed(3)));
    };
    await page.goto(root + 'studies/');
    await page.click('#eighth figure a');
    await ready();
    assert.equal(requests.filter((x) => x.endsWith('-1.bin') && !x.startsWith('join-')).length, 7);
    assert.equal(await page.locator('#cards canvas').count(), 8);
    assert.match(await read('#formula'), /Predicted AAA = BAA \+ ABA \+ AAB \+ BBB − BBA − BAB − ABB/);
    await snapshot('deal');
    await click('predict');
    assert.ok(!requests.includes('AAAA-1.bin'));
    assert.equal(await page.locator('#gain').isVisible(), false);
    assert.equal(await page.locator('#history').isVisible(), false);
    await snapshot('prediction');
    await click('uncover');
    assert.ok(requests.includes('AAAA-1.bin'));
    const first = expected('the-ledge', 1);
    await match(first.A);
    await click('largest');
    assert.match(await read('#site'), /\(290, 114\)/);
    assert.equal(await read('#plates figure:last-child output'), '-51  ·  -65  ·  -88');
    await snapshot('opened');
    await click('next');
    await match(first.A, 4);
    assert.equal(requests.length, 10);
    await click('next');
    await match(first.change, 8);
    assert.equal(requests.length, 18);
    await choose('gain', 16);
    await click('history summary');
    await page.waitForSelector('#dates tr[aria-current]');
    assert.equal(await page.locator('#dates tr').count(), 10);
    assert.equal(await read('#dates tr[aria-current] td:last-child'), (first.change[1].rms / 8).toFixed(3));
    await choose('region', 2);
    assert.equal(await read('#dates tr[aria-current] td:last-child'), (first.change[2].rms / 8).toFixed(3));
    await snapshot('four');
    await choose('which', 0);
    await match(first.individual[0]);
    await choose('which', '');
    await page.click('#modes button[value="0"]');
    await choose('look', 'B');
    await match(first.B);
    await page.locator('#plates canvas').first().click({ position: { x: 15, y: 15 } });
    assert.equal(await page.inputValue('#window'), 'custom');
    const site = await read('#site');
    await page.keyboard.press('ArrowRight');
    assert.notEqual(await read('#site'), site);
    await choose('window', 2);
    await page.setViewportSize({ width: 390, height: 844 });
    await choose('omit', 2);
    await click('predict');
    await click('uncover');
    await match(first.A);
    await snapshot('phone');
    await choose('date', 0);
    await click('predict');
    await click('uncover');
    await click('next');
    await click('next');
    assert.match(await read('#finding'), /packets match picture/);
    await choose('omit', 0);
    await choose('date', 15);
    await click('predict');
    assert.match(await read('#legend'), /^8 sites outside/);
    const pink = await page.locator('#plates canvas').evaluate((c) =>
      Array.from(c.getContext('2d').getImageData(317, 138, 1, 1).data)
    );
    assert.deepEqual(pink, [255, 0, 210, 255]);
    assert.ok(!requests.includes('AAAA-15.bin'));
    await click('uncover');
    await match(expected('the-ledge', 15).A);
    await choose('date', 9000);
    await click('predict');
    await click('uncover');
    await match(expected('the-ledge', 9000).A);
    await click('next');
    await click('next');
    await match(expected('the-ledge', 9000).change, 8);
    await click('history summary');
    await page.waitForSelector('#dates tr[aria-current]');
    await choose('region', 4);
    await snapshot('late');
    await choose('date', 1);
    for (const id of ['firline', 'monkeys-birthday']) {
      await choose('seat', id);
      await click('predict');
      await click('uncover');
      await match(expected(id, 1).A);
    }
    console.log(
      engine,
      live ? 'Pages' : 'local',
      'Held film, three seats, both packet deals, cursor and narrow view passed.',
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
