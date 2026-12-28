// Keep site/ directly servable. Regenerate its static entry points with --write
// after changing profiles. The default build checks them before publishing.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { accessSync, cpSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { getProfile, profiles } from '../site/profiles.js';

const entries = Object.values(profiles);
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const page = (title, css, body, id = '') =>
  `<!doctype html>
<!-- Generated from site/profiles.js by node experiments/pages.mjs --write -->
<html lang="en"${id ? ' data-profile="' + id + '"' : ''}>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#19212e">
<title>Red Sky · ${escape(title)}</title>
<link rel="icon" href="data:,">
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
    throw Error('Stale ' + path + '. Run node experiments/pages.mjs --write');
  }
}
for (const [id, p] of Object.entries(profiles)) {
  if (p.id !== id || !/^[a-z][a-z0-9-]*$/.test(id)) throw Error('Invalid profile id ' + id);
  accessSync('site/' + p.poster);
}
const poster = (p, base, alt) =>
  `<img src="${base}${escape(p.poster)}" alt="${escape(alt)}" style="object-position:${p.focus}% 50%">`;
const links = entries.map((p) =>
  `  <a href="../${p.id}/" aria-label="${escape(p.name)}, ${escape(p.description)}">
    ${poster(p, '../', '')}
    <span>${escape(p.name)}</span>
  </a>`
);
emit(
  'site/profiles/index.html',
  page(
    'Choose a painting',
    './chooser.css',
    '<nav aria-label="Red Sky paintings">\n' + links.join('\n') + '\n</nav>',
  ),
);

// Pages caches modules independently. Each import map gives the entire graph
// the same release key, including dynamic imports and nested shader modules.
const modules = globSync('**/*.js', { cwd: 'site' }).map((file) => file.replaceAll('\\', '/')).sort();
const hash = createHash('sha256');
for (const file of modules) hash.update(file).update(readFileSync('site/' + file));
const revision = hash.digest('hex').slice(0, 16);
const pages = [getProfile(), ...entries].map((p, i) => {
  const id = i ? p.id : '', base = i ? '../' : './';
  const file = id ? id + '/index.html' : 'index.html';
  const start = `<script type="module">import '${base}painting.js'</script>`;
  const body = `<canvas role="img" aria-label="${escape(p.description)}"></canvas>
<noscript><style>canvas { display: none }</style>${
    poster(p, base, p.description + ', still image')
  }</noscript>
${start}`;
  const html = page(p.name, base + 'painting.css', body, id);
  emit('site/' + file, html);
  const imports = {};
  for (const module of modules) imports[base + module] = base + module + '?v=' + revision;
  const map = '<script type="importmap">' + JSON.stringify({ imports }) + '</script>';
  return { file, html: html.replace(start, map + '\n' + start) };
});
for (const name of globSync('*.html', { cwd: 'site/studies' })) {
  const file = 'studies/' + name;
  const src = readFileSync('site/' + file, 'utf8');
  const imports = {};
  for (const module of modules) imports['../' + module] = '../' + module + '?v=' + revision;
  const tag = '<script type="module"';
  const map = '<script type="importmap">' + JSON.stringify({ imports }) + '</script>';
  pages.push({ file, html: src.replace(tag, map + '\n' + tag) });
}
cpSync('site', 'dist', { recursive: true });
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
  'Verified chooser, root and',
  entries.length,
  'profiles with',
  modules.length,
  'modules at',
  revision,
);
