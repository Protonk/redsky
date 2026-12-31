import { run, start } from './wells.js'; // A reading proposes a path. Only the evidence at its end can settle a claim.
import { add, q, sub } from './rational.js';
export function ask(graph, query) {
  const { word, reading, question, claim } = query;
  if (!Object.hasOwn(graph.words, word) || !Object.hasOwn(graph.questions, question)) {
    throw new RangeError('Unknown word or question');
  }
  const senses = graph.words[word].readings;
  if (reading !== undefined && !senses.includes(reading)) {
    throw new RangeError('Unknown reading for this word');
  }
  const paths = (reading === undefined ? senses : [reading]).flatMap((id) =>
    graph.trace(id, query).map(({ edges, value, english }) => {
      const status = value === null
        ? 'open'
        : claim !== undefined && claim !== value
        ? 'contradiction'
        : 'answered';
      return { reading: id, edges, value, english, status };
    })
  );
  const answers = new Set(paths.map((path) => path.value).filter((value) => value !== null));
  const status = answers.size > 1
    ? 'alternatives'
    : paths.some((path) => path.status === 'contradiction')
    ? 'contradiction'
    : paths.some((path) => path.status === 'open')
    ? 'open'
    : 'answered';
  return { status, paths };
}

const record = 'https://github.com/Protonk/redsky/blob/b508c14/docs/return.md#how-much-came-from-the-sand';
const crop = {
  relation: 'The frame excludes the open beach and retains the upper crown.',
  conditions:
    'Copy a rectangle from the finished plate pixel for pixel, before rescaling or further processing.',
  source: 'https://github.com/Protonk/redsky/blob/main/MIXING-WORKSHOP-PLAN.md#leaving-the-beach-out',
};
const sand = {
  relation: 'Light returns from the sand to the upper crown.',
  conditions:
    'Monkey’s birthday at 180 s in sun. Suppress only the contribution from sand to the surroundings. Keep the beach in view.',
  source: record,
};
const meter = {
  relation: 'Compare each fixed window with the full return.',
  conditions:
    'Average 0.27 R + 0.62 G + 0.11 B in linear light before exposure or oil at 640 × 420. Report the loss as a share of the full reading.',
  source: record,
};
const impression = {
  relation: 'Follow the change through the meter, request, purchase, pickup and deposit.',
  conditions:
    'Start two copies with the same history just before the impression. Change only the sand’s return. The published oils also change the island.',
  source: record,
};

export const beach = {
  version: 'beach/1 · 2026-12-31',
  passage: 'We cut the beach out of the picture. A good deal of it is still up in the trees.',
  words: {
    cut: { text: 'cut the beach out', readings: ['crop', 'return'] },
    it: { text: 'it', readings: ['crop', 'return'] },
  },
  readings: { crop: 'Crop the finished plate', return: 'Withhold the sand’s return' },
  questions: {
    visible: 'Does the open beach stay in view?',
    crown: 'What percentage of brightness does the upper crown lose?',
    beach: 'What percentage of brightness does the open beach lose?',
    deposit: 'How much does the next deposit change?',
    viewer: 'What did a viewer see in the proposed crop?',
  },
  trace(reading, { question }) {
    const cutting = reading === 'crop';
    const edges = [cutting ? crop : sand];
    function answer(value, english) {
      return [{ edges, value, english }];
    }
    switch (question) {
      case 'visible':
        return cutting
          ? answer(false, 'The beach lies below the cut.')
          : answer(true, 'The beach stays in view.');
      case 'viewer':
        return answer(null, 'We still need a viewer’s report for this crop.');
      case 'deposit':
        if (cutting) return answer(0, 'Cropping the finished image changes no deposit in the painting.');
        edges.push(impression);
        return answer(null, 'The effect on the next deposit awaits a matched pair of impressions.');
      case 'beach':
        if (cutting) return answer(null, 'The beach window falls outside the crop.');
        edges.push(meter);
        return answer(0, 'At 180 seconds the open beach lost 0% of its incoming brightness.');
      case 'crown':
        if (cutting) return answer(0, 'Every retained crown pixel matches its original exactly.');
        edges.push(meter);
        return answer(
          42.4,
          'With the sand’s return withheld at 180 seconds the upper crown lost 42.4% of its incoming linear brightness.',
        );
    }
  },
};

// The same palette and reading can lead to two orders when delivery is unknown.
export function blueRuns({ first = 13, delivered = true } = {}) {
  if (![13, 15].includes(first) || ![true, false, null].includes(delivered)) {
    throw new RangeError('Choose a first move and a delivery record');
  }
  const palette = run(start(), [{ move: first }, { read: 17 }, { move: 28 - first }]);
  return (delivered === null ? [true, false] : [delivered]).map((deliver) =>
    run(palette, [{ deliver }, { draw: 17, amount: '3/4' }, { order: 17 }])
  );
}

const wellRecord = 'site/studies/mixing/wells.js';
const wellConditions = (first, delivered) =>
  `24 wells, one measure each, blue starts at 4; move ${first} then ${
    28 - first
  }, read 17 between moves, draw 3/4 from 17. Delivery is ${
    delivered === null ? 'unrecorded' : delivered ? 'recorded' : 'known lost'
  }.`;

function rationals(state) {
  const originalLeftInWells = state.wells.reduce((sum, well) => add(sum, well.original), q(0));
  return {
    originalOnBrush: state.brush.original.toString(),
    freshOnBrush: state.brush.fresh.toString(),
    orderedFresh: state.order.fresh.toString(),
    orderVolume: state.order.volume.toString(),
    reading: state.reading.fraction.toString(),
    orderSource: state.order.source,
    clearOrdered: sub(state.order.volume, state.order.fresh).toString(),
    originalLeftInWells: originalLeftInWells.toString(),
  };
}

function blueTrace(reading, { question, first = 13, delivered = true }) {
  const states = blueRuns({ first, delivered });
  const edges = (state, extra = []) => [
    {
      relation: 'The first blue portion is drawn from well 17 onto the brush.',
      conditions: wellConditions(first, delivered),
      source: wellRecord,
    },
    {
      relation: 'The well-4 constituent is tracked separately from fresh blue stock.',
      conditions: 'Path calculation labels material from well 4 as original and stock blue as fresh.',
      source: wellRecord,
    },
    {
      relation: `The reading was ${state.reading.fraction}; the slip ${
        state.delivered ? 'reached' : 'did not reach'
      } the hand.`,
      conditions: `Order source: ${state.order.source}; fresh-blue amount: ${state.order.fresh}.`,
      source: wellRecord,
    },
    ...extra,
  ];
  const path = (state, value, english, extra = []) => [{
    edges: edges(state, extra),
    value,
    english,
  }];
  const answerFor = (state, v) => {
    switch (question) {
      case 'fromFour':
        if (reading === 'orderedBlue') {
          return path(
            state,
            '0',
            'No part of the newly ordered blue came from well 4; it came from fresh stock.',
          );
        }
        return path(
          state,
          v.originalOnBrush,
          `The brush holds ${v.originalOnBrush} of blue descended from well 4.`,
        );
      case 'freshOnBrush':
        if (reading === 'heldBlue') {
          return path(state, '0', 'The blue already on the brush came from well 4, not fresh stock.');
        }
        return path(state, v.freshOnBrush, `The brush holds ${v.freshOnBrush} of blue from fresh stock.`);
      case 'sameColour':
        return v.orderedFresh === '0'
          ? path(
            state,
            null,
            'No fresh blue was ordered, so there is no new material whose colour can be compared.',
          )
          : path(
            state,
            true,
            'The fresh stock is blue of the same named colour as the blue already on the brush.',
          );
      case 'sameSupply':
        if (v.orderedFresh === '0') {
          return path(
            state,
            null,
            'No fresh blue was ordered, so there is no second material supply to compare.',
          );
        }
        return path(
          state,
          false,
          'The fresh blue comes from stock, while the blue already on the brush came from well 4.',
        );
      case 'freshOrderFromFour':
        return path(
          state,
          '0',
          'None of the fresh order came from well 4; its material came from fresh stock.',
        );
      case 'purchase':
        return path(
          state,
          v.orderedFresh,
          v.orderedFresh === '0'
            ? 'No fresh blue was ordered.'
            : `${v.orderedFresh} of fresh blue was ordered.`,
        );
      case 'more':
        return path(
          state,
          v.orderedFresh !== '0',
          v.orderedFresh === '0'
            ? 'The recorded order contains no more blue.'
            : 'The recorded order contains more blue.',
        );
      case 'restOfIt':
        return path(
          state,
          v.orderedFresh,
          `The remaining quarter was filled with ${v.orderedFresh} blue and ${v.clearOrdered} clear medium.`,
        );
      case 'restOfOriginal':
        return path(
          state,
          v.originalLeftInWells,
          `${v.originalLeftInWells} of the original blue remains in the wells after the brush draw.`,
        );
      case 'lostSlipPurchase': {
        const lost = blueRuns({ first, delivered: false }).map(rationals);
        const lostValues = [...new Set(lost.map((item) => item.orderedFresh))];
        return path(
          state,
          lostValues.length === 1 ? lostValues[0] : null,
          lostValues.length === 1
            ? `If the slip were lost, the well reading would produce an order of ${lostValues[0]} fresh blue.`
            : `If delivery were unknown, losing the slip leaves these possible fresh-blue orders: ${
              lostValues.join(', ')
            }.`,
          [{
            relation: 'Counterfactual: use the final well-17 reading after losing the slip.',
            conditions: wellConditions(first, false),
            source: wellRecord,
          }],
        );
      }
      case 'delivery':
        if (delivered === null) {
          return path(
            state,
            null,
            'The palette and intermediate reading do not record whether the slip reached the hand.',
          );
        }
        return path(
          state,
          delivered,
          delivered
            ? 'The delivery record says the slip reached the hand.'
            : 'The delivery record says the slip was lost.',
        );
      default:
        throw new RangeError('Unknown question');
    }
  };
  return states.flatMap((state) => {
    const v = rationals(state);
    if (reading === 'heldBlue' || reading === 'blue') return answerFor(state, v);
    if (reading === 'orderedBlue') return answerFor(state, v);
    if (reading === 'that') {
      if (['sameColour', 'sameSupply', 'delivery'].includes(question)) return answerFor(state, v);
      return [{
        edges: edges(state),
        value: null,
        english:
          '“That blue” can refer to the colour or to a particular supply; ask which relation is intended.',
      }];
    }
    if (reading === 'more' && ['purchase', 'more', 'lostSlipPurchase'].includes(question)) {
      return answerFor(state, v);
    }
    if (reading === 'restCapacity' && ['purchase', 'restOfIt'].includes(question)) return answerFor(state, v);
    if (reading === 'restOriginal' && question === 'restOfOriginal') return answerFor(state, v);
    return [{
      edges: edges(state),
      value: null,
      english: `The ${reading} reading does not settle the question “${question}”.`,
    }];
  });
}

export const bluePassage = {
  version: 'blue/1 · wells.js',
  passage: 'The brush still held a little of the blue we brought over. We ordered more of that blue.',
  words: {
    heldBlue: { text: 'blue (already on the brush)', readings: ['heldBlue'] },
    orderedBlue: { text: 'blue (in the order)', readings: ['orderedBlue'] },
    blue: { text: 'blue', readings: ['heldBlue', 'orderedBlue'] },
    that: { text: 'that', readings: ['that'] },
    more: { text: 'more', readings: ['more'] },
    rest: { text: 'the rest of it', readings: ['restCapacity', 'restOriginal'] },
  },
  readings: {
    heldBlue: 'Blue carried from well 4 onto the brush',
    orderedBlue: 'Blue supplied fresh to fill the brush',
    that: 'Reference to colour identity or material supply',
    more: 'The fresh-stock purchase',
    restCapacity: 'The remaining quarter of the brush charge',
    restOriginal: 'The original blue still in the wells after the draw',
  },
  questions: {
    fromFour: 'How much blue on the brush came from well 4?',
    freshOnBrush: 'How much blue on the brush came from fresh stock?',
    sameColour: 'Is the ordered blue the same named colour?',
    sameSupply: 'Did both blues come from the same material supply?',
    freshOrderFromFour: 'How much of the fresh order came out of well 4?',
    purchase: 'How much fresh blue was ordered?',
    more: 'Was any fresh blue ordered?',
    restOfIt: 'How was the remaining quarter filled?',
    restOfOriginal: 'How much of the original blue remains in the wells?',
    lostSlipPurchase: 'What would be ordered if the slip were lost?',
    delivery: 'Does the record establish that the slip was delivered?',
  },
  trace(reading, query) {
    return blueTrace(reading, query);
  },
};
