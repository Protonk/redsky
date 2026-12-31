import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const temporary = mkdtempSync(join(tmpdir(), 'redsky-package-'));
const expectedExports = {
  '.': 'createWorld',
  './water': 'Sea',
  './air': 'Weather',
  './light': 'sun',
  './oil': 'Oil',
  './observation': 'exposureAt',
  './hand': 'Attention',
  './studio': 'Studio',
  './generated': 'motion',
  './generated/motion': 'clock',
  './generated/reading': 'amplitudes',
  './generated/coast': 'center',
};
const requiredNotices = ['LICENSE', 'site/vendor/LICENSE'];

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed\n${result.stderr || result.stdout}`);
  }
  return result.stdout;
}

try {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const packed = JSON.parse(run('npm', [
    'pack',
    '--offline',
    '--ignore-scripts',
    '--json',
    '--pack-destination',
    temporary,
  ], root))[0];
  const allowed = (file) =>
    file === 'package.json' ||
    file === 'LICENSE' ||
    /^README(?:\..*)?$/.test(file) ||
    file.startsWith(`site${sep}lib${sep}`) ||
    file.startsWith(`site${sep}vendor${sep}`);
  for (const required of requiredNotices) {
    if (!packed.files.some((f) => f.path === required)) throw Error('Missing notice ' + required);
  }
  for (const required of ['README.md', 'site/lib/README.md']) {
    if (!packed.files.some((f) => f.path === required)) {
      throw Error('Missing package documentation ' + required);
    }
  }
  const unexpected = packed.files.map(({ path }) => path).filter((file) => !allowed(file));
  if (unexpected.length) throw new Error(`Unexpected package files: ${unexpected.join(', ')}`);

  const archive = join(temporary, packed.filename);
  run('npm', [
    'install',
    '--offline',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--no-save',
    archive,
  ], temporary);

  const publicEntries = Object.keys(manifest.exports ?? {});
  const requiredExports = Object.keys(expectedExports);
  const missingExports = requiredExports.filter((entry) => !publicEntries.includes(entry));
  const extraExports = publicEntries.filter((entry) => !requiredExports.includes(entry));
  if (missingExports.length || extraExports.length) {
    throw new Error(
      `Public export set changed; missing: ${missingExports.join(', ') || 'none'}; unexpected: ${
        extraExports.join(', ') || 'none'
      }`,
    );
  }
  for (const entry of requiredExports) {
    const target = manifest.exports[entry];
    const packedTarget = target?.replace(/^\.\//, '').replaceAll('/', sep);
    if (!packedTarget || !packed.files.some((f) => f.path === packedTarget)) {
      throw new Error(`Export ${entry} points to an unpackaged file: ${target ?? '(missing target)'}`);
    }
  }
  const packageDocs = readFileSync(join(root, 'site/lib/README.md'), 'utf8');
  const brokenDocLinks = [...packageDocs.matchAll(/\]\(([^)#]+)(?:#[^)]+)?\)/g)]
    .map(([, target]) => target)
    .filter((target) => !target.startsWith('http:') && !target.startsWith('https:'))
    .filter((target) => !packed.files.some((f) => f.path === `site/lib/${target.replace(/\/$/, '')}`));
  if (brokenDocLinks.length) {
    throw new Error(`Package documentation links to missing files: ${brokenDocLinks.join(', ')}`);
  }
  const importCheck = join(temporary, 'import-exports.mjs');
  const specifiers = requiredExports.map((entry) =>
    entry === '.' ? manifest.name : `${manifest.name}${entry.slice(1)}`
  );
  writeFileSync(
    importCheck,
    `
    const expected = ${JSON.stringify(Object.values(expectedExports))};
    for (const [index, specifier] of ${JSON.stringify(specifiers)}.entries()) {
      const exports = await import(specifier);
      if (!(expected[index] in exports)) throw new Error(specifier + ' is missing ' + expected[index]);
    }
  `,
  );
  run(process.execPath, [importCheck], temporary);

  const ferry = join(temporary, 'ferry.mjs');
  copyFileSync(join(root, 'examples', 'javascript', 'ferry.mjs'), ferry);
  run(process.execPath, [ferry], temporary);

  const ppm = readFileSync(join(temporary, 'ferry.ppm'));
  const headerEnd = ppm.indexOf(Buffer.from('\n255\n')) + Buffer.byteLength('\n255\n');
  const header = ppm.subarray(0, headerEnd).toString('ascii');
  const match = /^P6\n(\d+) (\d+)\n255\n$/.exec(header);
  if (!match) throw new Error('ferry.ppm has an invalid P6 header');
  const [, widthText, heightText] = match;
  const width = Number(widthText);
  const height = Number(heightText);
  const pixels = ppm.subarray(headerEnd);
  if (pixels.length !== width * height * 3) {
    throw new Error('ferry.ppm pixel data length does not match its header');
  }
  const colours = new Set();
  for (let index = 0; index < pixels.length; index += 3) {
    colours.add(`${pixels[index]},${pixels[index + 1]},${pixels[index + 2]}`);
  }
  if (colours.size < 2) throw new Error('ferry.ppm has no colour variation');

  const packageBytes = packed.files.reduce((total, file) => total + file.size, 0);
  console.log(
    `Package: ${packed.size} bytes packed, ${packageBytes} bytes unpacked across ${packed.files.length} files`,
  );
  console.log(`Installed and imported ${publicEntries.length} public exports`);
  console.log(`ferry.ppm: ${width}x${height}, ${pixels.length} pixel bytes, ${colours.size} colours`);
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
