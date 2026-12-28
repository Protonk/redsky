// Playwright on the packaged studies. Run node experiments/pages.mjs first.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const edition = '19e4767c4a89c1bae9f2b96f1c5ca48f0f82be36';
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
      // The old plates have their own optical history. Load the exact
      // archived modules from local Git only for the pixel provenance check.
      if (u.pathname.startsWith('/edition/')) {
        const file = u.pathname.slice('/edition/'.length);
        assert.match(file, /^[a-z0-9/-]+\.js$/);
        const body = execFileSync('git', ['show', edition + ':site/' + file], { cwd: __dirname });
        return route.fulfill({ contentType: 'text/javascript', body });
      }
      if (u.pathname.endsWith('.js')) versions.add(u.searchParams.get('v'));
      return route.fulfill({ path: path.join(__dirname, '../dist', u.pathname) });
    });
    const open = async (name) => {
      await page.goto('https://redsky.test/studies/' + name + '.html?dev');
      assert.deepEqual(errors, []);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 376);
    };
    // The catalogue uses actual observations, independently of the running studies.
    const plates = process.argv.includes('--plates');
    const savePlate = (file, png) => {
      fs.writeFileSync(
        path.join(__dirname, '../site/studies/plates', file + '.png'),
        Buffer.from(png.split(',')[1], 'base64'),
      );
    };
    const plate = async (id, file) => {
      if (plates) savePlate(file, await page.locator('#' + id).evaluate((c) => c.toDataURL()));
    };
    await open('swatch');
    await page.selectOption('#stage', '3');
    await plate('paint', 'glaze');
    await page.locator('#wait').fill('480');
    assert.match(await page.innerText('#result'), /0\.000/);
    await page.locator('#white').fill('20');
    assert.match(await page.innerText('#chips'), /74/);
    await open('clearing');
    const record = (n) =>
      page.waitForFunction(
        (n) => document.querySelector('#status').textContent.includes('at ' + n + ' of'),
        n,
      );
    await record(205);
    if (plates) {
      const picture = await page.evaluate(async () => {
        const { clearing, windowRect } = await import('/edition/studies/clearing-lab.js');
        const canvas = document.createElement('canvas');
        const lab = clearing(canvas, 'both', [['visit', 'ordinary']]);
        const reference = document.querySelector('#coat');
        await reference.decode();
        lab.advance(120 * 15);
        lab.show();
        const [x, y, w, h] = windowRect;
        const test = document.createElement('canvas');
        test.width = w;
        test.height = h;
        const g = test.getContext('2d');
        g.drawImage(reference, 0, 0);
        const expected = g.getImageData(0, 0, w, h).data;
        g.drawImage(canvas, x, y, w, h, 0, 0, w, h);
        const actual = g.getImageData(0, 0, w, h).data;
        const different = actual.reduce((s, c, i) => s + Number(c !== expected[i]), 0);
        const png = canvas.toDataURL();
        lab.dispose();
        return { png, different, windowRect };
      });
      console.log('Clearing', picture.windowRect, picture.different);
      assert.equal(picture.different, 0, 'The full view must reproduce the archived detail');
      savePlate('island', picture.png);
    }
    await page.selectOption('#speed', 'fast');
    await record(5);
    await page.selectOption('#rule', 'transfer');
    await record(386);
    await page.selectOption('#condition', 'sky');
    await record(0);
    assert.equal(await page.locator('#materials tr').count(), 9);
    assert.ok(await page.isDisabled('#speed') && await page.isVisible('#locked'));
    assert.equal(await page.inputValue('#speed'), 'ordinary');
    await page.selectOption('#condition', 'both');
    await record(386);
    assert.equal(await page.inputValue('#speed'), 'fast');
    assert.ok(await page.isHidden('#locked') && await page.isHidden('#raw'));
    await page.fill('#end', '1');
    await page.click('#rerun');
    await page.waitForFunction(() => document.querySelector('#progress').textContent.includes('1.0 / 1 s'));
    assert.ok(await page.isVisible('#raw'));
    assert.ok(
      await page.locator('#live').evaluate((c) => c.getBoundingClientRect().bottom <= innerHeight + 1),
    );
    await page.click('#live');
    assert.match(await page.innerText('#site'), /μm/);
    await page.click('#raw');
    assert.equal(await page.getAttribute('#raw', 'aria-pressed'), 'true');
    await open('column');
    assert.match(await page.locator('#readings').innerText(), /Surface over last step/);
    const release = (ticks, contrast = '.12') =>
      page.evaluate(([t, c]) => {
        document.querySelector('#ticks').value = t;
        document.querySelector('#contrast').value = c;
        return study.update();
      }, [ticks, contrast]);
    const same = await release(0);
    await plate('chart', 'column');
    const still = await release(12, '0'), step = await release(1);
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
      assert.match(await page.innerText('#pixel'), /Replacing one light pixel/);
      const marks = page.locator('.sight:not([hidden])');
      const outside = (await page.innerText('#pixel')).includes('outside');
      assert.equal(await marks.count(), outside ? 0 : 2);
      if (!outside) {
        const positions = await marks.evaluateAll((ms) =>
          ms.map((m) => [parseFloat(m.style.left), parseFloat(m.style.top)])
        );
        assert.deepEqual(positions[0], positions[1]);
        assert.ok(positions[0].every((x) => x > 0 && x < 100));
      }
      assert.match(await page.textContent('#replacement'), /Pixel \(\d+, \d+\)/);
      console.log(await page.innerText('#pixel'));
      await page.selectOption('#view', 'paint');
      assert.equal(await marks.count(), 0);
      assert.equal(await page.innerText('#pixel'), '');
      await page.click('#isolate');
      assert.equal(await marks.count(), 0);
      await page.selectOption('#view', 'light');
      assert.equal(await page.textContent('#replacement'), '');
    }
    console.log('Column', step);
    await open('light');
    await plate('before', 'rest');
    await plate('after', 'raised');
    if (plates) {
      const picture = await page.evaluate(() => {
        document.querySelector('#level').value = 0;
        const { rig } = study;
        const { windowRect } = study.measure();
        return { png: rig.canvas.toDataURL(), windowRect };
      });
      console.log('Pool', picture.windowRect);
      savePlate('pool', picture.png);
    }
    for (const id of ['firline', 'monkeys-birthday']) {
      const result = await page.evaluate((id) => {
        document.querySelector('#profile').value = id;
        document.querySelector('#level').value = 10;
        document.querySelector('#power').value = 100;
        const { readings, dark, litres, error } = study.changeSeat();
        const { world, optics, gpu } = study.rig;
        const high = readings[1];
        const test = (level, power) => {
          document.querySelector('#level').value = level;
          document.querySelector('#power').value = power;
          return study.measure().readings[1];
        };
        const half = test(10, 50), zero = test(10, 0), tall = test(20, 100);
        const minHeight = tall.water.surfacePoint[1];
        const bandError = readings.map(({ water: w, radiance }) =>
          Math.max(
            ...radiance.map((x, i) =>
              Math.abs(x - w.reflection[i] * w.weight - w.transmittedOrScattered[i] * (1 - w.weight)) /
              Math.max(1e-7, x)
            ),
          )
        );
        const response = Math.max(
          ...half.radiance.map((x, i) =>
            Math.abs(x * 2 - high.radiance[i]) / Math.max(1e-7, high.radiance[i])
          ),
        );
        const transmission = {};
        if (optics.env.solarPath) {
          for (const elevation of [-15, -12, -3, -.5, 0, .5, 12, 35]) {
            world.elevation = elevation;
            const data = gpu.read(optics.render(world));
            if (!data.every((x) => Number.isFinite(x) && x >= 0)) throw Error('Bad frame at ' + elevation);
            transmission[elevation] = gpu.read(optics.env.solarPath)[3];
          }
        }
        return {
          dark,
          litres,
          error,
          minHeight,
          zero: zero.radiance,
          bandError,
          response,
          transmission,
          readings: readings.map(({ radiance, water: { surfacePoint, pathLength, bedHit } }) => ({
            radiance,
            surfacePoint,
            pathLength,
            bedHit,
          })),
          glError: gpu.gl.getError(),
        };
      }, id);
      console.log(id, result);
      const [low, high] = result.readings;
      assert.equal(result.glError, 0);
      assert.equal(result.dark, 0);
      assert.ok(Math.abs(result.litres - (id === 'firline' ? 62.208 : 36.032)) < 1e-8);
      assert.deepEqual(result.zero, [0, 0, 0]);
      assert.ok(result.response < .005 && result.bandError.every((x) => x < .003));
      assert.ok(Math.abs(result.error) < 1e-12);
      assert.ok(Math.abs(result.minHeight - .02) < .0001);
      assert.ok(Math.abs(high.surfacePoint[1] - .01) < .00005);
      assert.ok(high.surfacePoint[2] < low.surfacePoint[2]);
      assert.notDeepEqual(high.bedHit, low.bedHit);
      assert.notEqual(high.pathLength, low.pathLength);
      assert.notDeepEqual(high.radiance, low.radiance);
      for (const [angle, x] of Object.entries(result.transmission)) {
        assert.ok(angle < 0 ? x === 0 : x >= 0 && x <= 1);
      }
    }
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
