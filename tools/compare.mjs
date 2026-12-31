// Node 24 or deno task compare. The library reads only named local recordings.
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { beginning, compare, conditions, readReceipt, verdicts, verify } from '../site/compare/compare.js';
import { examples } from '../site/compare/examples.js';
import { presentSource } from '../site/instrument.js';
import { proposal } from '../site/compare/program.js';

async function main(args) {
  if (args[0] === '--help' || args[0] === '-h') {
    console.log(`Usage: node tools/compare.mjs [--json] [--verify receipt] [comparison]
       node tools/compare.mjs --painters
Supply a comparison file, an inline expression or - for stdin.
With no comparison, use the receipt text or the first example.`);
    return 0;
  }
  const json = args[0] === '--json' && args.shift();
  let prior;
  if (args[0] === '--verify') {
    args.shift();
    if (!args.length) throw Error('Supply a receipt file');
    const path = args.shift();
    const raw = path === '-' ? readFileSync(0, 'utf8') : await readFile(path, 'utf8');
    prior = readReceipt(raw);
  }
  if (args.length > 1) throw Error('Expected one comparison');
  if (args[0] === '--painters') {
    if (json || prior) throw Error('Use --painters alone');
    console.log(presentSource + '\n' + proposal);
    return 0;
  }
  const file = args[0];
  const text = !file
    ? prior?.text ?? Object.values(examples)[0]
    : file === '-'
    ? readFileSync(0, 'utf8')
    : file.trimStart().startsWith('(')
    ? file
    : await readFile(file, 'utf8');
  const run = await compare(text, readFile);
  if (prior) {
    const original = file ? await compare(prior.text, readFile) : run;
    verify(prior, original);
    if (file && JSON.stringify(original.evidence) !== JSON.stringify(run.evidence)) {
      throw Error('The comparison, input or readings have changed');
    }
  }
  if (json) console.log(JSON.stringify(run, null, 2));
  else {
    const { input, reports, pairs } = run.evidence;
    console.log(
      input.source,
      '·',
      input.frames,
      'exposures ·',
      input.w + ' × ' + input.h,
      'sites ·',
      beginning(run.evidence),
    );
    for (const { rule, brushes, places, looks, totals, tools } of reports) {
      console.log(
        rule.name,
        '·',
        rule.stroke,
        '·',
        conditions(rule, run.evidence),
        '·',
        looks,
        'looks ·',
        places + '/' + brushes,
        'places ·',
        totals.budget,
        'brush seconds available ·',
        totals.transfers,
        'transfers ·',
        totals.misses,
        'misses including',
        totals.resisted,
        'resisted',
      );
      if (tools) {
        for (const t of tools.instruments) {
          console.log(' ', t.name, '·', t.samples, 'readings ·', t.uses, 'uses · weight', t.weight);
        }
        if (tools.probes) {
          console.log(
            ' ',
            tools.probes,
            'cards ·',
            tools.cardNL,
            'nL removed ·',
            tools.samplerSeconds,
            'sampler seconds',
          );
        }
        if (tools.grants) console.log(' ', tools.grants, 'starts relayed');
      }
      if (totals.debt) console.log(' ', totals.debt, 'seconds owed');
    }
    for (const p of pairs) {
      console.log(
        p.reference,
        '→',
        p.alternative,
        '· different sites at the end · RGB',
        p.final.rgb,
        '· height',
        p.final.height,
        '· direction',
        p.final.direction,
      );
    }
    for (const line of verdicts(run)) console.log(line);
    if (prior) console.log('Verified by replay');
  }
  return run.passed ? 0 : 1;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
