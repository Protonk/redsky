import { attendLater } from '../absence.js';
import { Box, Brushes } from '../box.js';
import { Following } from '../following.js';
import { contactGrid, instrument, present } from '../instrument.js';
import { Easel, Oil } from '../oil.js';
import { stride } from '../paint.js';
import { profiles } from '../profiles.js';
import { Studio } from '../studio.js';
import { Instruments } from '../tools.js';

const schema = 1, key = 'support';
const [w, h] = contactGrid(640, 420), n = w * h;

function check(ok) {
  if (!ok) throw Error('Incompatible or incomplete work on the shelf');
}

// IndexedDB keeps shared references and typed arrays, but loses class methods.
// Only the positions listed here can regain a prototype. Check in place
// to avoid constructing a second full-sized studio.
function support(record, restore) {
  // The next sitting uses today's weather. Older hands remain plain.
  // No missed strokes are inferred for them when they return.
  const legacy = [7, 8, 9].includes(record?.version);
  // The pool changed in 11. Version 10 already kept the same hand and its memory.
  const previous = record?.version === 10;
  check(record?.schema === schema && (record.version === instrument.version || previous || legacy));
  const { id, frames, leftAt, studio: s } = record;
  check(typeof id === 'string' && Object.hasOwn(profiles, id));
  check(Number.isSafeInteger(leftAt) && leftAt >= 0 && Number.isSafeInteger(frames) && frames >= 0);
  check(Number.isSafeInteger(s?.frames) && s.frames === frames + 5);
  check(s.mode === 'B' && s.hand === 'following' && s.reach === instrument.reach);
  const { surface: f, easel: e, mind: m, brush: b, tools } = s;
  const box = b?.box;
  // Experiments begin only on copies after the return.
  check(b?.relief === undefined && !b?.tools && !f?.card);
  const parts = [[s, Studio], [f, Oil], [e, Easel], [m, Following], [b, Brushes], [box, Box]];
  if (legacy) check(s.rule === undefined && tools === undefined);
  else {
    check(JSON.stringify(s.rule) === JSON.stringify(present));
    parts.push([tools, Instruments]);
  }
  check(new Set(parts.map(([obj]) => obj)).size === parts.length);
  for (const [obj, type] of parts) {
    check(obj && Object.getPrototypeOf(obj) === (restore ? Object : type).prototype);
    check(Object.keys(obj).every((name) => !(name in type.prototype)));
  }
  check([s, f, e, m].every((o) => o.w === w && o.h === h) && f.n === n);
  check(f.prime === instrument.prime && f.temperature === instrument.studioTemperature);
  check(!f.transfers && !f.observe && f.contacts > 0 && f.hand);
  function finite(obj, keys) {
    for (const k of keys.split(' ')) check(Number.isFinite(obj[k]));
  }
  finite(f.hand, 'speed service');
  finite(f, 'contacts strokes picked reused distance air primerMicrons thermal drySpots');
  finite(b, 'wipes dips continued failed mixTime blends');
  if (b.tint) finite(b, 'part');
  const buffers = new Set();
  function arrays(obj, type, count, keys) {
    for (const name of keys.split(' ')) {
      const a = obj[name];
      check(a instanceof type && a.length === count && !buffers.has(a.buffer));
      buffers.add(a.buffer);
    }
  }
  arrays(f, Float64Array, n * stride, 'mass setMass');
  arrays(f, Float64Array, n * 3, 'base linear');
  arrays(f, Float64Array, n, 'mobile free dry rate lastSet lastMove');
  arrays(f, Float32Array, n, 'height tooth');
  arrays(f, Uint8Array, n, 'direction under visited');
  arrays(f, Uint8Array, n * 4, 'color previous');
  arrays(f, Float64Array, stride, 'supplied cup stock initial load');
  arrays(f, Float64Array, stride - 1, 'mix');
  arrays(f, Int32Array, 6, 'path');
  arrays(f, Float64Array, 512 * stride, 'tray');
  arrays(f, Float64Array, 512, 'reserveFree');
  arrays(e, Uint8Array, n * 4, 'face');
  arrays(e, Float32Array, n, 'rake');
  arrays(m, Uint8ClampedArray, n * 4, 'aim light');
  arrays(m, Uint8Array, n * 4, 'intent lastFace');
  arrays(m, Float32Array, n * 4, 'mean recent');
  arrays(m, Float32Array, n, 'past change lead priority score');
  arrays(m, Float64Array, n, 'waitUntil lastTried lastMoved');
  arrays(m, Uint8Array, n, 'visited strength');
  arrays(m, Int32Array, 6, 'path');
  arrays(b, Float64Array, 3, 'rgb');
  arrays(b, Float64Array, stride, 'trial');

  const { wells } = box;
  check(Array.isArray(wells) && wells.length === 171 && Number.isFinite(box.charge) && box.charge > 0);
  for (const [i, well] of wells.entries()) {
    check(well?.id === i && well.k === i * stride);
    finite(well, 'v returned');
    arrays(well, Float64Array, 3, 'rgb');
  }
  for (const a of [b.loadWell, b.tint, b.returnWell]) check(a === null || (a && wells[a.id] === a));
  check(Array.isArray(f.heads) && f.heads.length === Math.ceil(w / 8) * Math.ceil(h / 8));
  const seen = new Uint8Array(n);
  for (const [id, head] of f.heads.entries()) {
    check(head?.well && head.well === wells[head.well.id] && Array.isArray(head.sites));
    check(!head.ready && head.number === (legacy ? undefined : id));
    check(Number.isInteger(head.cursor) && Object.hasOwn(head.sites, head.cursor));
    check(Number.isInteger(head.end) && head.end >= 0 && head.end < n);
    finite(head, 'volume free spent preparation credit');
    arrays(head, Float64Array, stride, 'mass');
    for (const i of head.sites) {
      check(Number.isInteger(i) && seen[i] === 0);
      seen[i] = 1;
    }
  }
  check(!seen.includes(0));
  if (tools) {
    check(tools.frame === frames && tools.aim === m.aim && tools.light === m.light && tools.face === e.face);
    check(Number.isInteger(tools.current) && tools.current >= 0 && tools.current < f.heads.length);
    check(tools.probes === 0 && tools.grants === 0 && Array.isArray(tools.cards) && !tools.cards.length);
    check(Array.isArray(tools.slots) && tools.slots.length === present.tools.length);
    finite(tools, 'samples uses time samplerSeconds cardNL');
    arrays(tools, Float64Array, 3, 'colour');
    for (const [i, slot] of tools.slots.entries()) {
      check(slot?.def === s.rule.tools[i]);
      finite(slot, 'samples uses weight');
      const count = slot.def.scope === 'brush' ? f.heads.length : 1;
      arrays(slot, Float64Array, 4 * count, 'memory');
      check(slot.memory.every((x) => Number.isFinite(x) && x >= 0));
    }
  }
  if (restore) {
    for (const [obj, type] of parts) Object.setPrototypeOf(obj, type.prototype);
    if (tools) {
      // Only the observations come from storage. Rebind the checked policy
      // and each slot's definition to the immutable gallery declarations.
      s.rule = present;
      for (const [i, slot] of tools.slots.entries()) slot.def = present.tools[i];
    }
  }
  attendLater(s, 0); // Clock, parked brush and mobile film checks, without aging.
  return { id, frames, leftAt, studio: s, version: record.version };
}

function access(mode, request) {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) throw Error('Device storage is unavailable');
    const open = indexedDB.open('redsky-absence', 1);
    let blocked = false;
    open.onblocked = () => {
      blocked = true;
      reject(Error('Another page is holding the shelf open'));
    };
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => open.result.createObjectStore('shelf');
    open.onsuccess = () => {
      const db = open.result;
      try {
        if (blocked) return;
        const tx = db.transaction('shelf', mode);
        const operation = request(tx.objectStore('shelf'));
        tx.onabort = () => reject(tx.error || Error('Shelf transaction aborted'));
        tx.oncomplete = () => resolve(operation.result);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

export async function putAway({ id, frames, leftAt, studio, version = instrument.version }) {
  const record = { schema, version, id, frames, leftAt, studio };
  await access('readwrite', (store) => {
    support(record, false);
    return store.put(record, key);
  });
}

export async function takeDown() {
  const record = await access('readonly', (store) => store.get(key));
  return record === undefined ? null : support(record, true);
}

export async function clearShelf() {
  await access('readwrite', (store) => store.delete(key));
}
