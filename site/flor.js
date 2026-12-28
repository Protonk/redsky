import { blend, coastRange, edge as grade, mapped, tint } from './survey.js';
import { clamp, mix, noise, tau } from './math.js';
import { rosette } from './rosette.js';

// The hill and the distant land meet only along sight lines. The first
// few metres are modelled separately from the much coarser coastal grid.
export function desert(seed, eye) {
  const n = noise(seed + 1801);
  function coast(x, z) {
    const strand = -165 + 245 * (1 - Math.exp(-((Math.max(0, 642 - z) / 225) ** 2))) -
      1.43 * Math.max(0, z - 642);
    const sand = strand - x + 5 * n(.017 * x, .014 * z) + 2.1 * n(x * .039, z * .047);
    const dry = clamp(sand / 110);
    const beach = Math.min(.065 * sand, 4 + .023 * sand) +
      dry * (2.4 * n(x / 41, z / 24) + 1.2 * n(x / 21, z / 13));
    const rib = n(x / 49, z / 35) + .47 * n(x / 18, z / 14) + .17 * n(x / 7, z / 5);
    function outcrop(a, b, h, dx, dz, turn, rough) {
      const l = (x - a) / dx, v = (z - b + turn * (x - a)) / dz;
      return h * (1 - Math.hypot(l, v)) + rough * rib;
    }
    const spit = Math.max(
      outcrop(-143, 707, 29, 128, 80, .42, 11),
      outcrop(-235, 759, 17, 195, 86, .65, 7),
      outcrop(-345, 718, 27, 142, 71, -.04, 12),
      outcrop(-336, 406, 38, 186, 106, -.27, 13),
      outcrop(-231, 391, 22, 157, 57, .18, 11),
      outcrop(-118, 383, 12, 95, 25, .36, 6),
      outcrop(-358, 612, 25, 137, 50, -.22, 8),
      outcrop(34, 431, 4.8, 15, 10, .11, 3),
      outcrop(3, 447, 5.4, 15, 9, -.46, 3),
      outcrop(117, 288, 9, 50, 20, -.18, 6),
      outcrop(289, 269, 31, 102, 60, -.82, 9),
    );
    const hill = outcrop(-332, 1790, 119, 156, 127, -.28, 10);
    const island = Math.max(
      hill,
      outcrop(-347, 1780, 52, 339, 116, -.10, 11),
      outcrop(-179, 1740, 32, 256, 111, .31, 6.6),
      outcrop(-681, 1783, 8, 46, 40, -.39, 7),
    );
    const rock = Math.max(island, spit);
    return [Math.max(-46, beach, rock), clamp(.5 + .41 * (beach - rock))];
  }
  // y is relative to the eye on the scree. World elevations are relative to the sea.
  function ground(x, z) {
    const a = x - .048, b = z - .52;
    return -.375 - .194 * (z - .5) + .034 * x + .034 * n(x * 3, z * 4) +
      .012 * n(.624 + 11 * a - 6 * b, 4.68 + 4 * a + 8 * b) +
      .008 * n(1.44 + 23 * a + 20 * b, 17.68 - 22 * a + 25 * b);
  }
  function sample(x, z) {
    const [y, sand] = coast(x, z);
    const fold = n(x / 28, z / 16);
    const grit = .5 * n(x / 4, z / 5) + .21 * n(x / 2, z / 1.5);
    const rock = tint(blend([.043, .025, .029], [.215, .113, .101], .5 + .5 * fold), .94 + .4 * grit);
    const gravel = grade(.03, .71, fold * .53 + .47 * grit) * grade(3, 13, y);
    const strand = tint([.66, .422, .314], (.96 + .11 * fold) * (1 - .54 * gravel));
    return [y, blend(rock, strand, sand)];
  }
  function material(m) {
    if (m < 2) return tint([.24, .136, .116], .24 + .66 * m);
    if (m < 4) return tint(blend([.009, .023, .013], [.165, .264, .195], (m - 2) ** 2), 1, .11);
    if (m < 6) {
      const u = (m - 4) ** 2;
      return [.004 + .383 * u, .001 + .00058 * u, .003 + .1584 * u, .39];
    }
    if (m < 8) return tint([.034, .017, .015], (m - 5.9) ** 2 + .2);
    if (m < 10) return tint([.064, .013, .011], (m - 7.77) ** 1.7);
    return [.81, .46, .12, 0];
  }
  return {
    n,
    eye,
    coast,
    ground,
    edge: null,
    height: (x, z) => coast(x, z)[0],
    ...mapped(coastRange, sample, material, eye + ground(0, .5)),
  };
}

export function flowering(tools) {
  const { point, range, rng, shore } = tools;
  const { eye, ground, n } = shore;
  // Opaque triangles, loaded into the same depth buffer as the island.
  const vertex = (x, y, z, tone, id = 0, weight = 0) => [x, eye + y, z, tone, id, weight];
  function face(a, b, c) {
    point(...a);
    point(...b);
    point(...c);
  }
  function quad(a, b, c, d) {
    face(a, b, c);
    face(a, c, d);
  }
  // A run of finer, darker detritus across the slope. The larger
  // stones are partly buried in it. It thins towards the rim.
  function fines(x, z) {
    const w = (z - .37 + .72 * x + .047 * n(5 * x, 5 * z)) / .295;
    return Math.exp(-w * w) * (.85 + .14 * n(x * 8, z * 8));
  }
  // Irregularly spaced vertices keep the soil ridges independent
  // of the direction of the triangulation, even at our feet.
  function bed(i, j) {
    const z = .174 + (j + .23 * n(i + 80, j)) * .015;
    const x = (i + .23 * n(i, j + 79)) * .018;
    return vertex(x, ground(x, z), z, (.64 + .19 * n(x * 25, z * 29)) * (1 - .61 * fines(x, z)));
  }
  for (let j = 0; j < 73; j++) {
    for (let i = -88; i < 88; i++) quad(bed(i, j), bed(i + 1, j), bed(i + 1, j + 1), bed(i, j + 1));
  }
  // A chipped rim and a tilted cleavage plane per fragment.
  function stone(x, z, radius, burial = 1) {
    const dust = fines(x, z) * burial;
    const y = ground(x, z) + (.05 - .56 * dust) * radius;
    radius *= 1 - .50 * dust;
    const count = Math.floor(range(4, 8));
    const tint = range(.35, 1.44) * (1 - .61 * dust), tilt = range(-.39, .45);
    const angle = range(-1.1, .7), ca = Math.cos(angle), sa = Math.sin(angle);
    const h = radius * range(.46, 1.13), side = range(.48, 1.11);
    const lean = n(12 * x, 21 * z);
    const top = [], edge = [], base = [];
    for (let i = 0; i < count; i++) {
      const a = (i + range(-.22, .22)) * tau / count;
      const p = radius * Math.cos(a) * range(.74, 1.18), q = radius * side * Math.sin(a);
      const dx = ca * p - sa * q, dz = sa * p + ca * q;
      const r = range(.49, 1);
      const peak = h + tilt * p + radius * range(-.075, .075);
      const split = .27 + .51 * r;
      top.push(vertex(x + r * dx + .41 * radius * lean, y + peak, z + r * dz, tint));
      if (radius > .018) {
        edge.push(vertex(x + dx, y + peak * split, z + dz, tint * (.54 + .48 * r)));
      }
      base.push(
        vertex(x + 1.14 * dx - .38 * radius * lean, y - .48 * radius - .009, z + 1.09 * dz, .33 * tint),
      );
    }
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (edge.length) {
        quad(base[i], base[j], edge[j], edge[i]);
        quad(edge[i], edge[j], top[j], top[i]);
      } else quad(base[i], base[j], top[j], top[i]);
      if (i > 0 && i < count - 1) face(top[0], top[i], top[j]);
    }
  }
  for (const [count, lo, hi] of [[278, .021, .067], [1200, .011, .039], [2400, .003, .018]]) {
    for (let i = 0; i < count; i++) {
      const z = range(.265, 1.21), x = range(-1.45, 1.45) * z;
      const near = Math.hypot(x - .055, z - .52);
      stone(x, z, range(lo, hi) * mix(.26, 1, clamp((near - .08) / .23)) * Math.min(1, z * 1.35));
    }
  }
  tools.endGround();
  rosette({ ...tools, vertex, face, quad });
  // A spent flower stalk behind the rosette, and sparse dry spines at the rim.
  function spike(x, z, h, w, full) {
    const y = ground(x, z), sway = full ? .008 : range(-.1, .1);
    const r = full ? .010 : .001;
    const axis = (f) => x + sway * f + .006 * Math.sin(f * 6.);
    const stick = (f, width) => vertex(axis(f) + width, y + f * h, z, 7.15);
    for (let i = 0; i < 16; i++) {
      quad(stick(i / 16, -r), stick(i / 16, r), stick((i + 1) / 16, r), stick((i + 1) / 16, -r));
    }
    for (let j = 0; j < (full ? 430 : 15); j++) {
      const t = range(.09, 1), a = axis(t), b = y + h * t;
      const rad = w * range(.21, 1) * Math.sqrt(Math.min(1, 8 * (1 - t)));
      const d = (rng() - .5) * 2 * rad;
      const shade = full ? range(6.4, 7.24) : range(7.2, 7.91);
      face(
        vertex(a, b, z - .005, shade),
        vertex(a + d, b + range(-.152, .037) * h, z - .009, shade),
        vertex(a, b + .046 * h, z - .002, shade),
      );
    }
  }
  // Pockets of low growth in the scree.
  for (let k = 0; k < 56; k++) {
    const x = range(-1.15, 1.2), z = range(.4, 1.2);
    if (Math.abs(x) < .32 || x / z > .9) continue;
    const y = ground(x, z) + .016;
    const hue = range(.32, .73);
    for (let j = 0; j < 55; j++) {
      const dx = range(-.046, .046), dz = range(-.042, .042);
      const h = range(.027, .118) * (.91 - .29 * Math.abs(dx) / .046);
      face(
        vertex(x + dx, y, z + dz, 2.24),
        vertex(x + dx + .006, y, z + dz, 2.235),
        vertex(x + 1.54 * dx + .015, y + h, z + dz, 2 + hue + range(-.07, .27)),
      );
    }
  }
  spike(-.28, 1.087, .236, .039, true);
  for (let i = 0; i < 29; i++) {
    const x = range(-1.48, 1.5);
    if (Math.abs(x) > .26) spike(x, range(.95, 1.23), range(.04, .174), range(.016, .062), false);
  }
  // The few larger fragments left in the pocket around the root.
  stone(-.215, .52, .057, .58);
  stone(.086, .372, .033);
  stone(.188, .448, .025);
  stone(.022, .39, .026);
}
