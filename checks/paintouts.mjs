// Offline audit of reflectances. Source and usage terms in docs/materials.md.
// For each wavelength, fit relative scattering on the near 1:1 tint.
// Predict the held-out paler tint. Keep the two substrates separate.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const file = process.argv[2];
if (!file) {
  throw Error(
    'Supply the original paintouts_reflectance.csv from OSF pgn28 (download link in docs/materials.md)',
  );
}
const data = readFileSync(file);
assert.equal(
  createHash('sha256').update(data).digest('hex'),
  'bf784d0a36a626024ae4ea1e4b971cea58c396cd8c8f05a564b4238de8f48fb6',
);
const [header, ...lines] = data.toString().trim().split(/\r?\n/);
const lambda = header.split(',').slice(3).map(Number);
const samples = lines.map((line) => {
  const [name, f, ground, ...values] = line.split(',');
  return { name, f: +f, ground, r: values.map(Number) };
});
const ratio = (r) => (1 - r) ** 2 / (2 * r);
const reflect = (q) => 1 / (1 + q + Math.sqrt(q * (q + 2)));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const ground of ['black', 'white']) {
  const base = samples.filter((x) => x.ground === ground);
  const w = base.find((x) => x.name === 'Titanium white');
  for (const full of base.filter((x) => x.f === 1)) {
    const family = base.filter((x) => x.name === full.name);
    const fit = family.find((x) => x.f >= .48 && x.f < .51), test = family.find((x) => x.f === .33);
    if (!fit || !test) continue;
    const errors = [], nullErrors = [];
    let outside = 0;
    for (const [k, nm] of lambda.entries()) {
      if (nm < 420 || nm > 690) continue;
      const a = ratio(full.r[k]), b = ratio(w.r[k]), q = ratio(fit.r[k]);
      const s = (q - b) * (1 - fit.f) / ((a - q) * fit.f);
      if (!(s > 0 && Number.isFinite(s))) {
        outside++;
        continue;
      }
      const predict = (z) => reflect((a * z * test.f + b * (1 - test.f)) / (z * test.f + 1 - test.f));
      errors.push(Math.abs(predict(s) - test.r[k]));
      nullErrors.push(Math.abs(predict(1) - test.r[k]));
    }
    console.log(
      ground,
      full.name,
      JSON.stringify({
        bands: errors.length,
        outside,
        fitMAE: +mean(errors).toFixed(4),
        equalScatteringMAE: +mean(nullErrors).toFixed(4),
      }),
    );
  }
}
