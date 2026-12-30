import assert from 'node:assert/strict';
import { attendLater } from '../site/absence.js';
import { contactGrid, instrument } from '../site/instrument.js';
import { Studio } from '../site/studio.js';
import { clearShelf, putAway, takeDown } from '../site/studies/shelf.js';

// Node exercises the real graph through structuredClone. A stand-in supplies
// only request completion and storage faults. Browser storage needs WebKit.
const records = new Map();
let abort = false;
globalThis.indexedDB = {
  open() {
    const result = {
      transaction() {
        let commit;
        const tx = {
          objectStore: () => ({
            get: (key) => ({ result: structuredClone(records.get(key)) }),
            put(record, key) {
              const copy = structuredClone(record);
              commit = () => records.set(key, copy);
              return { result: key };
            },
            delete(key) {
              commit = () => records.delete(key);
              return {};
            },
          }),
        };
        queueMicrotask(() => {
          if (abort) return tx.onabort?.();
          commit?.();
          tx.oncomplete?.();
        });
        return tx;
      },
      close() {},
    };
    const request = { result };
    queueMicrotask(() => request.onsuccess());
    return request;
  },
};

const { mode, hand, reach, prime, studioTemperature } = instrument;
const grid = contactGrid(640, 420);
const studio = new Studio(...grid, mode, undefined, studioTemperature, reach, hand, prime);
const light = Uint8Array.from({ length: 4 * studio.surface.n }, (_, i) => (i % 4 === 3 ? 128 : i % 255));
for (let i = 0; i < 6; i++) studio.apply(light, 1 / 15, i < 5 ? i : -1);
const work = { version: instrument.version, id: 'firline', frames: 1, leftAt: 1790000000000, studio };
assert.equal(await takeDown(), null);
studio.brush.relief = 'level';
await assert.rejects(putAway(work));
delete studio.brush.relief;
await putAway(work);
await assert.rejects(putAway({ ...work, frames: 2 }));
abort = true;
await assert.rejects(clearShelf());
abort = false;
const saved = await takeDown();
assert.deepEqual(saved, work);
const copy = saved.studio;
assert.notEqual(copy.surface.mass.buffer, studio.surface.mass.buffer);
assert.equal(copy.surface.load, copy.brush.station);
assert.equal(copy.surface, copy.brush.f);
assert.equal(copy.surface, copy.brush.box.f);
for (const h of copy.surface.heads) assert.equal(h.well, copy.brush.box.wells[h.well.id]);
light.fill(150);
for (const s of [studio, copy]) {
  attendLater(s, 28800);
  s.apply(light, 1 / 15);
}
assert.deepEqual(copy, studio);

assert.equal(records.size, 1);
const [record] = records.values();
assert.equal(record.studio.frames, 6);
record.id = 'unavailable';
await assert.rejects(takeDown(), /Incompatible/);
assert.equal(records.get('support').id, 'unavailable');
record.id = work.id;
record.version = 6;
await assert.rejects(takeDown());
for (const version of [7, 8]) {
  record.version = version;
  const earlier = await takeDown();
  assert.equal(earlier.version, version);
  assert.equal(earlier.studio.frames, 6);
}
record.version = instrument.version;
copy.brush.station = copy.brush.station.slice();
await assert.rejects(putAway({ ...work, frames: 2, studio: copy }));
delete studio.mind.mean;
await assert.rejects(putAway({ ...work, frames: 2 }));
// Small invalid records avoid cloning the entire work for a failed read.
record.studio = { frames: 6, mode, hand, reach };
record.version++;
await assert.rejects(takeDown());
record.version--;
await assert.rejects(takeDown());
await clearShelf();
assert.equal(await takeDown(), null);
delete globalThis.indexedDB;
await assert.rejects(takeDown());
console.log('The stored support resumed identically after an eight-hour absence.');
