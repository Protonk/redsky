import { drawdowns, swatch } from './swatch.js';
const el = (id) => document.getElementById(id);
function show() {
  const stage = Number(el('stage').value), wait = Number(el('wait').value);
  const { film, section, pickup } = swatch(wait, stage);
  el('wait').disabled = stage === 1;
  el('duration').textContent = stage === 1 ? '—' : wait + ' s';
  const c = el('paint').getContext('2d');
  for (let i = 0; i < film.n; i++) {
    const a = film.color;
    c.fillStyle = 'rgb(' + a[4 * i] + ',' + a[4 * i + 1] + ',' + a[4 * i + 2] + ')';
    c.fillRect(i % film.w * 10, Math.floor(i / film.w) * 10, 10, 10);
  }
  const g = el('section').getContext('2d');
  g.clearRect(0, 0, 960, 110);
  g.fillStyle = '#486782';
  g.strokeStyle = '#ac4729';
  g.lineWidth = 3;
  g.beginPath();
  for (const { mm, set, wet, brush } of section) {
    g.fillRect(10 * mm, 110, 10, -(set + wet) * 2);
    if (mm >= 5) g.lineTo(10 * mm + 5, 108 - 250 * brush);
  }
  g.stroke();
  el('result').textContent = stage === 1
    ? 'Each tuft receives a single charge.'
    : 'The clean brush lifts ' + pickup.toFixed(3) + ' µL.';
  const { rows } = film.account();
  el('rows').innerHTML = rows.map((r) =>
    '<tr><td>' + r.name + '</td>' + ['added', 'set', 'mobile', 'cup', 'brush'].map((k) =>
      '<td>' + (r[k] * .05).toFixed(3) + '</td>'
    ).join('') + '</tr>'
  ).join('');
  el('balance').textContent = 'Largest absolute residual before rounding is ' +
    (Math.max(...rows.map((r) => Math.abs(r.error))) * .05).toExponential(2) + ' µL.';
}
function tint() {
  const white = Number(el('white').value);
  el('dose').textContent = white + '%';
  const chips = el('chips');
  chips.replaceChildren();
  for (const title of ['Opaque', '5 µm on black', '5 µm on white', '40 µm on black', '40 µm on white']) {
    const d = document.createElement('div');
    d.textContent = title;
    chips.append(d);
  }
  for (const trial of drawdowns(white / 100)) {
    for (const key of ['opaque', 'black', 'white', 'thickBlack', 'thickWhite']) {
      const d = document.createElement('div');
      const rgb = trial[key];
      d.style.background = 'rgb(' + rgb.join(',') + ')';
      d.title = 'RGB ' + rgb.join(' · ');
      d.setAttribute('aria-label', d.title);
      if (key === 'opaque') {
        d.style.color = 'white';
        d.textContent = rgb[0];
      }
      chips.append(d);
    }
  }
}
el('wait').oninput = el('stage').onchange = show;
el('white').oninput = tint;
show();
tint();
