// Net change requested at one contact, in 50 µm coats. No change to
// pressure, uptake, the charge on the hairs or the cost of the stroke.
const height = (f, i) => f.dry[i] + f.mobile[i];
const abovePrimer = (f, i) => f.dry[i] - (f.primerMicrons ?? 0) / 50;

// The initial lay-in has its own thickness. Only revisions occur on return.
export const revisionTarget = (effort) => .042 + .66 * effort;

// A diagnostic for the primer rule. No pressure can lift more than
// the mobile layer. A set layer this high precludes any further delivery.
export function atLimit(f) {
  let count = 0;
  for (let i = 0; i < f.n; i++) {
    if (abovePrimer(f, i) >= revisionTarget(1) * f.tooth[i]) count++;
  }
  return count;
}

// The four nearest sites at the instant of contact. A previous touch
// can change this reading. At an edge use only the neighbours present.
function level(f, i) {
  const { w, n } = f, x = i % w;
  let sum = 0, count = 0;
  function include(j) {
    sum += height(f, j);
    count++;
  }
  if (x) include(i - 1);
  if (x + 1 < w) include(i + 1);
  if (i >= w) include(i - w);
  if (i + w < n) include(i + w);
  return count ? sum / count - height(f, i) : 0;
}

export function request(f, i, target, rule = 'mobile') {
  const wet = target * f.tooth[i] - f.mobile[i];
  switch (rule) {
    case 'mobile':
      return wet;
    case 'ground':
      return wet - abovePrimer(f, i);
    case 'level':
      // Equal cost for missing the mobile target and the neighbouring plane.
      return (wet + level(f, i)) / 2;
    case 'half':
      // Same cost, with the present height in place of the neighbours.
      return wet / 2;
    default:
      throw RangeError('Unknown thickness rule');
  }
}
