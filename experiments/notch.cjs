// Visitors returned to the apparent arch under the offshore rock.
// Ask which surface was in front on a fixed set of rays. These depths
// and foam weights are strictly for the observer, after painting.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { webkit } = require('playwright');
const { seat, frames } = require('../tools/minute.cjs');

function picture() {
  const s = redsky.soundings.current;
  const shoulder = s.watch.ray(.75, 2.5 / 6);
  const sites = [];
  for (let y = 178; y <= 196; y += 3) {
    for (let x = 432; x <= 483; x += 3) {
      sites.push(s.watch.ray((x + .5) / 640, (y + .5) / 420));
    }
  }
  const stats = s.advanceSync();
  const light = shoulder.latest();
  shoulder.stop();
  const rays = sites.map((sensor) => {
    const { water, terrainAndDepth, radiance } = sensor.latest();
    sensor.stop();
    if (water && !water.foam || !water && !(terrainAndDepth[3] > .1)) throw Error('Ray outside sea and rock');
    return { rock: !water, foam: water?.foam.fraction ?? 0, light: radiance };
  });
  return { frame: stats.frame, rays, shoulder: { rock: !light.water, light: light.radiance } };
}

async function branch(browser, held) {
  const { page, finish } = await seat(browser, 'the-ledge');
  await page.evaluate((held) => {
    const s = redsky.soundings.open();
    if (held) s.controls({ rates: { sea: 0 } });
    if (s.controls().rates.sea !== (held ? 0 : .35)) throw Error('Check the sea clock');
  }, held);
  let from = 0;
  const rows = [];
  for (const frame of frames) {
    while (frame - from > 1) {
      const n = Math.min(45, frame - from - 1);
      await page.evaluate((n) => redsky.soundings.advanceSync(n / 15), n);
      from += n;
    }
    const row = await page.evaluate(picture);
    assert.equal(row.frame, frame);
    assert.equal(row.rays.length, 126);
    rows.push(row);
    from = frame;
  }
  await finish();
  return rows;
}
function report(rows) {
  return rows.map(({ frame, rays, shoulder }) => {
    // Sum of the optical mixture weight across the grid, including zero
    // weight for rock. It is not a measurement of physical foam area.
    const foam = rays.reduce((s, r) => s + r.foam, 0);
    const rock = rays.filter((r) => r.rock).length;
    const grid = Array.from({ length: 7 }, (_, j) =>
      rays.slice(j * 18, j * 18 + 18)
        .map((r) => r.rock ? '#' : r.foam > .5 ? '~' : '.').join(''));
    return { frame, rock, foam, grid, shoulder };
  });
}
(async () => {
  const browser = await webkit.launch();
  try {
    const [live, held] = await Promise.all([false, true].map((h) => branch(browser, h)));
    if (process.env.MASTER) {
      const { readings } = JSON.parse(readFileSync(process.env.MASTER, 'utf8'));
      assert.deepEqual(readings.map((r) => r.frame), frames);
      for (const [i, { table }] of readings.entries()) {
        const site = table.find((r) => r.i === 7 && r.j === 2);
        assert.deepEqual(live[i].shoulder.light, site.rgb);
      }
    }
    const select = (rows) => process.env.DETAIL ? rows : report(rows);
    console.log(JSON.stringify({ live: select(live), held: select(held) }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
