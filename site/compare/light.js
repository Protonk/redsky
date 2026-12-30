import { rose } from './rose.js';
// Lower-left coordinates in the Study IX brush grid. These names and
// positions belong to the reader. Each painter receives only impressions.
const frame = { w: 192, h: 128, count: 65 };
export const strips = {
  firline: {
    ...frame,
    x: 20,
    y: 75,
    hash: '13a7d214a4529a30135482bf9cdc11a4fbf6c7fd7717df19558489668fc02bf1',
  },
  'monkeys-birthday': {
    ...frame,
    x: 178,
    y: 108,
    hash: '6278fe47c28135dde4a48001e6efb1c8efee02c9664ed42b837515a16cfa1664',
  },
  'the-ledge': {
    ...frame,
    x: 192,
    y: 58,
    hash: '2092c3db6d82baad1bbdcad8e6ae662e8332e1f34f25b839a595b6c635734586',
  },
};

export async function digest(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function passage(name, read) {
  if (name === 'rose') return rose();
  if (name === 'pulse') {
    const bytes = new Uint8Array(7 * 4);
    for (let i = 0; i < 7; i++) bytes.set([0, i === 5 ? 0 : 255, 0, 128], i * 4);
    return { w: 1, h: 1, count: 7, bytes };
  }
  if (!Object.hasOwn(strips, name)) throw Error('Unknown passage ' + name);
  const { w, h, count, hash } = strips[name];
  const url = new URL(name + '.bin?v=' + hash.slice(0, 16), import.meta.url);
  const input = await read(url);
  const stream = new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer()), size = w * h * 4;
  if (bytes.length !== size * count) throw Error('Incomplete passage ' + name);
  for (let i = size; i < bytes.length; i++) bytes[i] ^= bytes[i - size];
  if (await digest(bytes) !== hash) throw Error('Different brush input for ' + name);
  return { w, h, count, bytes };
}
