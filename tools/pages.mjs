// Keep site/ directly servable. Regenerate its static entry points with --write
// after changing profiles. The default build checks them before publishing.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { accessSync, cpSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { scatteringRatio, soaked } from '../site/lib/light.js';
import { profiles } from '../site/profiles.js';
import { particulars } from './particulars.mjs';
import { notes } from './painting-notes.mjs';

const entries = Object.values(profiles);
assert.deepEqual(Object.keys(notes).sort(), Object.keys(profiles).sort(), 'Every painting needs notes');
const icons = (base) => [
  `<link rel="icon" href="${base}favicon.png" type="image/png" sizes="32x32">`,
  `<link rel="icon" href="${base}favicon.svg" type="image/svg+xml" sizes="any">`,
  `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png" sizes="180x180">`,
  `<link rel="mask-icon" href="${base}pinned-tab.svg" color="#c93324">`,
];
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const page = (title, css, body, { id, article } = {}) =>
  `<!doctype html>
<!-- Generated from site/profiles.js${
    article ? ' and tools/painting-notes.mjs' : ''
  } by node tools/pages.mjs --write -->
<html lang="en"${article ? ' data-entrance' : ''}${id ? ' data-profile="' + id + '"' : ''}>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${id ? '#19212e' : '#ffffff'}">
<title>Red Sky · ${escape(title)}</title>
${icons(css.slice(0, css.lastIndexOf('/') + 1)).join('\n')}
<link rel="stylesheet" href="${css}">
<body>
${body}
</body>
</html>
`;
function emit(path, html) {
  if (process.argv.includes('--write')) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, html);
  } else if (readFileSync(path, 'utf8') !== html) {
    throw Error('Stale ' + path + '. Run node tools/pages.mjs --write');
  }
}
for (const [id, p] of Object.entries(profiles)) {
  if (p.id !== id || !/^[a-z][a-z0-9-]*$/.test(id)) throw Error('Invalid profile id ' + id);
  accessSync('site/' + p.poster);
}
const poster = (p, base, alt) => `<img src="${base}${escape(p.poster)}" alt="${escape(alt)}">`;
const links = entries.map((p) =>
  `    <a id="${p.id}" href="./${p.id}/">
      <span class="plate" data-painting="${p.id}">${poster(p, '../', p.description)}</span>
      ${escape(notes[p.id].title)}
    </a>`
);
const collection = page(
  'Paintings',
  '../page.css',
  `<main>
  <header><a href="../#paintings">Red Sky</a><h1>Paintings</h1></header>
  <nav class="collection" aria-label="Paintings">
${links.join('\n')}
  </nav>
</main>
<script type="module">import '../plates.js'</script>`,
);
emit('site/paintings/index.html', collection);

for (const p of entries) {
  const { title, source, model } = notes[p.id];
  const choices = particulars(p, notes[p.id]);
  const article = `<main>
  <header><a href="../#${p.id}">Paintings</a><h1>${escape(title)}</h1></header>
  <figure class="front">
    <div class="plate" data-painting="${p.id}">${poster(p, '../../', p.description)}</div>
    <figcaption>
      <span>${escape(p.description)}.</span>
      <a href="../../${p.id}/">Full view</a>
    </figcaption>
  </figure>
  <article class="painting-note">
    <section id="source">
      <h2>Source</h2>
      <p>${source}</p>
    </section>
    <section id="model">
      <h2>The model</h2>
${model.map((line) => '      <p>' + escape(line) + '</p>').join('\n')}
    </section>
    <section id="particulars">
      <h2>What differs here</h2>
${choices.map(({ why }) => '      <p>' + escape(why) + '</p>').join('\n')}
      <details>
        <summary>Initial conditions and framing</summary>
        <dl>
${
    choices.map(({ title, values }) =>
      '          <dt>' + escape(title) + '</dt><dd>' + escape(values) + '</dd>'
    ).join('\n')
  }
        </dl>
      </details>
      <p>All <a href="../">three paintings</a> share the calculations for moving air and water, light, the brush and the oil film.</p>
    </section>
  </article>
</main>
<script type="module">import '../../plates.js'</script>`;
  emit('site/paintings/' + p.id + '/index.html', page(title, '../../page.css', article, { article: true }));

  const body = `<a class="return" href="../paintings/${p.id}/" aria-label="Back to ${escape(title)}">
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M19 11H3m7-7-7 7 7 7"/>
  </svg>
  <span>${escape(title)}</span>
</a>
<main class="view">${poster(p, '../', p.description)}</main>
<script type="module">import '../painting.js'</script>`;
  emit('site/' + p.id + '/index.html', page(title, '../painting.css', body, { id: p.id }));
}

const front = readFileSync('site/index.html', 'utf8');
const reuse = front.match(/<section id="reuse">.*?<\/section>/s)?.[0];
const dry = 0.4;
const wet = soaked(dry, scatteringRatio(1));
assert.equal(
  reuse?.match(/<pre><code>(.*?)<\/code><\/pre>/s)?.[1],
  `const { soaked, scatteringRatio } =
  await import('./lib/light.js');

soaked(${dry}, scatteringRatio(1))`,
  'Check the front page example against the light library',
);
assert.ok(
  reuse.includes(`${100 * dry}%`) && reuse.includes(`${Math.round(100 * wet)}%`),
  'Check the dry and wet reflectances on the front page',
);
assert.ok(
  !readFileSync('site/studies/index.html', 'utf8').includes('<script'),
  'The catalogue should be static',
);

// Internal links work on a plain static server and at the Pages prefix.
// A removed page must not keep passing because it survives in an old dist/.
const stills = ['flor/index.html', 'paintings/flor/index.html'];
for (const file of stills) {
  const html = readFileSync('site/' + file, 'utf8');
  assert.doesNotMatch(html, /<script|<canvas|data-painting|data-profile|stylesheet/i);
  assert.match(html, /<img src="(?:\.\.\/)+flor\.jpg"/);
  assert.match(html, /retired/i);
}

function checkLinks(file, source) {
  const base = new URL(file, 'https://redsky.test/redsky/');
  for (const [, reference] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(reference, base);
    if (url.origin !== base.origin && !url.href.startsWith('https://protonk.github.io/redsky/')) continue;
    assert.ok(url.pathname.startsWith('/redsky/'), file + ' escapes the repository prefix');
    const target = decodeURIComponent(url.pathname.slice('/redsky/'.length));
    const name = target + (target.endsWith('/') || !target ? 'index.html' : '');
    assert.ok(
      !stills.includes(name) && !stills.includes(name + '/index.html') &&
        (name !== 'flor.jpg' || stills.includes(file)),
      file + ' links to ' + name,
    );
    const dest = 'site/' + name;
    accessSync(dest);
    if (url.hash && name.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      assert.ok(
        readFileSync(dest, 'utf8').includes('id="' + id + '"'),
        file + ' has a missing target ' + reference,
      );
    }
  }
}

// Keep the CSS frame and its drawing buffer on the same release, even
// when Pages caches stylesheets and modules independently.
const modules = globSync('**/*.js', { cwd: 'site' }).map((file) => file.replaceAll('\\', '/')).sort();
const hash = createHash('sha256');
for (const file of [...modules, 'page.css', 'painting.css']) {
  hash.update(file).update(readFileSync('site/' + file));
}
const revision = hash.digest('hex').slice(0, 16);
const pages = [];
for (const file of globSync('**/*.html', { cwd: 'site' })) {
  const src = readFileSync('site/' + file, 'utf8');
  checkLinks(file, src);
  const base = file.includes('/') ? '../'.repeat(file.split('/').length - 1) : './';
  for (const link of icons(base)) assert.ok(src.includes(link), 'Missing site icon in ' + file);
  const tag = '<script type="module">';
  if (!src.includes(tag)) continue;
  const imports = {};
  for (const module of modules) imports[base + module] = base + module + '?v=' + revision;
  const map = '<script type="importmap">' + JSON.stringify({ imports }) + '</script>';
  const styled = src.replace(/(href="[^"]*\/(?:page|painting)\.css)"/g, `$1?v=${revision}"`);
  pages.push({ file, html: styled.replace(tag, map + '\n' + tag) });
}
// A second build must also drop modules removed since the first.
rmSync('dist', { recursive: true, force: true });
cpSync('site', 'dist', { recursive: true });
// Module workers have no document import map. Give their relative imports
// the same release identity as the page, including nested dependencies.
for (const file of modules) cpSync('site/' + file, 'dist/v/' + revision + '/' + file);
for (const { file, html } of pages) {
  writeFileSync('dist/' + file, html);
  // Check the emitted map as served under a repository prefix, including nested pages.
  const built = readFileSync('dist/' + file, 'utf8');
  const map = built.match(/<script type="importmap">(.*?)<\/script>/);
  assert.ok(map && map.index < built.indexOf('<script type="module">'));
  const base = new URL(file, 'https://redsky.test/redsky/');
  const resolved = new Map(
    Object.entries(JSON.parse(map[1]).imports).map((
      [key, value],
    ) => [new URL(key, base).pathname, new URL(value, base).href]),
  );
  for (const name of modules) {
    const url = '/redsky/' + name;
    assert.equal(resolved.get(url), base.origin + url + '?v=' + revision);
  }
}
console.log(
  'Verified article, collection, catalogue and',
  entries.length,
  'profiles with',
  modules.length,
  'modules at',
  revision,
);
