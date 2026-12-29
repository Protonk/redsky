// Three cuts across the same dark bed. Each has a centre and two
// shoulders, fixed to the *rock* in metres, independent of the image.
export const cuts = [[-.34, 4.54], [-.42, 4.75], [-.36, 5.03]];
const reach = .035;
const sampleRadius = .005;
// Give the 25 mm square a soft edge to limit pixel counting noise.
// The central 20 mm have full weight. The ramp integrates to 25 mm.
const windowWeight = (d) => Math.max(0, Math.min(1, (.015 - Math.abs(d)) / .005));

// Read a second rendering of ground coordinates only after showing
// the image. A hidden spot has no measurement. Do not look for a
// convenient dark pixel nearby, even when a brush has moved the line.
export function measure(coords, width, radiance, display) {
  const height = coords.length / (width * 4);
  const results = cuts.map(() => ({
    area: 0,
    spots: [-1, 0, 1].map(() => ({ count: 0, x: 0, y: 0, depth: 0, light: 0, seen: 0 })),
  }));
  const luma = (a, k) => .27 * a[k] + .62 * a[k + 1] + .11 * a[k + 2];
  for (let k = 0; k < coords.length; k += 4) {
    const z = coords[k + 2];
    for (let i = 0; i < cuts.length; i++) {
      const dz = z - cuts[i][1];
      if (Math.abs(dz) > .015) continue;
      const dx = coords[k] - cuts[i][0];
      results[i].area += windowWeight(dx) * windowWeight(dz);
      const j = Math.round(dx / reach);
      if (Math.abs(j) > 1 || (dx - j * reach) ** 2 + dz * dz > sampleRadius ** 2) continue;
      const spot = results[i].spots[j + 1];
      spot.count++;
      spot.x += (k / 4) % width + .5;
      spot.y += height - Math.floor(k / (4 * width)) - .5;
      spot.depth += coords[k + 3];
      spot.light += luma(radiance, k);
      spot.seen += luma(display, k);
    }
  }
  return results.map(({ area, spots }) => {
    if (spots.some((s) => !s.count)) return null;
    for (const spot of spots) {
      for (const key of ['x', 'y', 'depth', 'light', 'seen']) spot[key] /= spot.count;
    }
    const [left, centre, right] = spots;
    function contrast(key) {
      const mean = (left[key] + right[key]) / 2, dark = centre[key];
      return mean + dark ? (mean - dark) / (mean + dark) : 0;
    }
    return {
      area,
      spots,
      depth: centre.depth,
      span: Math.hypot(right.x - left.x, right.y - left.y),
      light: contrast('light'),
      seen: contrast('seen'),
    };
  });
}
