// Direction intervals in a vertical plane. One half circle has 'count'
// bins measured from the vertical, with positive angles pointing right.
// Flux is integrated over the face, so its coordinate is p = n sin(theta).
const half = Math.PI / 2;

export function angles(count) {
  if (!Number.isInteger(count) || count < 2 || count % 2) throw RangeError('Use an even half circle');
  return Array.from({ length: count + 1 }, (_, k) => Math.PI * (k / count - .5));
}

// Fraction of unpolarised power transmitted by a lossless interface.
// The normal component of optical momentum is sqrt(n² - p²).
export function passage(n, m, p) {
  if (n === m) return 1;
  if (Math.abs(p) >= Math.min(n, m)) return 0;
  const a = Math.sqrt(n * n - p * p), b = Math.sqrt(m * m - p * p);
  const power = (x, y) => 4 * x * y / (x + y) ** 2;
  return .5 * (power(a, b) + power(a * m * m, b * n * n));
}

// Split each incoming interval at every reflected or transmitted bin
// edge, including the critical angle. A flat interface uses the very
// same transmission integral in both directions. Tilt is signed from
// the incident side. The receiving half circles retain grazing spill.
export function interfaceRows(count, n, m, tilt = 0) {
  const edges = angles(count);
  if (!(n > 0 && m > 0 && Number.isFinite(n + m)) || !(Math.abs(tilt) < half / count)) {
    throw RangeError('Invalid indices or unresolved surface tilt');
  }
  const bounds = (index, offset) =>
    edges.map((a) => index * Math.sin(Math.max(-half, Math.min(half, a + offset))));
  const incoming = bounds(n, tilt);
  const turns = [...bounds(n, -tilt), ...bounds(m, tilt), -m, m].sort((a, b) => a - b);
  const bin = (a) => Math.min(count - 1, Math.max(0, Math.floor((a + half) * count / Math.PI)));
  return incoming.slice(0, count).map((lo, i) => {
    const hi = incoming[i + 1], span = hi - lo;
    const parts = [];
    let totalInternal = 0;
    function send(k, cross, fraction) {
      if (!fraction) return;
      const same = parts.find((part) => part.k === k && part.cross === cross);
      if (same) same.fraction += fraction;
      else parts.push({ k, cross, fraction });
    }
    let left = lo;
    for (const right of [...turns.filter((p) => p > lo && p < hi), hi]) {
      if (right <= left) continue;
      const p = (left + right) / 2, share = (right - left) / span;
      const arm = (right - left) / Math.sqrt(12);
      const t = .5 * (passage(n, m, p - arm) + passage(n, m, p + arm));
      send(bin(Math.asin(p / n) + tilt), false, share * (1 - t));
      if (t) send(bin(Math.asin(p / m) - tilt), true, share * t);
      if (Math.abs(p) >= m) totalInternal += share;
      left = right;
    }
    return { span, parts, totalInternal };
  });
}
