// Live or packaged WebKit/Chromium. STILLS is an optional output directory.
const { webkit, chromium } = require('playwright'),
  path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const stills = process.env.STILLS;
async function run() {
  const engine = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const b = await engine.launch(engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const id of ['firline', 'monkeys-birthday']) {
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
        '/?dev&paused&studio&' + (process.env.PARAM || '');
      await p.goto(url);
      await p.waitForFunction(() => globalThis.redsky, null, { timeout: 10000 });
      const save = async (t) => {
        const data = await p.evaluate(() => {
          const a = redsky.painter.film.account();
          return {
            set: a.setSites,
            wipes: a.wipes,
            retained: a.continued,
            attempts: a.contacts,
            failed: a.failed,
            prehistory: a.prehistory,
            error: Math.max(...a.rows.map((x) => Math.abs(x.error))),
            stats: redsky.stats().lastCost,
            exposure: redsky.stats().exposure,
          };
        });
        console.log(id, t, data);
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
        app.replay(a.mark);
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
        sample.hand === 'looking' && sample.match && sample.ledger && sample.deposit > 0 &&
          sample.undisturbed && sample.limited && sample.gl === 0,
      );
      for (const t of (process.env.TIMES || '1').split(',').map(Number)) {
        await p.evaluate((t) => redsky.advance(t - redsky.stats().frames / 15), t);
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
