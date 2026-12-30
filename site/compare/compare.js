import { instrument } from '../instrument.js';
import { interval, second } from '../studies/workshop.js';
import { depart } from './bench.js';
import { digest, passage } from './light.js';
import { compile } from './program.js';

function film(studio) {
  return { color: studio.color.slice(), direction: studio.direction.slice(), height: studio.height.slice() };
}

// Include hidden history and shared references within the studio. Number
// objects on first encounter and append each backing buffer exactly once.
export async function studioDigest(studio) {
  const seen = new Map(), buffers = [];
  function visit(x) {
    if (x === null || typeof x !== 'object') {
      if (typeof x === 'number' && !Number.isFinite(x)) return ['number', String(x)];
      if (Object.is(x, -0)) return ['number', '-0'];
      if (typeof x === 'function' || x === undefined) throw Error('Unrecorded studio state');
      return x;
    }
    if (seen.has(x)) return ['ref', seen.get(x)];
    seen.set(x, seen.size);
    const type = x.constructor.name;
    if (x instanceof ArrayBuffer) {
      buffers.push(x);
      return [type, x.byteLength];
    }
    if (ArrayBuffer.isView(x)) return [type, x.byteOffset, x.length, visit(x.buffer)];
    return [type, Object.keys(x).map((key) => [key, visit(x[key])])];
  }
  const layout = JSON.stringify(visit(studio));
  return digest(await new Blob([layout, '\n', ...buffers]).arrayBuffer());
}

function differences(a, b, w, frame, first) {
  let rgb = 0, height = 0, direction = 0;
  for (let i = 0, j = 0; i < a.height.length; i++, j += 4) {
    if (a.color[j] !== b.color[j] || a.color[j + 1] !== b.color[j + 1] || a.color[j + 2] !== b.color[j + 2]) {
      rgb++;
      first.rgb ??= {
        frame,
        x: i % w,
        y: Math.floor(i / w),
        values: [a, b].map((s) => Array.from(s.color.subarray(j, j + 3))),
      };
    }
    if (a.height[i] !== b.height[i]) {
      height++;
      first.height ??= {
        frame,
        x: i % w,
        y: Math.floor(i / w),
        values: [a.height[i] * 50, b.height[i] * 50],
      };
    }
    if (a.direction[i] !== b.direction[i]) {
      direction++;
      first.direction ??= {
        frame,
        x: i % w,
        y: Math.floor(i / w),
        values: [a.direction[i], b.direction[i]],
      };
    }
  }
  return { rgb, height, direction };
}

// Surface equality covers every common cut. Scalar comparisons concern
// the last cut only. All inequalities say how the alternative compares
// with the first painter. The evidence is independent of ask/require.
function answer({ relation, field }, a, b, first) {
  // A common allowance says nothing about when the hand books its work.
  // Test the whole studio at each exposure, with the ledger's one-tick resolution.
  if (relation === 'within') {
    for (let i = 0; i < a.intervals.length; i++) {
      for (const report of [a, b]) {
        const cut = report.intervals[i];
        if (cut.worked - cut.available >= 1) {
          return { relation, field, met: false, witness: { painter: report.rule.name, ...cut } };
        }
      }
    }
    return { relation, field, met: true, witness: null };
  }
  if (field === 'rgb' || field === 'height' || field === 'direction') {
    return { relation, field, met: !first[field], witness: first[field] ?? null };
  }
  const x = a.totals[field], y = b.totals[field];
  const met = relation === 'same' ? y === x : relation === 'more' ? y > x : y < x;
  return { relation, field, met, values: [x, y] };
}

export async function compare(text, read, observe) {
  const { group, source, through, checks, from } = compile(text);
  const { w, h, bytes, count } = await passage(source, read);
  const frames = through ?? count - 5;
  if (frames > count - 5) throw Error(source + ' has only ' + (count - 5) + ' exposures');
  const size = 4 * w * h, at = (i) => bytes.subarray(i * size, (i + 1) * size);
  const opening = [0, 1, 2, 3, 4].map(at);
  const arms = depart(group, from, w, h, opening);
  const handover = from && {
    frame: 0,
    preparations: opening.length,
    studios: await Promise.all(arms.map((a) => studioDigest(a.studio))),
  };
  const pairs = group.slice(1).map((p) => ({ reference: group[0].name, alternative: p.name, first: {} }));
  for (let t = 0; t <= frames; t++) {
    if (t) { for (const arm of arms) arm.advance(at(t + 3), at(t + 4)); }
    for (const [i, pair] of pairs.entries()) {
      pair.final = differences(arms[0].studio, arms[i + 1].studio, w, t, pair.first);
    }
    if (observe) await observe(t, arms.map((a) => film(a.studio)));
  }
  const reports = [];
  for (const arm of arms) {
    const { color, direction, height } = arm.studio;
    const hashes = {
      rgba: await digest(color),
      height: await digest(height),
      direction: await digest(direction),
    };
    reports.push({ ...arm.account(), film: hashes, closing: await studioDigest(arm.closing) });
  }
  for (const [i, pair] of pairs.entries()) {
    pair.answers = checks.map((q) => answer(q, reports[0], reports[i + 1], pair.first));
  }
  const evidence = {
    format: 3,
    instrument: instrument.version,
    second,
    interval,
    input: { source, w, h, frames, sha256: await digest(bytes.subarray(0, (5 + frames) * size)) },
    ...(from && { from, handover }),
    reports,
    pairs,
  };
  const passed = pairs.every((p) => p.answers.every((r, i) => r.met || checks[i].op === 'ask'));
  return { text, evidence, passed };
}

// A receipt is a claim about one exact execution. Always check its text
// against its own replay before trying a different ask/require policy.
export function readReceipt(raw) {
  const prior = JSON.parse(raw);
  if (typeof prior?.text !== 'string' || raw.trim() !== JSON.stringify(prior, null, 2)) {
    throw Error('Use a receipt saved by this reader');
  }
  return prior;
}

export function verify(prior, run) {
  if (JSON.stringify(prior) === JSON.stringify(run)) return;
  const before = prior.evidence, after = run.evidence;
  if (before?.format !== after.format || before.instrument !== after.instrument) {
    throw Error('Different receipt or instrument version. Replay at the revision that made this record.');
  }
  function checkRule(saved, current) {
    if (!saved || !current) throw Error('Replay differs in the choice of painters');
    for (const key of Object.keys(current)) {
      if (JSON.stringify(saved[key]) !== JSON.stringify(current[key])) {
        throw Error(
          'Replay differs in ' + current.name + ' · ' + key + ' ' + saved[key] + ' → ' + current[key],
        );
      }
    }
  }
  if (after.from || before?.from) checkRule(before?.from, after.from);
  after.reports.forEach((r, i) => checkRule(before?.reports?.[i]?.rule, r.rule));
  if (JSON.stringify(before.input) !== JSON.stringify(after.input)) {
    throw Error('Replay differs in the input');
  }
  if (JSON.stringify(before.handover) !== JSON.stringify(after.handover)) {
    throw Error('Replay differs in the studio at the handover');
  }
  for (const [i, report] of run.evidence.reports.entries()) {
    for (const field of Object.keys(report.film)) {
      if (prior.evidence?.reports?.[i]?.film?.[field] !== report.film[field]) {
        throw Error('Replay differs in ' + report.rule.name + ' · ' + field);
      }
    }
    if (before.reports[i].closing !== report.closing) {
      throw Error('Replay differs in the closing studio of ' + report.rule.name);
    }
  }
  throw Error('Replay differs in the program, input, accounts or verdicts');
}

export function beginning({ from }) {
  return from ? 'Prepared by ' + from.name : 'Prepared separately';
}

export function conditions(rule, { from }) {
  const room = from && from.room !== rule.room ? from.room + ' → ' + rule.room : rule.room;
  return room + ' °C · ' + rule.reach + ' · ' + rule.ground + ' µm ground';
}

// Shorten displayed fractions only when the two readings remain
// distinguishable. The receipt keeps the original numbers.
function readings([a, b], field) {
  const unit = {
    budget: ' s',
    debt: ' s',
    'sampler-seconds': ' s',
    'card-nl': ' nL',
    'free-oil': ' nL',
    height: ' µm',
    'mean-height': ' µm',
  }[field] ?? '';
  const round = (x) => typeof x === 'number' ? Number(x.toFixed(4)) : x;
  const x = round(a), y = round(b);
  return (a !== b && x === y ? [a, b] : [x, y]).join(' → ') + unit;
}

export function verdicts({ text, evidence }) {
  const { checks } = compile(text);
  return evidence.pairs.flatMap((pair) =>
    pair.answers.map(({ relation, field, met, values, witness }, i) => {
      const verdict = met ? 'met' : checks[i].op === 'ask' ? 'unmet' : 'refused';
      const detail = witness?.painter
        ? ' · ' + witness.painter + ' at exposure ' + witness.frame + ' booked ' +
          (witness.worked / second).toFixed(3) + ' s against ' +
          (witness.available / second).toFixed(3) + ' s newly available'
        : witness
        ? ' at exposure ' + witness.frame + ' (' + witness.x + ', ' + witness.y + ') ' +
          readings(witness.values, field)
        : values
        ? ' · ' + readings(values, field)
        : '';
      return pair.reference + ' → ' + pair.alternative + ' · ' + relation + ' ' + field + ' · ' + verdict +
        detail;
    })
  );
}
