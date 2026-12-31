import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

const root = process.cwd();
const temporary = mkdtempSync(join(tmpdir(), 'redsky-package-'));

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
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
  for (const required of ['LICENSE', 'site/vendor/LICENSE']) {
    if (!packed.files.some((f) => f.path === required)) throw Error('Missing notice ' + required);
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
  if (!publicEntries.length) throw new Error('package.json has no public exports');
  const importCheck = join(temporary, 'import-exports.mjs');
  const specifiers = publicEntries.map((entry) =>
    entry === '.' ? manifest.name : `${manifest.name}${entry.slice(1)}`
  );
  writeFileSync(
    importCheck,
    `
    for (const specifier of ${JSON.stringify(specifiers)}) {
      const exports = await import(specifier);
      if (!Object.keys(exports).length) throw new Error(specifier + ' has no exports');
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
