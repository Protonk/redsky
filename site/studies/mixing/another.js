import { beach, blueRuns } from './words.js';
import { fraction } from './wells.js';

const source = 'Robo Ludens, RED-SKY.md';
const report = 'docs/workshop/inch.md';

export const leaves = {
  I: {
    version: 'another/I · 2026-12-31',
    passage: `Dido took a reading at Seventeen and wrote it on a slip of paper.
The paint moved on.

We drew three quarters of a measure from Seventeen. The brush held
a little of the blue we’d brought over.

“More of the same, please.”

We mixed the last quarter from stock, half blue and half clear,
just as Dido had it on her slip. What we’d drawn was only a quarter blue.

Dido was right to the drop. We were a turn late.`,
    caption: `We left the beach out. It was up in the trees by then.

Another inch of paper and we could have kept the little stone.`,
    first: 13,
    delivered: true,
  },
  II: {
    version: 'another/II · 2026-12-31',
    passage: `Dido took a reading at Seventeen and wrote it on a slip of paper.
The paint moved on.

We drew three quarters of a measure from Seventeen. The brush held
a little of the blue we’d brought over.

“More of the same, please.”

The slip had gone astray. We took our own reading at Seventeen and
mixed the last quarter from stock, one part blue to three parts clear.

The last quarter matched the first three.`,
    first: null,
    delivered: false,
    caption: `I found the slip on the plate. I slid it down an inch.

There’s the little stone. It was holding the beach down.`,
  },
};

const paper = {
  relation: 'The editors’ stone and its shadow lie in the strip added below the foliage.',
  conditions:
    'At 120 pixels per inch the first cut keeps rows 0–239 of the 640 × 420 oil. The second keeps rows 0–359.',
  source: 'docs/workshop/inch-plan.md',
};
const exposure = {
  relation:
    'At 180 seconds in Monkey’s birthday we copied the studio just before impression 2,700. The hand saw the whole view in each copy.',
  conditions:
    'For that impression alone the meter took rows 6–13 or 2–13 of its fourteen probe rows, counting from the bottom. The sand returned light in both copies.',
  source: report,
};

function trial(first, delivered) {
  const [state] = blueRuns({ first, delivered });
  const slip = state.reading.fraction;
  const draw = fraction(state.wells[17]);
  const mix = delivered ? slip : draw;
  const order = first === 13 ? '13 then 15' : '15 then 13';
  const edge = {
    relation:
      `${order}. Dido read ${slip} blue at well 17 between moves. The hand drew three quarters of a measure there at ${draw} blue.`,
    conditions: `Each of 24 wells held one measure. All blue began in well 4. The ${
      delivered ? 'slip' : 'new reading'
    } set the stock quarter at ${mix} blue.`,
    source: 'site/studies/mixing/wells.js',
  };
  return { order, slip, draw, mix, fresh: state.order.fresh, edge };
}

export function trialNote({ leaf, first, delivered }) {
  const data = leaves[leaf];
  const orders = first === null ? [13, 15] : [first];
  const notes = [data.first === null ? 'Either order fits leaf II.' : 'Leaf I puts move 13 first.'];
  if (data.delivered !== delivered) {
    notes.push(`The slip ${data.delivered ? 'arrives' : 'is lost'} in print.`);
  }
  for (const move of orders) {
    const { order, mix } = trial(move, delivered);
    if (String(mix) !== (data.delivered ? '1/2' : '1/4')) {
      notes.push(
        `With ${order} the stock quarter is ${mix} blue. Leaf ${leaf} gives ${
          data.delivered ? 'half' : 'a quarter'
        } blue.`,
      );
    }
  }
  return notes.join(' ');
}

function trace(reading, query) {
  const leaf = leaves[query.leaf ?? 'I'];
  if (!leaf) throw new RangeError('Unknown leaf');
  const first = query.first === undefined ? leaf.first : query.first;
  const delivered = query.delivered ?? leaf.delivered;
  const print = {
    relation: '“More of the same, please.”',
    conditions: 'The editors give the size of the draw and the stock quarter in the surrounding lines.',
    source,
  };
  const answer = (edges, value, english) => [{ edges, value, english }];
  if (!another.words[query.word].questions.includes(query.question)) {
    throw new RangeError('Unknown question for this word');
  }
  if (reading === 'request') return answer([print], null, 'The request leaves the amount open.');
  if (reading === 'light') {
    const evidence = beach.trace('return', { question: 'crown' })[0];
    const arrived = query.question === 'arrived';
    return answer(
      evidence.edges,
      arrived ? true : null,
      evidence.english + (arrived ? '' : ' Its share in the oil remains open.'),
    );
  }
  if (reading === 'crop') {
    return query.question === 'stone'
      ? answer([paper], true, 'The extra inch includes the stone and its shadow.')
      : answer([paper], 0, 'The cut comes after painting. It costs no extra paint.');
  }
  if (reading === 'meter') {
    if (query.question === 'stone') {
      return answer(
        [paper, exposure],
        true,
        'The stone stays in the full picture throughout. The wider reading takes in its strip.',
      );
    }
    return answer(
      [exposure],
      -301.73,
      'For one impression the hand drew 7732.80 nL from the box at two inches and 7431.07 nL at three, a decrease of 301.73 nL. Cobalt blue withdrawal rose 5.59 nL and Prussian blue rose 2.94 nL.',
    );
  }
  const moves = first === null ? [13, 15] : [first];
  return moves.map((move) => {
    const { order, slip, draw, fresh, edge } = trial(move, delivered);
    let value, english;
    if (reading === 'sameAsDido') {
      value = slip;
      english = `Dido wrote ${slip} blue.`;
    } else if (reading === 'sameInDip') {
      value = draw;
      english = `The draw was ${draw} blue.`;
    } else {
      value = fresh;
      english = fresh.n === 0n
        ? 'The hand got no fresh blue.'
        : `The hand got ${fresh} of a measure of fresh blue.`;
    }
    return { edges: [print, edge], value: String(value), english: `${order} · ${english}` };
  });
}

export const another = {
  version: 'another/1 · two leaves · 2026-12-31',
  leaves,
  words: {
    same: { questions: ['proportion'], text: 'same', readings: ['sameAsDido', 'sameInDip'] },
    got: { questions: ['amount'], text: 'got', readings: ['got'] },
    please: { questions: ['amount'], text: 'please', readings: ['request', 'got'] },
    byThen: { questions: ['arrived', 'oil'], text: 'by then', readings: ['light'] },
    inch: { questions: ['stone', 'buyPaint'], text: 'inch', readings: ['crop', 'meter'] },
  },
  readings: {
    sameAsDido: 'The proportion on Dido’s slip',
    sameInDip: 'The proportion in the draw',
    request: 'The fresh blue requested',
    got: 'The fresh blue received',
    light: 'Light reaching the trees',
    crop: 'An inch in the printed crop',
    meter: 'An inch in the meter window',
  },
  questions: {
    proportion: 'What proportion of the mixture is blue?',
    amount: 'How much fresh blue was requested or received?',
    arrived: 'Had the light reached the trees?',
    oil: 'How much of that light belongs to the oil?',
    stone: 'Where is the stone when we add an inch?',
    buyPaint: 'How does the extra inch change the purchase?',
  },
  trace,
};
