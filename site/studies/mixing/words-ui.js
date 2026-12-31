import { ask, beach, bluePassage, blueRuns } from './words.js';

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
    const href = source.startsWith('https:') ? source : './mixing/' + source.split('/').pop();
    return `<li>${relation} <span class="small">${conditions} <a href="${href}">Source ↗</a></span></li>`;
  }).join('');
}

function showAnswer(desk, graph, query) {
  const { status, paths } = ask(graph, query);
  const runs = query.question === 'more' ? blueRuns(query) : [];
  const answers = paths.map((path, i) => {
    const label = paths.length > 1 ? (i === 0 ? 'Slip arrived' : 'Slip lost') : verdict[status];
    const amount = runs.length
      ? `${runs[i].order.fresh} fresh blue`
      : query.question === 'crown' && path.value !== null
      ? path.value + '%'
      : '';
    return `<div>
      <strong>${label}</strong> ${amount}
      <p>${path.english}</p>
      <details><summary>Follow the evidence</summary><ol>${evidence(path.edges)}</ol></details>
    </div>`;
  });
  desk.querySelector('[role=status]').innerHTML = `
    ${paths.length > 1 ? `<strong>${verdict[status]}</strong>` : ''}
    <div class="${paths.length > 1 ? 'grid' : ''}">${answers.join('')}</div>`;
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

export function mountWords(section) {
  section.innerHTML = `
    <div class="tag">Graphs of words</div>
    <h2>More of that blue</h2>
    <article></article>
    <article></article>`;
  palette(section.querySelector('article'));
  picture(section.lastElementChild);
}
