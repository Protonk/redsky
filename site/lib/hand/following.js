import { Attention } from './attention.js';

const value = (a, p) => .27 * a[p] + .62 * a[p + 1] + .11 * a[p + 2];

// A causal observation of changing light. The hand knows the positions
// of its samples and what it last saw there. No world coordinates enter.
export class Following extends Attention {
  constructor(w, h) {
    super(w, h);
    const n = w * h;
    this.mean = new Float32Array(n * 4);
    this.light = new Uint8ClampedArray(n * 4);
    this.past = new Float32Array(n);
    this.change = new Float32Array(n);
    this.lead = new Float32Array(n);
    this.priority = new Float32Array(n);
  }

  see(samples, easel, now, dt, first, preparing = false) {
    const { w, mean, light, past, change, lead, priority } = this;
    // Keep the five preparatory impressions identical to the looking hand.
    // The angle is an unoriented axis. Averaging its byte would be ambiguous.
    const start = first || preparing;
    const mix = start ? 1 : -Math.expm1(-dt / .45);
    const memory = -Math.expm1(-dt / .22);
    for (let i = 0, p = 0; i < past.length; i++, p += 4) {
      for (let j = p; j < p + 3; j++) {
        mean[j] += mix * (samples[j] - mean[j]);
        light[j] = mean[j];
      }
      light[p + 3] = samples[p + 3];
      const y = value(light, p);
      // The neighbouring evidence below ends at the *previous* exposure.
      lead[i] = start ? 0 : lead[i] + memory * (change[i] - lead[i]);
      change[i] = start ? 0 : y - past[i];
      past[i] += mix * (y - past[i]);
    }
    super.see(light, easel, now, dt, first);
    priority.fill(0);
    if (start) return;
    for (let i = w + 1; i < past.length - w - 1; i++) {
      if (!this.score[i] || Math.abs(change[i]) <= 2 || now - this.lastTried[i] <= .18) continue;
      if (i % w === 0 || i % w === w - 1) continue;
      const sign = Math.sign(change[i]);
      const support = Math.max(
        sign * lead[i - 1],
        sign * lead[i + 1],
        sign * lead[i - w],
        sign * lead[i + w],
      );
      const error = sign * (value(this.aim, 4 * i) - value(easel.face, 4 * i));
      const strength = Math.min(Math.abs(change[i]), support, error);
      if (strength > 2) priority[i] = strength;
    }
  }

  // Prefer a nearby beginning. The usual travel, service, pressure,
  // contact and inventory rules all still apply to the actual stroke.
  prefer(head) {
    const { priority, visited, w } = this;
    const x = head.end % w, y = Math.floor(head.end / w);
    let best = 0;
    for (let j = 0; j < head.sites.length; j++) {
      const i = head.sites[j];
      if (!priority[i] || visited[i]) continue;
      const distance = Math.abs(x - i % w) + Math.abs(y - Math.floor(i / w));
      const weight = priority[i] / (1 + .08 * distance);
      if (weight > best) {
        best = weight;
        head.cursor = j;
      }
    }
  }
  work(head, brush, easel, now, dt, first, preparing, rule) {
    if (!preparing && rule?.departure !== 'together') this.prefer(head);
    return super.work(head, brush, easel, now, dt, first, preparing, rule);
  }
}
