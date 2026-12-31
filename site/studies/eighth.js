import {
  dates,
  difference,
  measure,
  packets,
  passages,
  predict,
  sign,
  studios,
  sums,
  unpack,
  windowSites,
} from './deal.js';

const get = (id) => document.getElementById(id);
const seat = get('seat'), time = get('date'), omit = get('omit'), look = get('look');
const focus = get('window'), gain = get('gain'), next = get('next'), stage = get('comparison');
const which = get('which'), region = get('region'), history = get('history');
const W = 384, H = 252;
for (const f of dates) {
  time.add(
    new Option(
      f === 0 ? 'At the join' : f === 1 ? '1/15 second' : f === 15 ? '1 second' : f / 15 + ' seconds',
      f,
    ),
  );
}
time.value = '1';
for (const [i, s] of studios.entries()) {
  omit.add(new Option(s, i));
  which.add(new Option(s + ' with either first look', i));
}

function canvas(w = W, h = H) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Prediction and differences remain signed until the last display step.
// Every data array has the origin at the bottom left.
function paint(c, v, { error = false, box, detail = false } = {}) {
  const ctx = c.getContext('2d'), w = c.width, h = c.height;
  const image = ctx.createImageData(w, h), a = image.data;
  const start = detail ? box[0] : 0;
  const scale = Number(gain.value);
  let impossible = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = 3 * (start + y * W + x), p = 4 * ((h - 1 - y) * w + x);
      let bad = false;
      for (let j = 0; j < 3; j++) {
        const value = v[i + j];
        if (!error && (value < 0 || value > 255)) bad = true;
        a[p + j] = error ? 128 + scale * value : value;
      }
      if (bad) {
        a[p] = 255;
        a[p + 1] = 0;
        a[p + 2] = 210;
        impossible++;
      }
      a[p + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  if (box) {
    const x = box[0] % W, y = H - 18 - Math.floor(box[0] / W);
    if (detail) {
      const marker = c.nextElementSibling;
      marker.style.left = 100 * (cursor % W - x) / 30 + '%';
      marker.style.top = 100 * (H - 1 - Math.floor(cursor / W) - y) / 18 + '%';
      return impossible;
    }
    ctx.strokeStyle = '#15242f';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x - .5, y - .5, 31, 19);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - .5, y - .5, 31, 19);
  }
  return impossible;
}

async function fetchBytes(folder, name) {
  const res = await fetch(folder + name + '.bin');
  if (!res.ok) throw Error('No plate');
  const stream = res.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  if (bytes.length !== 3 * W * H) throw Error('Short plate');
  return bytes;
}

function openDeal() {
  const folder = './records/eighth/' + seat.value + '/';
  get('data').href = folder + 'readings.json';
  const held = Number(omit.value), frame = Number(time.value);
  const origins = [0, 1].map((i) => fetchBytes(folder, 'join-' + i));
  const files = new Map();
  function load(i, source) {
    const key = studios[i] + source + '-' + frame;
    if (!files.has(key)) {
      const base = source === 'A' ? origins[i % 2] : load(i, 'A');
      files.set(
        key,
        frame ? Promise.all([fetchBytes(folder, key), base]).then(([v, b]) => unpack(v, b)) : base,
      );
    }
    return files.get(key);
  }
  const order = studios.map((_, i) => i).filter((i) => i !== held).sort((a, b) =>
    sign[held] * (sign[a] - sign[b])
  );
  return { held, frame, order, load, origins, deck: new Array(8) };
}

let deal, box, cursor, mode = 0, plates, busy = false;
const controls = ['seat', 'date', 'omit', 'predict', 'uncover', 'next', 'look', 'reset'];
async function working(operation) {
  if (busy) return;
  busy = true;
  for (const id of controls) get(id).disabled = true;
  get('status').textContent = 'Reading the films…';
  try {
    await operation();
    get('status').textContent = '';
  } catch (e) {
    console.error(e);
    stage.hidden = true;
    get('cards').replaceChildren();
    get('predict').hidden = true;
    get('status').textContent = 'Could not read the films. Reload this page or choose another seat.';
  } finally {
    busy = false;
    for (const id of controls) get(id).disabled = false;
  }
}

function drawCards() {
  const { order, held } = deal;
  const deck = activeDeck();
  const cards = get('cards'), formula = get('formula');
  cards.replaceChildren();
  formula.replaceChildren('Predicted ' + studios[held] + ' = ');
  for (const [n, i] of [...order, held].entries()) {
    const fig = document.createElement('figure'), thumb = canvas();
    const caption = document.createElement('figcaption'), code = document.createElement('strong');
    const plus = sign[i] !== sign[held];
    code.textContent = studios[i];
    caption.append(code, i === held ? (deck[i] ? 'Uncovered' : 'Face down') : plus ? '+ Add' : '− Subtract');
    if (deck[i]) paint(thumb, deck[i]);
    fig.append(thumb, caption);
    cards.append(fig);
    if (i !== held) {
      const term = document.createElement('span');
      term.textContent = (n === 0 ? '' : plus ? '+ ' : '− ') + studios[i];
      formula.append(term, ' ');
    }
  }
}

async function start() {
  stage.hidden = true;
  history.open = false;
  history.hidden = true;
  region.replaceChildren(new Option('Whole film', 0));
  get('dates').replaceChildren();
  get('historyStatus').textContent = '';
  get('predict').hidden = false;
  get('cards').replaceChildren();
  get('formula').replaceChildren();
  get('look').value = 'A';
  which.value = '';
  get('modes').lastElementChild.hidden = true;
  get('modes').hidden = true;
  gain.value = 1;
  focus.replaceChildren();
  for (const [i, [name]] of passages[seat.value].entries()) {
    focus.add(new Option(name, i));
    region.add(new Option(name, 2 * i + 1));
    region.add(new Option('Outside · ' + name, 2 * i + 2));
  }
  chooseBox();
  deal = openDeal();
  const { held, order, origins, deck, load } = deal;
  get('predict').textContent = 'Predict ' + studios[held];
  get('uncover').textContent = 'Uncover ' + studios[held];
  const inputs = await Promise.all(order.map((i) => load(i, 'A')));
  order.forEach((i, n) => deck[i] = inputs[n]);
  deal.axis = difference(...await Promise.all(origins));
  drawCards();
}

function chooseBox() {
  box = windowSites(passages[seat.value][Number(focus.value)]);
  cursor = box[9 * 30 + 15];
}

function predictCard() {
  deal.prediction = predict(deal.held, (i) => deal.deck[i]);
  get('predict').hidden = true;
  get('title').textContent = 'Predicted ' + studios[deal.held];
  get('rule').textContent = 'The arithmetic is complete. The eighth picture is still face down.';
  get('uncover').hidden = false;
  for (const id of ['readout', 'groups', 'focus', 'source']) get(id).hidden = true;
  const target = get('plates'), c = canvas();
  target.className = 'single';
  c.setAttribute('aria-label', 'Prediction from seven studios');
  target.replaceChildren(c);
  get('legend').textContent = gamut(paint(c, deal.prediction));
  stage.hidden = false;
  get('uncover').focus({ preventScroll: true });
  stage.scrollIntoView({ block: 'start' });
}

async function uncover() {
  deal.deck[deal.held] = await deal.load(deal.held, 'A');
  drawCards();
  get('uncover').hidden = true;
  for (const id of ['modes', 'readout', 'focus']) get(id).hidden = false;
  show(0);
  get('modes').firstElementChild.focus({ preventScroll: true });
}

function gamut(count) {
  if (!count) return 'Every predicted colour lies within the RGB range.';
  if (count === 1) return 'One site outside the RGB range appears in pink.';
  return count + ' sites outside the RGB range appear in pink.';
}

function packetsView(both) {
  const films = both ? [...deal.deck, ...deal.other] : activeDeck();
  const groups = get('groups');
  groups.replaceChildren();
  const means = packets(both).map((indices, g) => {
    const line = document.createElement('div'), head = document.createElement('b');
    head.textContent = g ? 'Odd' : 'Even';
    line.append(head);
    if (both) indices.sort((a, b) => a % 8 - b % 8);
    const mean = new Float64Array(W * H * 3);
    for (const i of indices) {
      const label = document.createElement('span');
      const thumb = canvas();
      paint(thumb, films[i]);
      label.append(thumb, studios[i % 8]);
      if (both) {
        const last = document.createElement('i');
        last.textContent = i >= 8 ? 'B' : 'A';
        label.append(last);
      }
      line.append(label);
      const v = films[i];
      for (let k = 0; k < v.length; k++) mean[k] += v[k] / indices.length;
    }
    groups.append(line);
    return mean;
  });
  if (both && which.value) {
    const i = Number(which.value), a = films[i], b = films[i + 8];
    return [a, b, difference(a, b)];
  }
  return [...means, difference(...means)];
}

function activeDeck() {
  return look.value === 'A' ? deal.deck : deal.other;
}

function show(index) {
  mode = index;
  const { held, other } = deal;
  const selected = activeDeck();
  const titles = ['Prediction and painting', 'Two packets', 'Change one impression'];
  const rules = [
    'The uncovered picture minus the prediction. Each count is one step in a stored colour channel.',
    'Count the Bs. Each packet gets every pairing of two origins once. Average its four films, then subtract odd from even.',
    'The last letter gives the first look. A sees the ordinary sea. B sees the held sea set moving again. From look two all get the ordinary light. Each packet has every complete studio once.',
  ];
  get('title').textContent = titles[mode];
  get('rule').textContent = rules[mode] +
    (other && mode !== 2 ? ' All eight took ' + look.value + ' first.' : '');
  for (const button of get('modes').children) {
    button.setAttribute('aria-pressed', Number(button.value) === mode);
  }
  get('groups').hidden = !mode;
  get('source').hidden = mode !== 2;
  next.hidden = !!other;
  next.textContent = mode === 0 ? 'Deal two packets' : 'Change one impression';
  get('again').hidden = !other;
  history.hidden = !other;
  look.parentElement.hidden = mode === 2;
  const labels = mode === 2 && which.value
    ? [studios[which.value] + ' · A first', studios[which.value] + ' · B first', 'A first − B first']
    : mode
    ? ['Even mean', 'Odd mean', 'Even − odd']
    : ['Predicted ' + studios[held], 'Actual ' + studios[held], 'Actual − predicted'];
  const predicted = look.value === 'A' ? deal.prediction : deal.secondPrediction;
  const values = mode
    ? packetsView(mode === 2)
    : [predicted, selected[held], difference(selected[held], predicted)];
  const group = get('plates');
  group.className = '';
  group.replaceChildren();
  plates = values.map((v, i) => {
    const fig = document.createElement('figure'), caption = document.createElement('figcaption');
    const full = canvas(), detail = canvas(30, 18), out = document.createElement('output');
    detail.className = 'detail';
    caption.textContent = labels[i];
    for (const c of [full, detail]) {
      const close = c === detail;
      c.tabIndex = 0;
      c.setAttribute(
        'aria-label',
        labels[i] + (close ? ', detail' : '') + '. Use arrows to move the reading.',
      );
      c.onclick = (e) => {
        const r = c.getBoundingClientRect();
        const x = Math.min(c.width - 1, Math.floor((e.clientX - r.left) * c.width / r.width));
        const y = Math.min(c.height - 1, Math.floor((e.clientY - r.top) * c.height / r.height));
        locate((close ? box[0] : 0) + x + W * (c.height - 1 - y));
      };
      c.onkeydown = (e) => {
        const x = cursor % W;
        const delta =
          { ArrowLeft: x ? -1 : 0, ArrowRight: x < W - 1 ? 1 : 0, ArrowUp: W, ArrowDown: -W }[e.key];
        if (delta === undefined) return;
        e.preventDefault();
        locate(cursor + delta);
      };
    }
    const zoom = document.createElement('div');
    zoom.className = 'zoom';
    zoom.append(detail, document.createElement('span'));
    fig.append(full, caption, zoom, out);
    group.append(fig);
    return { v, full, detail, out };
  });
  refresh();
}

function locate(site) {
  if (site < 0 || site >= W * H) return;
  cursor = site;
  if (!box.includes(site)) {
    const x = Math.min(W - 30, Math.max(0, site % W - 15));
    const y = Math.min(H - 18, Math.max(0, Math.floor(site / W) - 9));
    box = Array.from({ length: 540 }, (_, i) => x + i % 30 + W * (y + Math.floor(i / 30)));
    if (focus.options.length === 3) focus.add(new Option('Your passage', 'custom'));
    focus.value = 'custom';
  }
  refresh();
}

const count = (x) => x === null ? '—' : x.toFixed(3);
function refresh() {
  let impossible = 0;
  for (const [i, { v, full, detail, out }] of plates.entries()) {
    impossible += paint(full, v, { box, error: i === 2 });
    paint(detail, v, { box, error: i === 2, detail: true });
    out.textContent = [...v.subarray(3 * cursor, 3 * cursor + 3)].join('  ·  ');
  }
  get('legend').textContent = (mode ? '' : gamut(impossible) + ' ') +
    'Grey means zero. The difference is shown at ×' + gain.value + '.';
  get('site').textContent = 'Red, green and blue at site (' + cursor % W + ', ' +
    (H - 1 - Math.floor(cursor / W)) + '), counted from the top left.';
  const rows = get('rows'), v = plates[2].v;
  const total = sums(v, deal.axis), local = sums(v, deal.axis, box);
  rows.replaceChildren();
  for (
    const [name, m] of [['Passage', measure(local)], ['Outside', measure(total, local)], [
      'Whole',
      measure(total),
    ]]
  ) {
    const row = rows.insertRow();
    for (const text of [name, ...[m.rms, m.parallel, m.perpendicular, m.axis].map(count)]) {
      row.insertCell().textContent = text;
    }
  }
  let text = mode === 0
    ? 'The error has the same RMS for any of the eight omissions.'
    : mode === 1
    ? 'The packet gap is a quarter of the error for a missing AAA.'
    : 'This gap is one eighth of the difference between the two AAA prediction errors. Drawing the first look independently would give both packets the same sixteen pictures with equal weights.';
  if (mode !== 0) {
    if (mode === 2 && which.value) {
      get('finding').textContent =
        'Same canvas, kit and hand at the join. Only the first look changes. The two copies see the same future from the next exposure onward.';
      return;
    }
    const films = mode === 1 ? activeDeck() : [...deal.deck, ...deal.other];
    const key = mode === 1 ? look.value : 'both';
    deal.matches ??= {};
    deal.matches[key] ??= paired(films);
    text += deal.matches[key]
      ? ' Here the packets match picture for picture.'
      : ' Here the packets cannot be matched picture for picture.';
  }
  get('finding').textContent = text;
}

function paired(films) {
  const [a, b] = packets(films.length === 16);
  for (const i of a) {
    const j = b.findIndex((k) => films[i].every((v, p) => v === films[k][p]));
    if (j < 0) return false;
    b.splice(j, 1);
  }
  return true;
}

function showDates() {
  if (!deal.history) return;
  const body = get('dates'), index = Number(region.value);
  body.replaceChildren();
  for (const { frame, A, B, change } of deal.history) {
    const row = body.insertRow();
    if (frame === deal.frame) row.setAttribute('aria-current', 'true');
    row.insertCell().textContent = frame === 1 ? '1/15' : frame / 15;
    for (const v of [A[index].rms / 4, B[index].rms / 4, change[index].rms / 8]) {
      row.insertCell().textContent = count(v);
    }
  }
}
region.onchange = showDates;
history.ontoggle = async () => {
  if (!history.open || deal.history || !deal.other) return;
  const current = deal, status = get('historyStatus');
  region.value = focus.value === 'custom' ? 0 : 2 * Number(focus.value) + 1;
  status.textContent = 'Reading ten dates…';
  try {
    const response = await fetch(get('data').href);
    if (!response.ok) throw Error('No readings');
    const data = await response.json();
    if (deal !== current) return;
    deal.history = data.history;
    status.textContent = '';
    showDates();
  } catch {
    if (deal === current) status.textContent = 'Could not read the dates. Close and reopen to try again.';
  }
};

for (const c of [seat, time, omit]) c.onchange = () => working(start);
get('predict').onclick = predictCard;
get('uncover').onclick = () => working(uncover);
get('reset').onclick = () => working(start).then(() => seat.focus());
get('modes').onclick = (e) => {
  if (!busy && e.target.tagName === 'BUTTON') show(Number(e.target.value));
};
next.onclick = () =>
  working(async () => {
    if (!mode) show(1);
    else {
      const { order, load, held } = deal;
      const other = new Array(8);
      await Promise.all(order.map(async (i) => other[i] = await load(i, 'B')));
      deal.secondPrediction = predict(held, (i) => other[i]);
      other[held] = await load(held, 'B');
      deal.other = other;
      get('modes').lastElementChild.hidden = false;
      show(2);
    }
    stage.scrollIntoView({ block: 'start' });
  });
look.onchange = () => {
  drawCards();
  show(mode);
};
focus.onchange = () => {
  if (focus.value === 'custom') return;
  if (focus.options.length > 3) focus.remove(3);
  chooseBox();
  refresh();
};
gain.onchange = refresh;
which.onchange = () => show(2);
get('largest').onclick = () => {
  const v = plates[2].v;
  const size = (i) => v[3 * i] ** 2 + v[3 * i + 1] ** 2 + v[3 * i + 2] ** 2;
  locate(box.reduce((best, i) => size(i) > size(best) ? i : best, cursor));
};
get('study').hidden = false;
working(start);
