// A recording ends at the exposed brush impression. Everything after
// that point, including the two light memories, belongs to each Studio.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, openSync, readFileSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeFilm } from '../site/studio.js';
import { contactGrid, instrument } from '../site/instrument.js';
import { fork } from '../site/soundings/state.js';
import { paintStep } from '../site/simulation.js';

export function tape(directory) {
  const info = JSON.parse(readFileSync(join(directory, 'record.json'), 'utf8'));
  const { mark, grid, bytes, receipts } = info;
  const { width, height, settings: s } = mark;
  assert.equal(mark.version, instrument.version);
  assert.deepEqual(grid, contactGrid(width, height, s.pitch));
  assert.equal(bytes, 4 * grid[0] * grid[1]);
  assert.equal(s.mode, 'B');
  assert.equal(s.rates.paint, 1);
  assert.equal(receipts.prep.count, 5);
  assert.equal(receipts.ordinary.count, receipts.held.count);
  function play(part, read) {
    const entry = receipts[part];
    assert.ok(entry && Number.isSafeInteger(entry.count) && entry.count > 0, 'Incomplete ' + part);
    const fd = openSync(join(directory, part + '.bin'), 'r');
    try {
      assert.equal(fstatSync(fd).size, bytes * entry.count);
      const hash = createHash('sha256'), block = new Uint8Array(bytes);
      for (let f = 1; f <= entry.count; f++) {
        let pos = 0;
        while (pos < bytes) {
          const n = readSync(fd, block, pos, bytes - pos);
          assert.ok(n > 0, 'Incomplete recording');
          pos += n;
        }
        read(block, f);
        hash.update(block);
      }
      assert.equal(hash.digest('hex'), entry.sha256, 'Recording changed in storage or playback');
    } finally {
      closeSync(fd);
    }
  }
  function prepare() {
    const a = makeFilm(...grid, s.mode, s.budget, s.hand, s.studioTemperature, s.reach, s.prime);
    play('prep', (v, f) => a.apply(v, paintStep, f - 1));
    const b = fork(a);
    play('ordinary', (v) => a.apply(v, paintStep));
    play('held', (v) => b.apply(v, paintStep));
    assert.equal(a.frames, b.frames);
    assert.equal(a.surface.time, b.surface.time);
    return [a, b];
  }
  return { info, play, prepare };
}

// Preserve exactly the arrays uploaded by Painter.show. The material
// accounts, attention and object geometry are unnecessary for presentation.
export function saveFilm(out, name, film) {
  const arrays = [film.color, film.direction, film.height];
  writeFileSync(
    join(out, name + '.film'),
    Buffer.concat(arrays.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))),
  );
}

export function balance(film) {
  const { rows, strokes, contacts, time } = film.account();
  const residual = Math.max(...rows.map((r) => 50 * Math.abs(r.error)));
  assert.ok(residual < .001, 'Check the ledger, error in nL ' + residual);
  return { time, strokes, contacts, residual };
}
