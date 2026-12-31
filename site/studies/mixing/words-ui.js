import { ask, beach, bluePassage, blueRuns } from './words.js';
import { another, trialNote } from './another.js';

const questions = {
  heldBlue: ['fromFour'],
  orderedBlue: ['freshOrderFromFour', 'purchase'],
  that: ['sameColour', 'sameSupply', 'delivery'],
  more: ['more', 'purchase', 'lostSlipPurchase'],
  rest: ['restOfIt', 'restOfOriginal'],
};

const verdict = {
  answered: 'Settled',
  alternatives: 'Two answers fit',
  contradiction: 'The order contradicts “more”',
  open: 'Open',
};

function evidence(edges) {
  return edges.map(({ relation, conditions, source }) => {
    const href = source.startsWith('https:')
      ? source
      : source.startsWith('docs/')
      ? `https://github.com/Protonk/redsky/blob/main/${source}`
      : source === 'MIXING-WORKSHOP-PLAN.md'
      ? `https://github.com/Protonk/redsky/blob/main/${source}`
      : source.includes('/')
      ? './mixing/' + source.split('/').pop()
      : null;
    const label = source === 'Robo Ludens, RED-SKY.md' ? 'Editors at Robo Ludens · RED-SKY.md' : 'Source ↗';
    return `<li>${relation} <span class="small">${conditions}${
      href ? ` <a href="${href}">${label}</a>` : ` <span class="source">${label}</span>`
    }</span></li>`;
  }).join('');
}

function showAnswer(desk, graph, query) {
  const { status, paths } = ask(graph, query);
  const runs = query.question === 'more' ? blueRuns(query) : [];
  const cards = graph === another
    ? [...new Set(paths.map((path) => path.reading))].map((id) => paths.filter((path) => path.reading === id))
    : paths.map((path) => [path]);
  const answers = cards.map((group, i) => {
    const [path] = group;
    const label = graph === another
      ? graph.readings[path.reading]
      : paths.length > 1
      ? graph === bluePassage ? (i === 0 ? 'Slip arrived' : 'Slip lost') : graph.readings[path.reading]
      : verdict[status];
    const amount = runs.length
      ? `${runs[i].order.fresh} fresh blue`
      : query.question === 'crown' && path.value !== null
      ? path.value + '%'
      : '';
    return `<div>
      <strong>${label}</strong> ${amount}
      ${group.map((item) => `<p>${item.english}</p>`).join('')}
      <details><summary>Follow the evidence</summary><ol>${
      evidence([...new Set(group.flatMap((item) => item.edges))])
    }</ol></details>
    </div>`;
  });
  desk.querySelector('[role=status]').innerHTML = `
    ${graph !== another && paths.length > 1 ? `<strong>${verdict[status]}</strong>` : ''}
    <div class="${cards.length > 1 ? 'grid' : ''}">${answers.join('')}</div>`;
}

function point(desk, initial, change) {
  const buttons = desk.querySelectorAll('button[data-word]');
  function choose(word) {
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.word === word);
    change(word);
  }
  for (const button of buttons) button.onclick = () => choose(button.dataset.word);
  choose(initial);
  return choose;
}

function palette(desk) {
  desk.innerHTML = `
    <p>Try a fresh run of the <a href="#sheet">first sheet</a>. Read seventeen halfway,
    draw ¾ there at the end. Point to a word. Can we still say “more” with fifteen first?</p>
    <p class="passage">The brush still held a little of the <button data-word="heldBlue" aria-label="blue on the brush">blue</button>
    we brought over. We ordered <span><button data-word="more">more</button> of
    <button data-word="that">that</button> <button data-word="orderedBlue" aria-label="blue in the order">blue</button></span><button data-word="rest" hidden>the rest of it</button>.</p>
    <div class="controls">
      <label>Moves <select name="first"><option value="13">13 then 15</option><option value="15">15 then 13</option></select></label>
      <label>Slip <select name="slip"><option value="yes">Arrived</option><option value="no">Lost</option><option value="unknown">Delivery unknown</option></select></label>
      <button class="edit">Write “the rest of it”</button>
    </div>
    <p class="small"></p>
    <label class="ask">Ask <select name="blueQuestion"></select></label>
    <div role="status"></div>`;
  const moves = desk.querySelector('[name=first]');
  const slip = desk.querySelector('[name=slip]');
  const question = desk.querySelector('[name=blueQuestion]');
  const edit = desk.querySelector('.edit');
  const rest = desk.querySelector('[data-word=rest]');
  let word;
  function answer() {
    const reading = word === 'rest' ? bluePassage.words.rest.readings[question.selectedIndex] : undefined;
    const first = Number(moves.value);
    const delivered = { yes: true, no: false, unknown: null }[slip.value];
    const [run] = blueRuns({ first, delivered });
    desk.querySelector('.small').textContent =
      `The slip says ${run.reading.fraction} blue. Lose it and the hand uses the final blue fraction at seventeen, ¼.`;
    showAnswer(desk, bluePassage, {
      word,
      reading,
      question: question.value,
      claim: question.value === 'more' ? true : undefined,
      first,
      delivered,
    });
  }
  const choose = point(desk, 'more', (next) => {
    word = next;
    question.replaceChildren(...questions[word].map((key) => new Option(bluePassage.questions[key], key)));
    answer();
  });
  edit.onclick = () => {
    rest.hidden = !rest.hidden;
    desk.querySelector('.passage span').hidden = !rest.hidden;
    edit.textContent = rest.hidden ? 'Write “the rest of it”' : 'Write “more of that blue”';
    choose(rest.hidden ? 'more' : 'rest');
  };
  desk.onchange = answer;
}

function picture(desk) {
  desk.innerHTML = `
    <h3>Leaving the beach out</h3>
    <a href="${
    beach.trace('return', { question: 'crown' })[0].edges[0].source
  }">Monkey’s birthday · the sand experiment ↗</a>
    <p class="passage">${
    beach.passage.replace(beach.words.cut.text, '<button data-word="cut">$&</button>').replace(
      /\bit\b/,
      '<button data-word="it">$&</button>',
    )
  }</p>
    <div class="small"></div>
    <div class="controls">${
    Object.entries(beach.readings).map(([id, label]) => `<button data-reading="${id}">${label}</button>`)
      .join('')
  }</div>
    <label class="ask">Ask <select name="lightQuestion"></select></label>
    <div role="status"></div>`;
  const question = desk.querySelector('select');
  for (const [key, label] of Object.entries(beach.questions)) question.add(new Option(label, key));
  question.value = 'crown';
  const operations = desk.querySelectorAll('[data-reading]');
  let reading = 'return';
  let word;
  function answer() {
    for (const button of operations) button.setAttribute('aria-pressed', button.dataset.reading === reading);
    desk.querySelector('.small').textContent = word === 'cut'
      ? 'Try each cut. Which one leaves the sand in view?'
      : reading === 'crop'
      ? '“It” reaches back to the beach outside the frame.'
      : '“It” reaches back to light the sand sent into the crown.';
    showAnswer(desk, beach, { word, reading, question: question.value });
  }
  for (const button of operations) {
    button.onclick = () => {
      reading = button.dataset.reading;
      answer();
    };
  }
  question.onchange = answer;
  point(desk, 'cut', (next) => {
    word = next;
    answer();
  });
}

function anotherInch(desk) {
  desk.id = 'another-inch';
  desk.innerHTML = `
    <h3>Another inch</h3>
    <p class="intro">Two leaves and captions from the editors at Robo Ludens. Choose an underlined word. Try changing the moves or the fate of the slip.</p>
    <div class="leaf-picker" role="group" aria-label="Printed leaf">
      <button type="button" data-leaf="I" aria-pressed="true">Leaf I · slip arrived</button>
      <button type="button" data-leaf="II" aria-pressed="false">Leaf II · slip lost · both orders</button>
    </div>
    <div class="passage another-passage"></div>
    <div class="controls another-controls">
      <label>Trial order <select name="anotherFirst"><option value="">Both orders</option><option value="13" selected>13, then 15</option><option value="15">15, then 13</option></select></label>
      <label>Trial slip <select name="anotherSlip"><option value="yes">Arrived</option><option value="no">Lost</option></select></label>
    </div>
    <p class="small trial-note"></p>
    <label class="ask">Ask <select name="anotherQuestion"></select></label>
    <label class="ask">Reading <select name="anotherReading"></select></label>
    <div role="status" aria-live="polite"></div>`;
  const passage = desk.querySelector('.another-passage');
  const first = desk.querySelector('[name=anotherFirst]');
  const slip = desk.querySelector('[name=anotherSlip]');
  const question = desk.querySelector('[name=anotherQuestion]');
  const reading = desk.querySelector('[name=anotherReading]');
  const buttons = desk.querySelectorAll('[data-leaf]');
  let leaf = 'I', word = 'same';
  function render() {
    const data = another.leaves[leaf];
    passage.classList.toggle('short-cut', leaf === 'I');
    const available = ['same', 'please', 'inch', ...(data.caption.includes('by then') ? ['byThen'] : [])];
    if (!available.includes(word)) word = 'same';
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.leaf === leaf);
    const oldQuestion = question.value;
    const oldReading = reading.value;
    const short = leaf === 'I';
    const alt = short
      ? 'The upper trees and foliage at the right edge of the cut.'
      : 'Below the trees a little stone casts its shadow on the beach.';
    const plate = `<figure>
      <div class="paper-cut"><img src="./plates/grove-180-oil.jpg" width="640" height="420" alt="${alt}"></div>
      <figcaption class="small">Monkey’s birthday · oil at three minutes · upper ${
      short ? 'two' : 'three'
    } inches
        <a href="https://github.com/Protonk/redsky/blob/1834947cfb48c893ae82d7cf0d922d44c6ce5ad0/docs/stills/return/grove-180-oil.jpg">Full plate ↗</a>
      </figcaption>
    </figure>`;
    passage.innerHTML = `<p>${data.passage}</p>${plate}<p>${data.caption}</p>`
      .replace(
        'same, please.',
        '<button data-word="same">same</button>, <button data-word="please">please</button>.',
      )
      .replace('by then.', '<button data-word="byThen">by then</button>.')
      .replace(/\binch\b/, '<button data-word="inch">inch</button>');
    const wordButtons = passage.querySelectorAll('[data-word]');
    for (const button of wordButtons) button.setAttribute('aria-pressed', button.dataset.word === word);
    const questionIds = another.words[word].questions;
    question.replaceChildren(...questionIds.map((id) => new Option(another.questions[id], id)));
    question.value = questionIds.includes(oldQuestion) ? oldQuestion : questionIds[0];
    const readingIds = another.words[word].readings;
    reading.replaceChildren(
      new Option('All readings', ''),
      ...readingIds.map((id) => new Option(another.readings[id], id)),
    );
    reading.closest('label').hidden = readingIds.length === 1;
    reading.value = readingIds.includes(oldReading) ? oldReading : '';
    const trial = {
      leaf,
      first: first.value === '' ? null : Number(first.value),
      delivered: slip.value === 'yes',
    };
    desk.querySelector('.trial-note').textContent = trialNote(trial);
    showAnswer(desk, another, {
      ...trial,
      word,
      reading: reading.value || undefined,
      question: question.value,
    });
    for (const button of wordButtons) {
      button.onclick = () => {
        word = button.dataset.word;
        render();
      };
    }
  }
  for (const button of buttons) {
    button.onclick = () => {
      leaf = button.dataset.leaf;
      first.value = another.leaves[leaf].first === null ? '' : another.leaves[leaf].first;
      slip.value = another.leaves[leaf].delivered ? 'yes' : 'no';
      render();
    };
  }
  first.onchange = render;
  slip.onchange = render;
  question.onchange = render;
  reading.onchange = render;
  render();
}

export function mountWords(section) {
  section.innerHTML = `
    <div class="tag">Graphs of words</div>
    <h2>More of that blue</h2>
    <p class="desk-link"><a href="#another-inch">Continue to Another inch ↓</a></p>
    <article></article>
    <article></article>
    <article></article>`;
  palette(section.querySelector('article'));
  picture(section.querySelectorAll('article')[1]);
  anotherInch(section.lastElementChild);
}
