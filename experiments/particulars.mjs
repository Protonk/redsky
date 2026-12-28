// Publication is also the check on what a painting can supply. Only
// metadata may be omitted from the physical account below.
import assert from 'node:assert/strict';
const metadata = ['id', 'name', 'poster', 'focus', 'description'];
const choices = {
  seat: ['landscape', 'view'],
  sun: ['latitude', 'elevation', 'bearing'],
  air: ['temperature', 'humidity', 'liquid'],
  sea: ['wind', 'fetch', 'seaLevel'],
  start: ['seed'],
};
function fields(obj, keys) {
  assert.equal(Object.getPrototypeOf(obj), Object.prototype);
  assert.deepEqual(Reflect.ownKeys(obj).sort(), keys.sort(), 'Undeclared or missing field');
  for (const key of keys) {
    assert.ok('value' in Object.getOwnPropertyDescriptor(obj, key), 'Unexpected getter');
  }
}
function words(text) {
  assert.ok(typeof text === 'string' && text.trim() && !/^tbd$/i.test(text.trim()), 'Missing reason');
}
export function particulars(p, note) {
  fields(p, [...metadata, ...Object.values(choices).flat()]);
  const v = p.view;
  const frame = ['eye', 'field', 'minWidth', 'horizon', 'portraitShift', 'portraitLift'];
  if (Object.hasOwn(v, 'groundShare')) frame.push('groundShare');
  fields(v, frame);
  for (const key of ['id', 'name', 'poster', 'description', 'landscape']) words(p[key]);
  for (
    const n of [
      p.focus,
      ...Object.values(v),
      ...Object.values(choices).flat().filter((k) => !['landscape', 'view'].includes(k)).map((k) => p[k]),
    ]
  ) {
    assert.ok(Number.isFinite(n), 'Expected a physical quantity');
  }
  assert.ok(p.focus >= 0 && p.focus <= 100 && Number.isSafeInteger(p.seed));
  assert.ok(v.eye > p.seaLevel && v.field > 0 && v.minWidth > 0 && v.horizon >= 0 && v.horizon <= 1);
  if (Object.hasOwn(v, 'groundShare')) assert.ok(v.groundShare >= 0 && v.groundShare <= 1);
  assert.ok(
    p.liquid >= 0 && p.fetch > 0 && p.wind >= 0 && Math.abs(p.latitude) + Math.abs(p.elevation) <= 90,
  );
  fields(note, ['title', 'source', 'model', 'why']);
  words(note.title);
  words(note.source);
  assert.ok(note.model.length);
  for (const line of note.model) words(line);
  fields(note.why, Object.keys(choices));
  for (const reason of Object.values(note.why)) words(reason);
  const extra = v.groundShare === undefined ? '' : ` Ground takes ${v.groundShare} of the extra height.`;
  const rows = [
    [
      'seat',
      'Seat',
      `${p.landscape} model. Eye ${v.eye} m above datum. At unit depth the nominal frame height is ${v.field} and the minimum width is ${v.minWidth}. The horizon is ${v.horizon} of the way up. Portrait shifts the centre by (${v.portraitShift}, ${v.portraitLift}) times the shortfall from a square, in frame fractions.${extra}`,
    ],
    [
      'sun',
      'Sun',
      `Latitude ${p.latitude}°, opening elevation ${p.elevation}°, bearing offset ${p.bearing} rad. Equinox.`,
    ],
    [
      'air',
      'Air',
      `Surface ${p.temperature} °C. Offset to the moisture supply ${p.humidity} of saturation. Marine liquid water ${p.liquid} × the reference concentration in g/m³.`,
    ],
    [
      'sea',
      'Shore',
      `Wind scale ${p.wind} m/s, fetch ${
        p.fetch / 1000
      } km, mean sea level ${p.seaLevel} m relative to datum.`,
    ],
    [
      'start',
      'Opening',
      `Seed ${p.seed} fixes the initial air, waves, ground and planting for repeat visits.`,
    ],
  ];
  assert.deepEqual(rows.map((r) => r[0]), Object.keys(choices));
  return rows.map(([key, title, values]) => ({ title, values, why: note.why[key] }));
}
