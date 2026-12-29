import { blend, edge as grade, mapped, shelf, tint } from './survey.js';
import { clamp, mix, noise, tau } from './math.js';

// One family of dipping beds cuts across the promontory, the flooded
// groove and the outlying teeth. Elevations are relative to the pool.
export function bluff(seed) {
  const n = noise(seed + 303);
  const shift = [.94, 2.39];
  function edge(x, z) {
    const across = (x - .79 * (z - 5.02) - .065 * n(z * 1.9, 3)) /
        (.612 + .109 * n(1.5 * z, 9) + .04 * n(z * 6, 3)),
      along = (z - 6.01) / 1.46;
    return across * across + along ** 4 - 1 + .34 * n(3.4 * x, 3.2 * z) + .24 * n(7 * x, 8 * z);
  }
  const bedding = (x, z) => .79 * x - .34 * z + .075 * n(.87 * x, .63 * z) + .019 * n(3 * x, 1.64 * z);
  function height(x, z) {
    const b = bedding(x, z);
    const grain = n(5 * x, 6 * z) * .021 + n(17 * x, 16 * z) * .011;
    const joint = n(b * 6, .64 * z) * .061 + n(b * 21, z * 1.5) * .026 + grain;
    const crack = .12 * n(x * 1.3, z * .83) + .058 * n(x * 2.7, 2.2 * z) + grain;
    const u = .624 * z - 4.26 - x + .231 * n(z * .76, x * .5) + .092 * n(x * 3, z * 2.13) +
      .09 * n(z * 6.2, x * 5.83);
    // A shallow break in the cap runs across the strike, dying out
    // before the line of resting birds.
    const scarp = z + .29 * x - 6.46 + .42 * n(x * .33, z * .45);
    const drop = .105 * (1 - Math.tanh(scarp / .73));
    const top = .94 - drop + .084 * (z - 10) - .053 * x + .17 * n(x * .38, z * .55) +
      .06 * n(x * .73, z * 1.31) +
      .035 * n(x * 2, z * 2) + grain;
    const face = Math.min(
      top,
      3.05 * u + crack + .23 * n(6 * b, z * .71),
      (10.97 - z + .17 * x + .44 * n(x, .47 * z) + crack) * 3.9,
    );
    const shelf = .085 + joint + .053 * n(x * 1.3, z * 1.46);
    const soil = .113 + .078 * n(x * 1.3, z * .84) + .12 * clamp((1.12 * x + 2.56 - z) * 1.8) + grain;
    const land = mix(shelf, soil, clamp(.84 * x + 2.43 - z + crack));
    const end = 7.44 - .56 * Math.max(0, x - 2.02) ** 2 + .77 * n(x * .96, z * .38) +
      .36 * n(b * 3, z * .35) + .14 * crack;
    const foot = Math.min(land, (end - z) * .74 + joint);
    // The offshore beds fracture across the strike.
    const tooth = (X, Z, w, h, slope) => {
      const q = x - X - .38 * (z - Z);
      const dip = q < 0 ? -.57 * q : 1.65 * q;
      return h - Math.max(dip * slope, Math.abs(z - Z) * w) + .29 * n(4 * b, .7 * z) + crack;
    };
    const base = Math.max(
      face,
      foot,
      tooth(4.24, 11.5, .82, .20, .87),
      tooth(4.6, 10.94, .86, -.11, .94),
      tooth(4.32, 7.74, .56, -.25, 1.3),
      tooth(5.45, 7.97, .57, -.43, 1.14),
      tooth(-3.5, 19, .16, -.61, .21),
      -.53 - .075 * Math.max(0, z - 6) + .34 * n(.43 * x, .33 * z),
    );
    const d = edge(x, z);
    if (d > .32) return base;
    const stone = .189 * clamp(1 - ((x + .026) / .29) ** 2 - ((z - 5.22) / .22) ** 2);
    const floor = Math.max(.30 * d, -.182 + joint + .032 * n(x * 4, z * 3) + stone);
    return mix(floor, Math.max(base, .061 + joint * .35), clamp(d / .32));
  }
  function sample(x, z) {
    const y = height(x, z);
    const d = y - bedding(x, z);
    const seam = .43 * n(x * .71 + z * .7, d * 6) + .38 * n(.9 * z, d * 31) + .19 * n(3 * x, d * 77);
    const oxide = n(x * 1.1, z * 1.25), grain = n(x * 11, z * 15);
    const shale = blend([.019, .011, .007], [.475, .29, .138], grade(-.45, .52, seam));
    const rock = tint(shale, .94 + .38 * oxide + .31 * grain);
    const cap = y - .084 * (z - 10) + .053 * x;
    const soil = grade(.18, .57, .624 * z - 4.26 - x + .14 * grain) * grade(.31, .72, cap);
    const earth = tint([.143, .076, .04], .76 + .28 * oxide + .22 * grain + .16 * n(x * 3, z * 2));
    return [y, blend(rock, earth, soil), d];
  }
  function material(m) {
    if (m >= 3) return [.016, .014, .019, 0].map((c, i) => i === 3 ? 0 : c + .37 * (m - 3) ** 2);
    if (m > 2) return tint([.56, .255, .009], m - 1.69, .32);
    if (m < -1) return tint([.076, .067, .043], (-m - 1) ** 1.5);
    if (m < 0) return tint([.055, .032, .019], -m);
    return tint([.036, .057, .006], m ** 1.65, .23);
  }
  // The close study takes a finer survey of this same rock.
  return { n, edge, shift, height, sample, ...mapped(shelf, sample, material, height(0, .5)) };
}

// Low salt-pruned plants. A woody support carries several lighter shoots.
// The resting birds use the same depth-tested mesh, attached to the ground.
export function headland({ seed, member, point, limb, range, rng }) {
  const shore = bluff(seed);
  function oval(x, y, z, rx, ry, slope, shade, id = 0, w = 0) {
    function rim(a) {
      const dx = rx * Math.cos(a);
      point(x + dx, y + ry * Math.sin(a) + slope * dx, z, shade, id, w);
    }
    for (let j = 0; j < 7; j++) {
      point(x, y, z, shade, id, w);
      rim(j * tau / 7);
      rim((j + 1) * tau / 7);
    }
  }
  for (let x = -3.8; x < 1.35; x += range(.188, .423)) {
    const z = range(9.39, 9.94);
    const y = shore.height(x, z) + .027;
    const r = range(.086, .135), d = rng() < .72 ? 1 : -1;
    limb(x, y - .039, x, y + r, z, .007, .009, -.55, 0, 0, 0);
    oval(x, y + r, z, r, r * .5, .18 * d, 4.1);
    oval(x - .23 * r * d, y + r, z - .003, r * .95, r * .33, .24 * d, range(3, 3.55));
    const crown = y + range(1.3, 1.75) * r;
    oval(x + .72 * d * r, crown, z - .004, .32 * r, .37 * r, 0, 4.3);
    limb(
      x + .93 * d * r,
      crown,
      x + 1.34 * d * r,
      crown - .04 * r,
      z - .006,
      .086 * r,
      .012 * r,
      3.26,
      0,
      0,
      0,
    );
  }
  for (let i = 0; i < 122; i++) {
    const x = range(-.026, 3.84);
    const z = range(2.11, 2.91) + .43 * x + .21 * shore.n(x * 3, 4);
    const y = shore.height(x, z) - .055;
    const h = range(.16, .405) * (.9 + .38 * shore.n(x * 2, z * 1.78));
    const trunk = member(0, 0, x, y + h * .54, z, .15, range(1.26, 1.8), .023);
    // Variation in rooting pockets leaves both bare and flowering clumps.
    const pockets = shore.n(x * 1.7, z * 1.4);
    const gray = rng() < .29, blooming = !gray && rng() < .32 + .39 * pockets;
    for (let j = 0; j < 11; j++) {
      const dx = range(-.74, .74) * h, dy = h * (1.06 - .43 * Math.abs(dx) / h) * range(.63, 1.23);
      const tip = member(trunk, .73, x + dx, y + dy, z, .024, range(2, 3.3), .006);
      limb(x, y, x + dx * .51, y + dy * .44, z, .015, .007, -.57, trunk, 0, .73);
      limb(x + dx * .51, y + dy * .44, x + dx, y + dy, z, .007, .003, -.8, tip, 0, 1, trunk, .73);
      for (let k = 0; k < 34; k++) {
        const f = range(.4, 1.14);
        const X = x + dx * f + range(-.05, .05), Y = y + dy * f + range(-.04, .04);
        const a = range(-1.54, 1.54), r = range(.013, .064);
        const shade = (gray ? -1 : 1) * range(.33, 1.48) * f;
        const pigment = gray ? shade - 1 : shade;
        const depth = z - range(0, .092);
        const w = clamp((f - .4) / .6);
        point(X - .013, Y, depth, pigment, tip, w);
        point(X + .012, Y + .006, depth, pigment, tip, w);
        point(X + Math.sin(a) * r, Y + Math.cos(a) * r, depth, pigment, tip, w);
      }
      if (blooming && rng() < .57) {
        const petals = Math.ceil(range(2, 6));
        for (let k = 0; k < petals; k++) {
          const q = range(.007, .023) * (.92 + .28 * pockets);
          oval(
            x + dx + range(-.048, .048),
            y + dy + range(-.029, .045),
            z - range(.03, .091),
            q,
            q * .76,
            .23,
            range(2.1, 2.81),
            tip,
            1,
          );
        }
      }
    }
  }
}
