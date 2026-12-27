// GitHub Pages caches modules independently of the page that imports them.
// Give every import, including dynamic and nested imports, the same release key.
import { createHash } from 'node:crypto';
import { cpSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative } from 'node:path/posix';
import { profiles } from '../site/profiles.js';

const modules = globSync('**/*.js', { cwd: 'site' }).sort();
const hash = createHash('sha256');
for (const file of modules) hash.update(file).update(readFileSync('site/' + file));
const revision = hash.digest('hex').slice(0, 16);

cpSync('site', 'dist', { recursive: true });
const pages = ['index.html', 'profiles/index.html', ...Object.keys(profiles).map((id) => id + '/index.html')];
for (const page of pages) {
  const html = readFileSync('site/' + page, 'utf8');
  const imports = {};
  for (const file of modules) {
    const path = relative(dirname(page), file);
    const url = path.startsWith('.') ? path : './' + path;
    imports[url] = url + '?v=' + revision;
  }
  const tag = '<script type="module">';
  if (!html.includes(tag)) throw Error('Missing module entry in ' + page);
  const map = '<script type="importmap">' + JSON.stringify({ imports }) + '</script>';
  writeFileSync('dist/' + page, html.replace(tag, map + '\n' + tag));
}
console.log('Prepared', pages.length, 'pages with', modules.length, 'modules at', revision);
