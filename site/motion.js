// An exposure hand may prepare a load and set off before any brush
// claims the line. Only an affordable departure occurs. Contact is
// a separate decision. An overtaken brush keeps both charge and position.
import { speed } from './attention.js';
import { liftSeconds } from './box.js';

function depart(studio, head, dt) {
  const { mind, brush } = studio;
  mind.prefer?.(head);
  if (head.ready || head.credit < 0) return 0;
  const { sites, cursor } = head;
  for (let n = 0; n < sites.length; n++) {
    const site = sites[(cursor + n) % sites.length];
    if (!mind.score[site]) continue;
    const air = mind.travel(head, site);
    const service = mind.service(head, brush, site);
    const seconds = service + air / speed;
    if (seconds > dt) break;
    const { length } = mind.trace(site, Infinity, false);
    const { target } = mind.touch(site, false);
    mind.charge(head, brush, service, target, length);
    brush.end(head);
    brush.flight(air);
    head.end = site;
    head.ready = true;
    head.spent += seconds;
    return seconds;
  }
  return 0;
}

// Offer one start for this look. The first available helper in the
// studio's order must cover the entire path with its own fresh time.
// A grant never moves the recipient's cursor or borrows a sender's load.
function offer(studio, sender, site, idle, dt, rule) {
  const { mind, brush, easel, surface } = studio;
  if (mind.visited[site]) return;
  const { distance } = mind.trace(site, Infinity, false);
  for (const receiver of idle) {
    const air = mind.travel(receiver, site);
    const service = receiver.ready ? 0 : liftSeconds;
    if (air + service * speed + distance > dt * speed) continue;
    idle.delete(receiver);
    studio.tools?.offer(sender, receiver, site);
    mind.stroke(receiver, brush, easel, surface.time, site, { air, service, wait: rule.wait, reuse: true });
    return;
  }
}

// All measured work goes through the same planner and press as the
// preparatory strokes. A positive credit is unspent time in mm of travel,
// a negative credit is a completed stroke's price still to be paid.
export function move(studio, dt, rule = {}) {
  const { mind, brush, easel, surface } = studio;
  const { heads, time } = surface;
  const span = rule.span ?? 6;
  if (mind.path.length !== span) mind.path = new Int32Array(span);
  const paid = rule.departure === 'together' && heads.map((head) => depart(studio, head, dt));
  const blocked = rule.relay === 'target' && [];
  const idle = blocked && new Set();
  for (let k = 0; k < heads.length; k++) {
    const head = heads[k], spent = head.spent, held = head.credit;
    const remaining = paid ? dt - paid[k] : dt;
    const site = mind.work(head, brush, easel, time, remaining, false, false, rule);
    if (!blocked) continue;
    if (site >= 0) blocked.push({ head, site });
    else if (remaining === dt && spent === head.spent && !held && head.volume > 0) idle.add(head);
  }
  if (idle?.size) {
    for (const { head, site } of blocked) {
      offer(studio, head, site, idle, dt, rule);
      if (!idle.size) break;
    }
  }
}
