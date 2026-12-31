import { deal } from './deals.js';
import { sub } from './rational.js';

export function mountDeals(section) {
  section.innerHTML = `
    <div class="tag">VI</div>
    <h2>The eighth studio</h2>
    <p>Give each studio clean supplies and a blank card. Take just the two moves
    from the first sheet. Leave out the exchange. Always draw ¾ from seventeen.</p>
    <div class="controls">
      <label>Studios <select name="studios">
        <option value="17">8 · read 17</option>
        <option value="19">8 · read 19</option>
        <option value="17,19">16 · read 17 or 19</option>
        <option value="4,4">16 · always read 4</option>
      </select></label>
      <label>Count <select name="blue">
        <option value="all">All blue</option>
        <option value="original">Original blue from 4</option>
        <option value="fresh">Fresh blue</option>
      </select></label>
      <label>Cover <select name="cover"></select></label>
    </div>
    <table aria-label="How to read a studio">
      <thead><tr><th>Letter</th><th>A</th><th>B</th></tr></thead>
      <tbody>
        <tr><th>1 · Moves</th><td></td><td></td></tr>
        <tr><th>2 · Slip</th><td>Keep</td><td>Discard</td></tr>
        <tr><th>3 · Brush</th><td>Empty onto card</td><td>Hold the paint</td></tr>
        <tr><th>4 · Read halfway</th><td></td><td></td></tr>
      </tbody>
    </table>
    <div class="small">The slip gives a fraction of blue. Use it to mix the last ¼ from fresh stock.
    Lose it and you use the final fraction in seventeen. The card shows an amount of blue in measures.</div>
    <p>Deal by the number of Bs. Can you switch one letter and stay in the same packet?</p>
    <div class="packets"></div>
    <div class="small">Cross out the same letter position on every card.
    Pair each card with its twin across the table. Any effect that ignores that
    position cancels in the even sum minus the odd sum.</div>
    <p class="guess"></p>
    <button type="button">Reveal</button>
    <div role="status"></div>
    <p><a href="../studies/eighth.html">Deal the paintings at the foot of the rock →</a></p>`;

  const find = (selector) => section.querySelector(selector);
  const studios = find('[name=studios]');
  const blue = find('[name=blue]');
  const cover = find('[name=cover]');
  const key = find('tbody').rows;
  const reveal = find('button');
  let moves = [13, 15];
  let shown = false;

  function render() {
    const reads = studios.value.split(',').map(Number);
    const size = reads.length + 2;
    const withheld = cover.value.padEnd(size, 'A').slice(0, size);
    const accounts = deal({ moves, reads, withheld });
    const { rows } = accounts;
    const field = blue.value;
    const book = accounts[field];
    const even = rows.filter((row) => row.even);
    const odd = rows.filter((row) => !row.even);
    const others = rows.filter((row) => row.id !== withheld && row[field].n !== 0n);
    const coveredEven = even.some((row) => row.id === withheld);

    cover.replaceChildren(...rows.map(({ id }) => new Option(id, id, false, id === withheld)));
    key[0].cells[1].textContent = moves.join(' then ');
    key[0].cells[2].textContent = [...moves].reverse().join(' then ');
    key[3].hidden = reads.length === 1;
    key[3].cells[1].textContent = reads[0];
    key[3].cells[2].textContent = reads[1] ?? '';

    function card(row) {
      const covered = !shown && row.id === withheld;
      return `<th>${row.id}</th><td>${row.reading}</td><td>${covered ? '?' : row[field]}</td>`;
    }
    find('.packets').innerHTML = `
      <table>
        <thead>
          <tr><th colspan="3">+ Even Bs</th><th colspan="3">− Odd Bs</th></tr>
          <tr>${'<th>Studio</th><th>Slip</th><th>Card</th>'.repeat(2)}</tr>
        </thead>
        <tbody>${even.map((row, i) => `<tr>${card(row)}${card(odd[i])}</tr>`).join('')}</tbody>
        ${
      shown
        ? `<tfoot><tr><th>Mean</th><td colspan="2">${book.even}</td>
          <th>Mean</th><td colspan="2">${book.odd}</td></tr></tfoot>`
        : ''
    }
      </table>`;
    const terms = others.map((row) => {
      const minus = row.even === coveredEven;
      return `<span>${minus ? '−' : '+'} ${row[field]} (${row.id})</span>`;
    });
    find('.guess').innerHTML = `If the sums balance, ${withheld} must carry
      <strong>${book.prediction}</strong>.
      <span class="small">Add the cards opposite ${withheld} and subtract the rest of its own packet. Skip zeros.
      ${terms.length ? terms.join(' ') : 'Every uncovered card gives zero.'}</span>`;
    reveal.textContent = (shown ? 'Cover ' : 'Reveal ') + withheld;
    find('[role=status]').innerHTML = shown
      ? `<p>${withheld} carries <strong>${book.actual}</strong>.
         Actual minus prediction is ${sub(book.actual, book.prediction)}.</p>
         <div class="small">Even sum − odd sum = ${book.sum}.
         Divide by ${even.length} cards per packet. Even mean − odd mean = <strong>${book.gap}</strong>.</div>`
      : '';
  }

  function reset() {
    shown = false;
    render();
  }
  studios.onchange = cover.onchange = reset;
  blue.onchange = render;
  reveal.onclick = () => {
    shown = !shown;
    render();
  };
  render();
  return (steps) => {
    moves = steps;
    reset();
  };
}
