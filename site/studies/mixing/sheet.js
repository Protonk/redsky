import { blue, fraction, run, start } from './wells.js';
import { sub } from './rational.js';

const byId = (id) => document.getElementById(id);
const fmt = (x) => x.toString();
const same = (a, b) => ['volume', 'original', 'fresh'].every((k) => fmt(a[k]) === fmt(b[k]));
const picked = { well: 4 };

function actions(moves, readWell, delivery, exchange, card) {
  const a = [{ move: moves[0] }];
  if (exchange) a.push({ exchange: [17, 19] });
  if (delivery !== 'unseen') a.push({ read: readWell });
  a.push({ move: moves[1] });
  if (delivery !== 'unseen') a.push({ deliver: delivery === 'delivered' });
  a.push({ draw: 17, amount: '3/4' }, { order: 17 }, { card });
  return a;
}
function paletteState(moves, readWell, delivery, exchange) {
  const sequence = actions(moves, readWell, delivery, exchange, false);
  return run(start(), sequence.slice(0, sequence.findIndex((step) => 'draw' in step)));
}
function agree(a, b) {
  const left = [...a.wells, a.stocks.blue, a.stocks.clear, a.brush, a.card, a.rag];
  const right = [...b.wells, b.stocks.blue, b.stocks.clear, b.brush, b.card, b.rag];
  return left.every((x, i) => same(x, right[i]));
}
function routeText(state, well) {
  const found = state.paths.filter((p) => p.origin === 4 && p.place === well && p.original.n > 0n);
  return found.length
    ? found.map((p) => `${p.word || 'stay'} → ${well} (${fmt(p.original)} measure)`).join(' · ')
    : `No original blue from well 4 ends at ${well}.`;
}
function clippedMove(input) {
  const n = Number(input.value);
  if (!Number.isInteger(n) || n < 0 || n > 23) {
    input.value = String(Math.max(0, Math.min(23, Math.round(Number.isFinite(n) ? n : 0))));
  }
  return Number(input.value);
}

export function mountSheet(onMoves = () => {}) {
  const first = byId('first'), second = byId('second'), wells = byId('wells'), buttons = [];
  let lastMoves = '';
  for (let i = 0; i < 24; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'well';
    b.setAttribute('aria-pressed', String(i === picked.well));
    b.innerHTML =
      `<span class="well-num">${i}</span><span class="well-frac">1</span><span class="fill"><i></i></span>`;
    b.addEventListener('click', () => {
      picked.well = i;
      render();
    });
    wells.append(b);
    buttons.push(b);
  }
  function readArgs() {
    return {
      moves: [clippedMove(first), clippedMove(second)],
      readWell: Number(byId('readWell').value),
      delivery: byId('delivery').value,
      exchange: byId('exchange').checked,
      card: byId('toCard').checked,
    };
  }
  function renderPalette(state) {
    buttons.forEach((b, i) => {
      const x = state.wells[i];
      b.setAttribute('aria-pressed', String(i === picked.well));
      b.setAttribute('aria-label', `Well ${i}: ${fmt(x.original)} original blue in ${fmt(x.volume)} measure`);
      b.querySelector('.well-frac').textContent = fmt(fraction(x));
      b.querySelector('.well-frac').classList.toggle('on-blue', x.original.n > 0n);
      b.querySelector('.fill').style.height = `${Number(x.original.n) / Number(x.original.d) * 100}%`;
    });
    const x = state.wells[picked.well];
    byId('selected-name').textContent = `Well ${picked.well}`;
    byId('selected-blue').textContent = fmt(blue(x));
    byId('selected-volume').textContent = fmt(x.volume);
    byId('selected-original').textContent = fmt(x.original);
    byId('selected-fresh').textContent = fmt(x.fresh);
    byId('selected-fraction').textContent = fmt(fraction(x));
    byId('selected-route').textContent = routeText(state, picked.well);
    byId('phase').textContent = byId('exchange').checked
      ? 'After exchange and both moves'
      : 'After both moves';
  }
  function renderComparison(v) {
    const on = byId('compare').getAttribute('aria-pressed') === 'true', panel = byId('comparison-panel');
    panel.hidden = !on;
    if (!on) return;
    const [a, b] = v.moves,
      x = paletteState([a, b], v.readWell, v.delivery, v.exchange),
      y = paletteState([b, a], v.readWell, v.delivery, v.exchange);
    const equal = x.wells.every((q, i) => same(q, y.wells[i]));
    const paths = (s) =>
      s.paths.filter((p) => p.origin === 4 && p.word.length === 2).map((p) => `${p.word} → ${p.place}`).join(
        ' · ',
      );
    byId('comparison-title').textContent = v.exchange
      ? (equal ? 'Exchange, same ending' : 'Exchange changes the ending')
      : (equal ? 'Same ending, two walks' : 'Different endings');
    byId('comparison-copy').textContent = `Before drawing, the palettes ${equal ? 'agree' : 'differ'}. ` +
      (x.reading
        ? `Dido read ${x.reading.fraction} in well ${v.readWell} in the first run and ${y.reading.fraction} in the second.`
        : 'Nobody looked halfway through.');
    const places = (s) =>
      s.wells.map((q, i) => q.original.n ? `${i}: ${fmt(q.original)}` : '').filter(Boolean).join(' · ');
    byId('comparison-cards').innerHTML =
      `<div class="compare-card"><strong>${a} then ${b}</strong>Pre-draw original blue: ${
        places(x)
      }<br>Four paths: ${
        paths(x)
      }</div><div class="compare-card"><strong>${b} then ${a}</strong>Pre-draw original blue: ${
        places(y)
      }<br>Four paths: ${paths(y)}</div>`;
  }
  function renderJourney(s, palette, v) {
    const { moves, readWell, delivery, exchange, card } = v;
    const slip = palette.reading?.fraction;
    const charge = card ? s.card : s.brush;
    const final = palette.wells[17],
      original = charge.original,
      fresh = s.order.fresh,
      clear = sub(s.order.volume, fresh),
      route = routeText(palette, 17);
    byId('reading').textContent = delivery === 'unseen'
      ? `No halfway reading is available to the hand. The final fraction at 17 is ${fmt(fraction(final))}.`
      : `Between moves, well ${readWell} read ${fmt(slip)} blue. ${
        delivery === 'delivered' ? 'The slip reached the hand.' : 'The slip was lost.'
      } The final fraction at 17 is ${fmt(fraction(final))}.`;
    byId('move-story').textContent = `${moves[0]} places, then ${moves[1]}.${
      exchange ? ' Exchange 17 and 19 just after the first move, before any reading.' : ''
    } A path word records whether each quarter stayed (0) or moved (1).`;
    byId('read-story').textContent = delivery === 'unseen'
      ? `No reading was available, so the hand uses the final fraction at 17: ${fmt(fraction(final))}.`
      : `Well ${readWell} read ${fmt(slip)} between moves. ${
        delivery === 'delivered'
          ? 'That slip sets the fresh recipe.'
          : 'Without the slip, the final fraction at 17 sets the recipe.'
      }`;
    byId('draw-story').textContent = `Draw ¾ of a measure from well 17. The brush takes ¾ × ${
      fraction(final)
    } = ${original} measure of the original blue.`;
    byId('order-story').textContent =
      `There is room for ${s.order.volume} measure. Use ${s.order.fraction} blue in this last part.`;
    byId('brush-value').textContent = fmt(original);
    byId('stock-volume').textContent = fmt(s.order.volume);
    byId('fresh-blue').textContent = fmt(fresh);
    byId('fresh-clear').textContent = fmt(clear);
    byId('finish-story').textContent = card ? 'The brush is empty.' : 'The card is still clean.';
    byId('card-total').textContent = `Total blue on ${card ? 'card' : 'brush'} · ${
      blue(charge)
    } (${original} original + ${fresh} fresh)`;
    byId('route-note').textContent =
      `Read from left to right. A zero stays and a one moves. Before the draw at 17, the book says “${route}”`;
  }
  function render() {
    const v = readArgs(), moveKey = v.moves.join(',');
    if (moveKey !== lastMoves) {
      lastMoves = moveKey;
      onMoves(v.moves.slice());
    }
    const current = actions(v.moves, v.readWell, v.delivery, v.exchange, v.card);
    const transport = run(start(), current, 'transport'),
      paths = run(start(), current, 'paths'),
      ok = agree(transport, paths);
    const palette = paletteState(v.moves, v.readWell, v.delivery, v.exchange);
    byId('parity').textContent = ok
      ? 'Transport and path accounts agree exactly.'
      : 'The two exact accounts differ; inspect this sitting.';
    byId('parity').classList.toggle('bad', !ok);
    renderPalette(palette);
    renderJourney(transport, palette, v);
    renderComparison(v);
  }
  function setMoves(a, b) {
    first.value = String(a);
    second.value = String(b);
    render();
  }
  first.addEventListener('input', render);
  second.addEventListener('input', render);
  byId('reverse').addEventListener('click', () => setMoves(Number(second.value), Number(first.value)));
  byId('compare').addEventListener('click', (e) => {
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Hide comparison' : 'Compare both orders';
    render();
  });
  ['readWell', 'delivery', 'exchange', 'toCard'].forEach((id) => byId(id).addEventListener('change', render));
  render();
}
