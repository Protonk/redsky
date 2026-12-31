import { run, start } from './wells.js';
import { add, q, sub } from './rational.js';

// A reading proposes a path. Only the evidence at its end can settle a claim.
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
  let status = 'answered';
  if (paths.some((path) => path.status === 'open')) status = 'open';
  else if (paths.every((path) => path.status === 'contradiction')) status = 'contradiction';
  else if (paths.some((path) => path.value !== paths[0].value)) status = 'alternatives';
  return { status, paths };
}

const record = 'https://github.com/Protonk/redsky/blob/b508c14/docs/return.md#how-much-came-from-the-sand';
const crop = {
  relation: 'The frame excludes the open beach and retains the upper crown.',
  conditions:
    'Copy a rectangle from the finished plate pixel for pixel, before rescaling or further processing.',
  source:
    'https://github.com/Protonk/paddlewheel/blob/main/history/MIXING-WORKSHOP-PLAN.md#leaving-the-beach-out',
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
function orderEvidence({ delivered, order }, unknown) {
  const event = delivered ? 'The slip reached the hand' : 'The slip was lost';
  const source = delivered ? 'the slip' : 'the final reading at well 17';
  return {
    relation: unknown ? `Suppose ${event.toLowerCase()}.` : `${event}.`,
    conditions: `The hand used ${source} (${order.fraction} blue) and ordered ${order.fresh} blue and ${
      sub(order.volume, order.fresh)
    } clear.`,
    source: wellRecord,
  };
}

function blueTrace(reading, { question, first = 13, delivered = true }) {
  const states = blueRuns({ first, delivered });
  return states.map((state) => {
    const { brush, order } = state;
    const carried = state.paths.find((path) => path.origin === 4 && path.place === 'brush');
    const edges = [
      {
        relation: `We moved ${first} places and read ${state.reading.fraction} blue at well 17.`,
        conditions: 'Each of the 24 wells held one measure. All the blue started in well 4.',
        source: wellRecord,
      },
      {
        relation: `After the move of ${28 - first} places we drew 3/4 of a measure from well 17.`,
        conditions:
          `Follow ${carried.word} from well 4. A 1 moves half along and a 0 leaves half behind. The draw carried ${carried.volume} of blue onto the brush.`,
        source: wellRecord,
      },
      orderEvidence(state, delivered === null),
    ];
    function answer(value, english) {
      return { edges, value, english };
    }
    const purchase = order.fresh.n
      ? `We ordered ${order.fresh} of a measure of fresh blue.`
      : 'We ordered only clear medium.';
    switch (reading) {
      case 'heldBlue':
        if (question === 'fromFour') {
          return answer(
            String(brush.original),
            `The draw brought ${brush.original} of a measure of blue from well 4.`,
          );
        }
        if (question === 'freshOnBrush') return answer('0', 'The draw from seventeen carried no fresh blue.');
        break;
      case 'orderedBlue':
        if (question === 'fromFour' || question === 'freshOrderFromFour') {
          return answer(String(order.original), 'The order drew nothing from well 4.');
        }
        if (question === 'freshOnBrush' || question === 'purchase') {
          return answer(String(order.fresh), purchase);
        }
        break;
      case 'that':
        if (question === 'delivery') {
          if (delivered === null) return answer(null, 'We have the reading but no record of delivery.');
          return answer(delivered, delivered ? 'The slip reached the hand.' : 'The slip was lost.');
        }
        if (question === 'sameColour' || question === 'sameSupply') {
          if (!order.fresh.n) {
            return answer(null, 'We ordered only clear medium. We have just one blue to compare.');
          }
          return question === 'sameColour'
            ? answer(true, 'We call both portions blue.')
            : answer(false, 'The first blue came from well 4. We bought the second from stock.');
        }
        break;
      case 'more':
        if (question === 'lostSlipPurchase') {
          const lost = state.delivered ? blueRuns({ first, delivered: false })[0] : state;
          if (state.delivered) edges.push(orderEvidence(lost, true));
          return answer(
            String(lost.order.fresh),
            `If the slip were lost, we would order ${lost.order.fresh} of a measure of fresh blue.`,
          );
        }
        if (question === 'more') return answer(Boolean(order.fresh.n), purchase);
        if (question === 'purchase') return answer(String(order.fresh), purchase);
        break;
      case 'restCapacity':
        if (question === 'restOfIt' || question === 'purchase') {
          return answer(
            String(order.fresh),
            `We filled the last quarter with ${order.fresh} blue and ${
              sub(order.volume, order.fresh)
            } clear medium.`,
          );
        }
        break;
      case 'restOriginal':
        if (question === 'restOfOriginal') {
          const left = state.wells.reduce((sum, well) => add(sum, well.original), q(0));
          return answer(String(left), `${left} of the original blue remains in the wells after the draw.`);
        }
        break;
    }
    return answer(null, `${bluePassage.readings[reading]} leaves this question open.`);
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
    that: 'The word “that”',
    more: 'The fresh-stock purchase',
    restCapacity: 'The remaining quarter of the brush charge',
    restOriginal: 'The original blue still in the wells after the draw',
  },
  questions: {
    fromFour: 'How much of this blue came from well 4?',
    freshOnBrush: 'How much of this blue came from fresh stock?',
    sameColour: 'Is the ordered blue the same named colour?',
    sameSupply: 'Did both blues come from the same material supply?',
    freshOrderFromFour: 'How much of the fresh order came out of well 4?',
    purchase: 'How much fresh blue was ordered?',
    more: 'Was any fresh blue ordered?',
    restOfIt: 'How was the remaining quarter filled?',
    restOfOriginal: 'How much of the original blue remains in the wells?',
    lostSlipPurchase: 'What would be ordered if the slip were lost?',
    delivery: 'Did the slip reach the hand?',
  },
  trace: blueTrace,
};
