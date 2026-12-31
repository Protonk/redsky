// Node 24 resolves the real ESM graph, including re-exports. Every edge
// in the graph below must respect its own layer, even several imports in.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { particulars } from '../tools/particulars.mjs';
import { notes } from '../tools/painting-notes.mjs';

// Any experiment must have a way in from the questions a reader sees.
// Check both directions so moving a file cannot leave a dead invitation.
const experiments = new URL('../experiments/', import.meta.url);
const index = readFileSync(new URL('README.md', experiments), 'utf8');
const listed = Array.from(index.matchAll(/\]\(((?:studies|soundings|paper)\/[^)]+)\)/g), (m) => m[1]);
const programs = globSync('**/*.{js,cjs,mjs,py}', { cwd: experiments }).map((f) => f.replaceAll('\\', '/'));
assert.deepEqual(new Set(listed), new Set(programs), 'Update experiments/README.md with the experiment');

const root = new URL('../site/', import.meta.url);
const library = {
  entry: ['lib/index'],
  observation: ['lib/observation'],
  light: ['lib/light'],
  base: ['lib/generated', 'math', 'fork', 'gl/screen', 'vendor/motion', 'vendor/reading', 'vendor/coast'],
  policy: ['instrument', 'compare/forms'],
  transport: ['refraction', 'light-field', 'immersion'],
  material: ['survey'],
  models: ['firs', 'shore', 'island', 'ledge'],
  motion: [
    'lib/world',
    'lib/air',
    'lib/water',
    'air-grid',
    'circulation',
    'gusts',
    'weather',
    'marine',
    'inshore',
    'forest',
    'sea',
    'pool',
    'pollen',
    'wash',
    'light',
    'simulation',
  ],
  optics: [
    'gl/surface',
    'gl/light',
    'gl/land',
    'gl/marine',
    'gl/water',
    'gl/canopy',
    'gl/streams',
    'gl/bed',
    'optics',
  ],
  film: [
    'lib/oil',
    'lib/studio',
    'lib/hand',
    'absence',
    'attention',
    'bearing',
    'box',
    'card',
    'motion',
    'tools',
    'following',
    'historical',
    'oil',
    'paint',
    'palette',
    'painter',
    'relief',
    'studio',
    'compare/program',
    'compare/bench',
    'studies/pair',
    'studies/workshop',
    'studies/hours-clock',
  ],
};
const allowed = {
  entry: ['motion', 'light', 'observation', 'film'],
  observation: ['film', 'motion', 'policy'],
  light: ['transport', 'motion'],
  models: ['material'],
  optics: ['motion', 'transport'],
  film: ['policy'],
};
const modules = new Map();
// The old browser URLs and their implementations obey the same constraints.
const implementations = new Map();
for (const file of globSync('lib/*/*.js', { cwd: root })) {
  const name = file.replaceAll('\\', '/').slice(0, -3);
  const leaf = name.split('/').pop();
  implementations.set(leaf === 'forms' ? 'compare/forms' : leaf, name);
}
implementations.set('simulation', 'lib/simulation');
for (const [group, files] of Object.entries(library)) {
  for (const file of files) {
    modules.set(new URL(file + '.js', root).href, group);
    if (implementations.has(file)) modules.set(new URL(implementations.get(file) + '.js', root).href, group);
  }
}
for (const file of globSync('lib/**/*.js', { cwd: root })) {
  assert.ok(modules.has(new URL(file, root).href), 'Classify ' + file);
}
function accepts(parent, child) {
  const group = modules.get(parent);
  const next = modules.get(child);
  if (parent.startsWith(new URL('lib/', root).href)) {
    assert.ok(
      child.startsWith(new URL('lib/', root).href) || child.startsWith(new URL('vendor/', root).href),
      'Unpackaged dependency ' + parent + ' → ' + child,
    );
  }
  assert.ok(
    next === 'base' || group === next || allowed[group]?.includes(next),
    'Forbidden dependency ' + parent + ' → ' + child,
  );
}
const check = registerHooks({
  resolve(specifier, context, next) {
    const resolved = next(specifier, context);
    if (modules.has(context.parentURL)) accepts(context.parentURL, resolved.url);
    return resolved;
  },
});
for (const [path, group] of modules) {
  const source = readFileSync(new URL(path), 'utf8');
  assert.doesNotMatch(source, /\bimport\s*\(|\b(?:document|location|globalThis|window)\s*\./, path);
  if (group !== 'models') {
    assert.doesNotMatch(
      source,
      /\b(?:firline|monkeys-birthday|the-ledge|landscape)\b|\.profile\b/i,
      path,
    );
    assert.doesNotMatch(
      source,
      /^\s*#\s*(?:if|elif|define)\w*\s+(?!CAST\b|POLLEN\b|COUPLED\b|READ_RAY\b|OIL\b)/m,
      path,
    );
  }
  await import(path);
}
check.deregister();
assert.throws(
  () => accepts(new URL('painter.js', root).href, new URL('weather.js', root).href),
  /Forbidden dependency/,
);
assert.throws(
  () => accepts(new URL('gl/light.js', root).href, new URL('profiles.js', root).href),
  /Forbidden dependency/,
);

assert.throws(
  () => accepts(new URL('lib/hand/attention.js', root).href, new URL('lib/air/weather.js', root).href),
  /Forbidden dependency/,
);
assert.throws(
  () => accepts(new URL('lib/air/weather.js', root).href, new URL('math.js', root).href),
  /Unpackaged dependency/,
);

const { profiles, getProfile } = await import('../site/profiles.js');
const { settingsFrom } = await import('../site/settings.js');
const { Wash } = await import('../site/wash.js');
const { World } = await import('../site/world.js');
const { contactGrid, paintOptions, instrument } = await import('../site/instrument.js');
const { makeFilm } = await import('../site/studio.js');
const { shelf, survey } = await import('../site/survey.js');
const views = Object.values(profiles);
assert.deepEqual(views.map((x) => x.id), ['firline', 'monkeys-birthday', 'the-ledge']);
assert.deepEqual(views.map((x) => x.name), ['firline', "monkey's birthday", 'the ledge below']);
assert.deepEqual(views.map((x) => x.landscape), ['coast', 'island', 'bluff']);
const base = views[0];
// The browser check covers the 8:5 frame. Count the workers it actually hires.
const common = readFileSync(new URL('../docs/common.md', import.meta.url), 'utf8');
const s = settingsFrom(base);
const grid = contactGrid(640, 400, s.pitch);
const studio = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
const brushes = studio.surface.heads.length.toLocaleString('en-US');
const published = `| Gallery | ${instrument.version} | 8∶5 at any resolution | ${
  grid.join(' × ')
} | ${brushes} |`;
assert.ok(common.includes(published), 'Check the public canvas in docs/common.md\n' + published);
assert.equal(studio.brush.box.wells.length, 171);
function contract(p, settings) {
  assert.deepEqual(paintOptions(settings), paintOptions(settingsFrom()));
  assert.equal(settings.hand, instrument.hand);
  assert.equal(settings.fetch, p.fetch);
  assert.equal(settings.weatherModel, instrument.weatherModel);
  assert.equal(settings.opacity, instrument.opacity);
  assert.equal(settings.haze, 1);
  assert.deepEqual(settings.rates, settingsFrom().rates);
}
for (const [i, p] of views.entries()) {
  particulars(p, notes[p.id]);
  assert.equal(getProfile(notes[p.id].title), p);
  const settings = settingsFrom(p);
  contract(p, settings);
  const other = views[(i + 1) % views.length];
  const alias = { ...p, id: other.id, name: 'Study', poster: other.poster, description: 'Study' };
  const changed = settingsFrom(alias);
  assert.deepEqual(changed, { ...settings, profile: other.id });
  const a = new World(settings);
  const b = new World(changed, alias);
  assert.equal(a.sea.fetch, p.fetch);
  assert.equal(a.fog?.concentration ?? 0, p.liquid);
  assert.equal(a.weather.forcing.temperature, p.temperature);
  assert.equal(a.seaLevel, p.seaLevel);
  assert.equal(Boolean(a.wash), Boolean(a.pool));
  assert.ok(!('profile' in a) && !('shore' in a));
  assert.deepEqual(a.sun, b.sun);
  assert.deepEqual(a.weather.volume(), b.weather.volume());
  assert.deepEqual(a.sea.modes, b.sea.modes);
  assert.deepEqual(a.forest.geometry, b.forest.geometry);
  assert.equal(a.forest.groundVertices, b.forest.groundVertices);
  assert.equal(a.forest.groundVertices % 3, 0);
  for (let i = 0; i < a.forest.groundVertices; i++) {
    assert.equal(a.forest.geometry[i * 6 + 4], 0, 'An articulated triangle entered the ground map');
  }
  assert.deepEqual(a.pool?.depth, b.pool?.depth);
  assert.deepEqual(a.terrain, b.terrain);
  assert.deepEqual(Object.keys(a.terrain).sort(), [
    'depthChart',
    'finishes',
    'matter',
    'relief',
    'widthChart',
  ]);
  assert.ok(a.terrain.relief.every(Number.isFinite));
  assert.ok(a.terrain.finishes.every((x) => x >= 0 && x <= 1));
  assert.ok(a.forest.geometry.every(Number.isFinite));
}
// Hold the analytic bed fixed, including its methods. The surveyed
// interval alone determines whether the near wash has support.
const flat = { height: () => -.7, range: [0, 25] };
assert.ok(Wash.on(flat, 0));
assert.equal(Wash.on({ ...flat, range: [90, 2880] }, 0), undefined);
assert.equal(Wash.on({ ...flat, range: [0, 12] }, 0), undefined);
// A plane has the same physical slope across the knee and across a synthetic grid
// with linear widening and no knee. Include the top and bottom rows and the outward flaring sides.
for (const chart of [shelf, [1, .1, 0, .0002, 4, .5, 0]]) {
  const patch = [.25, .25, .25, 0];
  const { relief, matter } = survey(chart, (x, z) => [.14 * x - .17 * z, patch], () => patch);
  for (let j = 0; j <= 512; j++) {
    for (const i of [0, 31, 256, 481, 512]) {
      const k = (513 * j + i) * 4;
      assert.ok(Math.abs(relief[k + 1] + .14) < .0001 && Math.abs(relief[k + 2] - .17) < .0001);
      assert.equal(matter[k], 64);
    }
  }
}
// Disposable mistakes. These must fail for the intended reason.
const note = notes[base.id];
for (const bad of [{ gain: 1.2 }, { view: { ...base.view, opacity: 8 } }, { light: () => 0 }]) {
  assert.throws(() => particulars({ ...base, ...bad }, note), /Undeclared/);
}
assert.throws(() => particulars(base, { ...note, why: { ...note.why, air: '  ' } }), /Missing reason/);
for (const bad of [{ fetch: base.fetch * .7 }, { hand: 'historical' }, { gain: 1.03 }]) {
  assert.throws(() => contract(base, { ...settingsFrom(base), ...bad }), assert.AssertionError);
}
console.log(
  'Module boundaries, published choices, exchanged identities, chart slopes and negative controls passed.',
);
