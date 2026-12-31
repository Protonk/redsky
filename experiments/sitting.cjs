// Live or packaged WebKit/Chromium. STILLS is an optional output directory.
const { webkit, chromium } = require('playwright'),
  path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const stills = process.env.STILLS;
async function run() {
  const { getProfile, profiles } = await import('../site/profiles.js');
  const { settingsFrom } = await import('../site/settings.js');
  const params = new URLSearchParams(process.env.PARAM);
  const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const b = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const id of process.env.SEAT ? [getProfile(process.env.SEAT).id] : Object.keys(profiles)) {
      const expected = settingsFrom(profiles[id], params);
      const p = await b.newPage({ viewport: { width: 960, height: 600 } });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (m.type() === 'error') console.error(m.text());
      });
      if (!process.env.LIVE) {
        await p.route('**/*', (r) => {
          const name = new URL(r.request().url()).pathname;
          return r.fulfill({
            path: path.join(__dirname, '../dist', name, name.endsWith('/') ? 'index.html' : ''),
          });
        });
      }
      const url = (process.env.LIVE ? 'https://protonk.github.io/redsky/' : 'https://redsky.test/') + id +
        '/?dev&paused&viewport&' + params;
      await p.goto(url);
      await p.waitForFunction(() => globalThis.redsky, null, { timeout: 10000 });
      assert.deepEqual(await p.evaluate(() => redsky.bookmark().settings), expected);
      const save = async (t) => {
        const data = await p.evaluate(() => {
          const { painter, world, optics } = redsky;
          const f = painter.film;
          const a = f.account();
          const stats = redsky.stats();
          const height = f.height.slice().sort();
          let mean = 0;
          for (let i = 0; i < f.color.length; i += 4) {
            mean += .27 * f.color[i] + .62 * f.color[i + 1] + .11 * f.color[i + 2];
          }
          return {
            seed: world.seed,
            frame: stats.frames,
            sun: stats.sun.angle,
            coupled: world.weather.coupled,
            reach: a.reach,
            meter: painter.meterMode,
            instant: painter.measure(optics.light),
            meanDiffuse: mean / height.length,
            microns: [height[height.length >> 1] * 50, height.at(-1) * 50],
            set: a.setSites,
            wipes: a.wipes,
            retained: a.continued,
            attempts: a.contacts,
            failed: a.failed,
            prehistory: a.prehistory,
            error: Math.max(...a.rows.map((x) => Math.abs(x.error))),
            stats: stats.lastCost,
            exposure: stats.exposure,
          };
        });
        console.log(id, t, data);
        assert.equal(data.frame, Math.round(t * 15));
        assert.ok(data.microns.every(Number.isFinite) && data.exposure > 0);
        assert.ok(data.error < 1e-5 && data.set > 0 && data.retained > 0 && data.prehistory > 600);
        if (stills) {
          fs.mkdirSync(stills, { recursive: true });
          await p.screenshot({ path: path.join(stills, id + '-' + t + '.png') });
          await p.evaluate(() => redsky.raw());
          await p.screenshot({ path: path.join(stills, id + '-raw-' + t + '.png') });
          await p.evaluate(() => redsky.raw(false));
        }
      };
      await save(0);
      const sample = await p.evaluate(() => {
        const app = redsky;
        const r = app.advance(.2);
        const a = app.capture();
        const d = app.deposit(5, 7);
        const tape = app.record(2);
        const test = app.compare(tape);
        const undisturbed = a.png === app.capture().png;
        app.replay(JSON.parse(JSON.stringify(a.mark)));
        const after = app.capture();
        return {
          hand: r.hand,
          match: after.png === a.png,
          ledger: JSON.stringify(after.account) === JSON.stringify(a.account),
          deposit: d.heightMicrons,
          undisturbed,
          limited: test.C.account.rows.every((row) => row.added === 0),
          gl: app.gpu.gl.getError(),
        };
      });
      console.log(sample);
      assert.ok(
        sample.hand === expected.hand && sample.match && sample.ledger && sample.deposit > 0 &&
          sample.undisturbed && sample.limited && sample.gl === 0,
      );
      for (const t of (process.env.TIMES || '1').split(',').map(Number)) {
        let left = Math.round(15 * t) - await p.evaluate(() => redsky.stats().frames);
        assert.ok(left >= 0);
        while (left) {
          const count = Math.min(150, left);
          await p.evaluate((steps) => {
            redsky.advance(steps / 15);
          }, count);
          left -= count;
        }
        await save(t);
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
