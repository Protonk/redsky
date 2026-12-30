// Replay the rose relay and feed per-brush and reader account numbers to Lean.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compare } from '../site/compare/compare.js';
import { depart } from '../site/compare/bench.js';
import { compile } from '../site/compare/program.js';
import { rose } from '../site/compare/rose.js';
import { interval, second } from '../site/studies/workshop.js';
import { speed } from '../site/attention.js';

const text = `
(painter first plain (balance debt) (departure together) (span 37))
(painter sent first (relay target))
(compare first sent (from plain) (on rose 4) (ask (same budget)) (ask (same contacts)))
`;
const run = await compare(text, readFile);
assert.ok(run.passed, 'comparison requirements must pass');
const relayed = run.evidence.reports[1];
assert.ok(run.evidence.pairs[0].answers[0].met, 'total allowance is unchanged');
assert.equal(relayed.tools.grants, 1);
assert.deepEqual(relayed.tools.lastGrant, { sender: 0, receiver: 1, site: 3, frame: 2 });

// Re-run the same compiled program so every per-brush account comes from the
// actual head state at each cut, not a summary inferred from the final film.
const { group, from } = compile(text);
const { w, h, bytes } = rose();
const size = w * h * 4, at = (i) => bytes.subarray(i * size, (i + 1) * size);
const opening = Array.from({ length: 5 }, (_, i) => at(i));
const arms = depart(group, from, w, h, opening);
const snapshots = arms.map((arm) =>
  arm.studio.surface.heads.map((head) => ({
    spent: head.spent,
    credit: head.credit,
  }))
);
const byArm = arms.map(() => []);

for (let frame = 1; frame <= 4; frame++) {
  for (const [armIndex, arm] of arms.entries()) {
    const heads = arm.studio.surface.heads;
    arm.advance(at(frame + 3), at(frame + 4));
    const accounts = heads.map((head, i) => {
      const before = snapshots[armIndex][i];
      const worked = (head.spent - before.spent) * second;
      const brought = before.credit / speed * second;
      const carried = head.credit / speed * second;
      const fresh = interval;
      const idle = fresh + brought - worked - carried;
      snapshots[armIndex][i] = { spent: head.spent, credit: head.credit };
      // The target relay carries a site, never time; any future time loan
      // needs explicit nonzero grantIn/grantOut fields and paired accounts.
      return { fresh, worked, idle, brought, carried, grantIn: 0, grantOut: 0 };
    });
    byArm[armIndex].push(accounts);
  }
}

const scale = 2 ** 52;
function units(x) {
  assert.ok(Number.isFinite(x), 'time reading must be finite');
  return BigInt(Math.round(x * scale));
}
const lit = (n) => n < 0n ? `-${-n}` : String(n);
const record = (a) =>
  `{ fresh := ${lit(units(a.fresh))}, worked := ${lit(units(a.worked))}, ` +
  `idle := ${lit(units(a.idle))}, brought := ${lit(units(a.brought))}, ` +
  `carried := ${lit(units(a.carried))}, grantIn := ${lit(units(a.grantIn))}, ` +
  `grantOut := ${lit(units(a.grantOut))} }`;
const aggregateNames = ['available', 'worked', 'idle', 'brought', 'carried'];
const generated = ['open RedSky.Credit', `def tickTolerance : Int := ${scale}`];
const namedHeads = arms.map(() => []);
for (const [armIndex, name] of ['first', 'sent'].entries()) {
  const reports = run.evidence.reports[armIndex];
  const frameNames = [];
  for (let frame = 1; frame <= 4; frame++) {
    const key = `${name}${frame}`;
    frameNames.push(key);
    const accounts = byArm[armIndex][frame - 1];
    const aggregate = reports.intervals[frame - 1];
    const headNames = accounts.map((account, head) => {
      const id = `${key}Head${head}`;
      namedHeads[armIndex][frame - 1] ??= [];
      namedHeads[armIndex][frame - 1][head] = id;
      generated.push(`def ${id} : Account := ${record(account)}`);
      generated.push(`example : closes ${id} tickTolerance := by
  simp [closes, error, incoming, outgoing, ${id}, tickTolerance]`);
      return id;
    });
    generated.push(`def ${key} : List Account := [${headNames.join(', ')}]`);
    for (const field of aggregateNames) {
      const accountField = field === 'available' ? 'fresh' : field;
      generated.push(
        `example : near (total (fun a => a.${accountField}) ${key}) (${lit(units(aggregate[field]))}) ` +
          `tickTolerance := by
  simp [near, total, ${key}, ${headNames.join(', ')}, tickTolerance]`,
      );
    }
  }
  generated.push(`def ${name}Accounts : List Account := ${frameNames.join(' ++ ')}`);
  const defs = `${name}Accounts, ${frameNames.join(', ')}, ` +
    namedHeads[armIndex].flat().join(', ');
  generated.push(`example :
    total (fun a => a.worked + a.idle + a.carried + a.grantOut) ${name}Accounts +
      total (fun a => error a) ${name}Accounts =
      total (fun a => a.fresh + a.brought + a.grantIn) ${name}Accounts :=
  aggregate_accounting ${name}Accounts`);
  generated.push(`example :
    total (fun a => a.worked + a.idle + a.carried) ${name}Accounts +
      total (fun a => error a) ${name}Accounts =
      total (fun a => a.fresh + a.brought) ${name}Accounts := by
  apply grants_cancel
  simp [total, ${defs}]`);
}

const [firstStroke, donorSecond, recipientSecond] = [
  namedHeads[0][0][0],
  namedHeads[0][1][0],
  namedHeads[1][1][1],
];
generated.push(
  `example : ${firstStroke}.worked > ${firstStroke}.fresh + tickTolerance ∧ ${firstStroke}.carried < 0 := by
  simp [${firstStroke}, tickTolerance]`,
);
generated.push(`example : ${firstStroke}.carried < 0 := by
  exact overspend_is_debt ${firstStroke} tickTolerance
    (by simp [closes, error, incoming, outgoing, ${firstStroke}, tickTolerance])
    (by simp [${firstStroke}, tickTolerance])
    (by simp [${firstStroke}])
    (by simp [${firstStroke}, tickTolerance])`);
generated.push(
  `example : ${donorSecond}.worked = 0 ∧ ${donorSecond}.brought < 0 ∧ ${donorSecond}.carried > ${donorSecond}.brought := by
  simp [${donorSecond}]`,
);
generated.push(
  `example : ${recipientSecond}.worked > 0 ∧ ${recipientSecond}.grantIn = 0 ∧ ${recipientSecond}.grantOut = 0 := by
  simp [${recipientSecond}]`,
);
generated.push(
  `example : ${relayed.tools.grants} = 1 ∧ ${relayed.tools.lastGrant.sender} = 0 ∧ ` +
    `${relayed.tools.lastGrant.receiver} = 1 ∧ ${relayed.tools.lastGrant.site} = 3 ∧ ` +
    `${relayed.tools.lastGrant.frame} = 2 := by decide`,
);
console.log(generated.join('\n'));
