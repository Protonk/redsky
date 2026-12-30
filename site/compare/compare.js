import { instrument } from '../instrument.js';
import { interval, second } from '../studies/workshop.js';
import { prepare } from './bench.js';
import { digest, passage } from './light.js';
import { compile } from './program.js';

function film(studio) {
  return { color: studio.color.slice(), direction: studio.direction.slice(), height: studio.height.slice() };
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
  if (field === 'rgb' || field === 'height' || field === 'direction') {
    return { relation, field, met: !first[field], witness: first[field] ?? null };
  }
  const x = a.totals[field], y = b.totals[field];
  const met = relation === 'same' ? y === x : relation === 'more' ? y > x : y < x;
  return { relation, field, met, values: [x, y] };
}

export async function compare(text, read, observe) {
  const { group, source, through, checks } = compile(text);
  const { w, h, bytes, count } = await passage(source, read);
  const frames = through ?? count - 5;
  if (frames > count - 5) throw Error(source + ' has only ' + (count - 5) + ' exposures');
  const size = 4 * w * h, at = (i) => bytes.subarray(i * size, (i + 1) * size);
  const opening = [0, 1, 2, 3, 4].map(at);
  const arms = group.map((p) => prepare(p, w, h, opening));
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
    reports.push({ ...arm.account(), film: hashes });
  }
  for (const [i, pair] of pairs.entries()) {
    pair.answers = checks.map((q) => answer(q, reports[0], reports[i + 1], pair.first));
  }
  const evidence = {
    format: 1,
    instrument: instrument.version,
    second,
    interval,
    input: { source, w, h, frames, sha256: await digest(bytes.subarray(0, (5 + frames) * size)) },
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
  for (const [i, report] of run.evidence.reports.entries()) {
    for (const field of Object.keys(report.film)) {
      if (prior.evidence?.reports?.[i]?.film?.[field] !== report.film[field]) {
        throw Error('Replay differs in ' + report.rule.name + ' · ' + field);
      }
    }
  }
  throw Error('Replay differs in the program, input, accounts or verdicts');
}

export function verdicts({ text, evidence }) {
  const { checks } = compile(text);
  return evidence.pairs.flatMap((pair) =>
    pair.answers.map(({ relation, field, met, values, witness }, i) => {
      const verdict = met ? 'met' : checks[i].op === 'ask' ? 'unmet' : 'refused';
      const detail = witness
        ? ' at exposure ' + witness.frame + ' (' + witness.x + ', ' + witness.y + ') ' +
          witness.values.join(' → ')
        : values
        ? ' · ' + values.join(' → ')
        : '';
      return pair.reference + ' → ' + pair.alternative + ' · ' + relation + ' ' + field + ' · ' + verdict +
        detail;
    })
  );
}
