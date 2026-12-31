// Two possible clocks for RedSky.Windows. Run directly for the controls.
// The same gauge is used on forced rows in remember.mjs.
import assert from 'node:assert/strict';
import { compilePainter } from '../../site/compare/program.js';
import { present } from '../../site/instrument.js';
import { clock, slowMean as W } from '../../site/vendor/motion.js';
import { coastFace, columnRate, poolStep } from '../../site/pool.js';
import { paintStep } from '../../site/simulation.js';
import { travelParts } from '../../site/soundings/turn.js';
import { Studio } from '../../site/studio.js';

export const steps = paintStep / poolStep;
export function gauge(rows) {
  let net = 0, folded = 0, sweep = 0;
  for (const { surfaceMean, forward, backward } of rows) {
    const signed = surfaceMean * poolStep;
    assert.ok(forward >= 0 && backward >= 0);
    assert.ok(Math.abs(forward - backward - signed) < 1e-15);
    net += signed;
    folded += Math.abs(signed);
    sweep += forward + backward;
  }
  const flow = Math.abs(net);
  assert.ok(flow <= folded + 1e-15 && folded <= sweep + 1e-15);
  return { net, flow, folded, sweep };
}

// Supply a new column at the depth of Firline (10,17,x). The coefficients
// force the means over [0,w] and [w,2w] to vanish in real arithmetic.
export function release(width) {
  const h = .044594112373982156, t = clock(columnRate, poolStep, h), w = width * t;
  const y = Math.exp(-8 * w), q = .001, c = 5 * q * W(25 * w);
  const a = c * y * (1 + y) / W(w), b = -c * (1 + y + y * y) / W(9 * w) - 3 * q;
  const m = 2 / Math.PI * (a - b / 3);
  const s = (Math.SQRT2 - 1) * m + 8 * b / (3 * Math.PI * Math.SQRT2);
  const M = [h * m], S = [h * s], Q = [h * q], top = [], fading = [];
  return Array.from({ length: 3 * steps }, () => {
    const legs = travelParts(M[0] / h, S[0] / h, Q[0] / h, t, poolStep);
    coastFace(M, S, Q, top, fading, 0, h, 0, 0);
    return { surfaceMean: top[0] / h, ...legs };
  });
}

export function hand(weight, forget) {
  return compilePainter(`(instrument trace (at contact) (when miss)
    (remember aim (weighted-by ${weight}) (scope brush))
    (offer mean-colour (at next-mix) (share 1/4)) (forget ${forget}))
    (painter trial plain (tools trace))`);
}

// Exercise the real register and planning code on prescribed contacts.
// A miss in each of two looks, with or without a service in between.
function plan(weights, forget, service, transfer = false) {
  const room = new Studio(1, 1, 'B', undefined, 19, 'overlap', 'following', 5);
  room.equip(hand('flow', forget));
  const tool = room.tools, head = room.surface.heads[0];
  for (const [i, w] of weights.entries()) {
    tool.flow = w;
    tool.look(room, paintStep);
    tool.aim[0] = i ? 200 : 40;
    tool.contact(0, false, 0, 0, 1);
    if (service && !i) tool.load(head);
    if (transfer && !i) tool.contact(0, true, .1, 0, 1);
  }
  return tool.plan(head, 0, 0, 0)[0];
}

if (import.meta.main) {
  const trial = hand('distance', 'on-load');
  assert.deepEqual({
    ...trial,
    name: present.name,
    tools: [{ ...trial.tools[0], name: present.tools[0].name }],
  }, present);
  assert.equal(steps, 4);
  for (const width of [1, steps]) {
    const rows = release(width);
    const at = (i) => gauge(rows.slice(i * width, (i + 1) * width));
    const one = at(0), two = at(1), three = at(2);
    for (const r of [one, two]) {
      assert.ok(r.flow < 1e-17 && r.sweep > 1e-6);
    }
    assert.ok(three.net > 1e-6);
    if (width === 1) assert.ok(gauge(rows.slice(0, steps)).net > three.net);
    console.log(width, 'steps per window, metres', [one, two, three]);
    console.log('First look', gauge(rows.slice(0, steps)));
    console.log('First request from the floating net', plan([one.flow], 'on-load', false));
  }
  assert.equal(plan([0], 'on-load', false), 0);
  assert.equal(plan([2 ** -70], 'on-load', false), 10);
  for (const k of [1, 2 ** -60, 256]) {
    assert.equal(plan([k, 3 * k], 'on-load', true), 50);
    assert.equal(plan([k, 3 * k], 'on-load', false), 40);
    assert.equal(plan([k, 3 * k], 'on-transfer', true), 40);
    assert.equal(plan([3 * k, k], 'on-transfer', true), 20);
    assert.equal(plan([3 * k, k], 'on-transfer', true, true), 50);
    assert.equal(plan([3 * k, k], 'never', true, true), 20);
  }
}
