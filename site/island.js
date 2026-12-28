import { blend, edge as grade, mapped, ridge, shelf, tint } from './survey.js';
import { clamp, mix, noise, random, tau } from './math.js';

// The shelf is exposed at low tide. The narrow basin lies in the rock to
// the left of the seat. Its translated grid still has the same metric.
export function beach(seed) {
  const n = noise(seed + 311);
  const shift = [-2.54, 1.42];
  function edge(x, z) {
    const u = (x - shift[0] - .18 * (z - 4.92)) / 1.38, v = (z - 4.92) / .91;
    return u * u + v * v - 1 + .22 * n(x * 4, z * 5) + .17 * n(9 * x, z * 8);
  }
  function shoreline(x, z) {
    const margin = -1.03 - .11 * (z - 5) + .09 * n(.62 * x, z * 1.2) + .07 * n(x * 4, z * 5) +
      .065 * (Math.max(z - 9, 0) ** 2) + .3 * Math.sin(.56 * z);
    return x - margin;
  }
  function sand(x, z) {
    const width = .27 + 1.41 * clamp((z - 5.9) * 1.6);
    return clamp(shoreline(x, z) / width + .47);
  }
  function stone(x, z) {
    const a = (x - .19) / .28, b = (z - 5.08) / .22;
    const r = a * a + b * b;
    return r >= 1 ? 0 : Math.max(0, .21 * (1 - r) ** .55 + .036 * n(10 * x, 8 * z) + .04 * a);
  }
  function height(x, z) {
    const rock = n(x * 5, z * 6) + .62 * n(x * 11, z * 13) + .45 * n(x * 24, z * 25);
    // A second, gentler descent beyond the rim leaves room for water
    // over the sand. It begins seaward of the whole closed basin.
    const reef = .093 + .045 * rock + .022 * n(x * 1.8, z * 2) -
      .91 * clamp((z - 6.28 - .062 * x - .29 * n(x * .78, z * .8)) / .94) -
      .80 * grade(7.1, 10.8, z);
    const slope = .102 + .029 * x + .023 * n(x * .64, z * .53) + .0035 * rock + .12 * clamp((x - 3) / 1.8);
    const land = slope + stone(x, z) - .073 * Math.max(0, z - 15);
    const s = sand(x, z);
    const rim = mix(reef, land, s);
    const d = edge(x, z);
    if (d > .36) return rim;
    const coral = .14 * Math.max(0, 1 - ((x + 2.66) / .28) ** 2 - ((z - 4.68) / .19) ** 2);
    const bed = -.165 + .055 * rock + .052 * n(x * 2, z * 2) + coral;
    const wall = Math.max(bed, .27 * d);
    return d < 0 ? wall : mix(wall, rim, clamp(d / .36));
  }
  function sample(x, z) {
    const y = height(x, z);
    const pores = n(x * 22, z * 24), grain = n(x * 7, z * 13);
    const reef = blend([.054, .042, .038], [.194, .173, .098], .5 + .5 * n(x * 1.7, z * 1.6));
    const coral = tint(reef, 1 + .52 * grain + .36 * pores + grade(.62, .96, pores));
    if (stone(x, z) > .01) return [y, tint([.41, .35, .22], .86 + .3 * pores)];
    const wrack = grade(2.41, 4.63, x) * grade(-.12, .08, y) * (.45 + .27 * grain);
    const shell = grade(.48, .93, n(x * 11, z * 19)) * grade(-.28, .35, pores);
    const strand = tint(
      [.87, .835, .755],
      (1 - wrack) * (1 - .78 * shell) * (.96 + .043 * grain + .04 * n(x, z)),
    );
    // A fixed bed of shell sand fills the lows. Changing the water
    // level can uncover it without changing its composition.
    const deposit = grade(.42, .78, -y + .065 * n(x * .6, z * .31));
    return [y, blend(coral, strand, Math.max(deposit, grade(.05, .86, sand(x, z))))];
  }
  function material(m) {
    if (m < 0) return blend([.078, .053, .041], [.48, .39, .261], grade(.35, 2.12, -m));
    // One range of reflectance for mature and fresh growth. The same
    // area should not darken a second time as a multiplier on the mix.
    const leaf = blend([.028, .075, .014], [.27, .39, .055], grade(.24, 1.85, m));
    return tint(leaf, 1, .36);
  }
  return { height, edge, n, shift, ...mapped(shelf, sample, material, height(0, .5)) };
}

// Geometry expressed in metres at each tree's depth. The far tree line and
// the tufts at the foot of the bank share the same springs as the large trees.
export function grove({ seed, member, point, limb, rng, range, endGround }) {
  const hills = noise(seed + 53);
  ridge(point, 2300, (x) => {
    const rise = grade(-.84, -.35, x) * (1 - grade(.18, .59, x));
    return 2300 *
      (rise * (.022 + .008 * hills(9 * x, 1) + .003 * hills(47 * x, 2) + .006 * Math.sin(x * 17)) - .013);
  }, .83);
  endGround();
  const n = noise(seed + 113);
  // The attitude of a blade must not change the next branch or its mass.
  const pose = random(seed + 891);
  function leaf(x, y, z, dx, dy, r, tint, id, w) {
    // Two facets share a midrib. Pitch it out of the plane, then roll
    // the blade about the rib and fold the two margins towards each other.
    const length = Math.hypot(dx, dy);
    const pitch = (pose() - .5) * 1.85, roll = (pose() - .5) * 2.4;
    const c = Math.cos(pitch), s = Math.sin(pitch);
    const ex = dx / length, ey = dy / length;
    const tip = () => point(x + dx * c, y + dy * c, z + length * s, tint, id, w);
    const root = () => point(x, y, z, tint, id, w);
    function edge(sign) {
      const angle = roll + sign * .22;
      const width = sign * r * Math.cos(angle), lift = sign * r * Math.sin(angle);
      const along = .43 * length * c - lift * s;
      point(
        x + ex * along + ey * width,
        y + ey * along - ex * width,
        z + .43 * length * s + lift * c,
        tint,
        id,
        w,
      );
    }
    root();
    edge(-1);
    tip();
    root();
    tip();
    edge(1);
  }
  function bough(x, y, X, Y, z, r, R, tint, root, f, id) {
    // The two edges of the trunk differ in value, with occasional bark left bare.
    const bend = range(-.14, .14) * (Y - y);
    let a = x, b = y;
    for (let j = 1; j <= 7; j++) {
      const s = j / 7, t = (j - 1) / 7;
      const q = mix(x, X, s) + bend * 4 * s * (1 - s) + range(-.6, .6) * r * (1 - s);
      const v = mix(y, Y, s), h = mix(r, R, s);
      const support = j === 1 ? root : id;
      const at = j === 1 ? f : t;
      limb(a, b, q, v, z, mix(r, R, t), h, tint, id, t, s, support, at);
      limb(
        a - r * .54 * (1 - t),
        b,
        q - h * .54 * (1 - s),
        v,
        z - .001,
        h * .32,
        h * .26,
        tint * range(1.3, 2.35),
        id,
        t,
        s,
        support,
        at,
      );
      a = q;
      b = v;
    }
  }
  function crown(x, y, z, r, id, tint, near) {
    const count = near ? 105 : 48;
    // A flattened ellipsoid. Material varies between clumps, independently
    // of where they sit in the crown. The geometry determines their shade.
    for (let k = 0; k < count; k++) {
      const a = rng() * tau, d = Math.sqrt(rng());
      const l = d * Math.cos(a), v = d * Math.sin(a);
      const sx = x + r * l, sy = y + r * (v * .47 + .14 * n(x + l * 3, y + v * 2.7));
      const tone = tint * range(.56, 1.32);
      const radius = r * range(.068, .218);
      const h = z + .67 * r * Math.sqrt(1 - d * d) * range(-1, 1);
      for (let j = 0; j < (near ? 9 : 6); j++) {
        const angle = rng() * tau;
        leaf(
          sx,
          sy,
          h,
          Math.cos(angle) * radius * 1.4,
          Math.sin(angle) * radius * .91,
          radius * range(.21, .48),
          tone * range(.69, 1.33),
          id,
          1,
        );
      }
    }
  }
  function tree(p, z, top, spread, lean, near) {
    const x = p * z, h = top * z + 1.15;
    const width = z * spread, r = h * range(.011, .017);
    const trunk = member(0, 0, x, h * .54, z, 3.8 * h ** 1.85, range(.32, .48), h * .28);
    const forkX = x + lean * z * .42, forkY = h * range(.49, .64);
    bough(x, -.15, forkX, forkY, z, r * 1.19, r * .68, -.56, 0, 0, trunk);
    const count = near ? 8 : 5;
    for (let j = 0; j < count; j++) {
      const f = range(.66, 1);
      const u = 2 * j / (count - 1) - 1;
      const tipX = x + lean * z + width * u;
      const tipY = h - width * (.18 + .48 * u * u + range(-.08, .24));
      const id = member(trunk, f, tipX, tipY, z, h * .71, range(.51, .92), width * .41);
      const jointX = mix(forkX, tipX, .41) + range(-.1, .1) * width;
      const jointY = mix(forkY * f, tipY, .68);
      bough(mix(x, forkX, f), f * forkY, jointX, jointY, z, r * .61, r * .29, -range(.46, .8), trunk, f, id);
      for (let k = 0; k < (near ? 3 : 2); k++) {
        const X = tipX + width * range(-.22, .22), Y = tipY + width * range(-.18, .18);
        const tip = member(id, 1, X, Y, z, .75, range(.99, 1.8), .14 * width);
        bough(jointX, jointY, X, Y, z, r * .31, r * .04, -.36, id, 1, tip);
        if (k === 0 && rng() < .33) continue;
        crown(X, Y, z, width * range(.36, .68), tip, range(.68, 1.48), near);
      }
    }
  }
  // Open-grown, salt-pruned crowns and one broken snag.
  tree(.455, 13.8, .60, .146, -.041, true);
  tree(.435, 12.9, .424, .104, -.117, true);
  tree(.625, 12.1, .514, .182, .036, true);
  tree(.838, 10.7, .47, .18, .024, true);
  tree(1.15, 10, .67, .255, -.045, true);
  tree(.349, 19, .248, .096, .025, false);
  tree(.87, 22, .58, .169, -.038, false);
  bough(4.5, .18, 4.19, 3.87, 13.1, .092, .03, -1.03, 0, 0, 0);
  bough(4.32, 2.68, 3.92, 3.03, 13.1, .04, .01, -.84, 0, 0, 0);
  for (let j = 0; j < 43; j++) {
    const z = range(8.1, 26);
    const p = range(4.55 / z, 1.31);
    const x = p * z, h = range(.7, 2.85) + .97 * p;
    const id = member(0, 0, x, h, z, 2.1, range(.68, 1.24), .44);
    crown(x, h, z, range(.98, 2.6), id, range(.65, 1.65), false);
  }
  // Strand vegetation. Long folded blades spring from a common growing tip.
  for (let j = 0; j < 64; j++) {
    const z = range(6.44, 24);
    const x = 4.3 + .036 * z + range(-.47, 2.2);
    const h = range(.6, 1.5);
    const id = member(0, 0, x, h * .51, z, 1.21, range(.9, 2.3), .13);
    crown(x, h * .48, z, h * .86, id, range(.4, 1.16), false);
  }
  for (let i = 0; i < 145; i++) {
    const z = range(6.2, 27.2);
    const x = 3.94 + .039 * z + range(-.86, 2.9);
    const height = range(.41, 2.32) + .39 * n(x, z);
    const id = member(0, 0, x, height * .68, z, .84, range(.88, 1.56), .18);
    const y = .17 + height * .53;
    limb(x, -.32, x, y, z, .05, .039, -.41, id, 0, .6);
    for (let j = 0; j < 46; j++) {
      const a = range(-1.43, 1.43);
      const dx = height * Math.sin(a) * range(.41, .96);
      const dy = height * Math.cos(a) * range(.34, .95);
      const hanging = rng() < .37;
      const bend = height * (hanging ? range(.55, 1.38) : range(.25, .81));
      const tint = hanging ? -range(.39, 1.37) : range(.23, 1.84);
      const r = height * range(.011, .032);
      let X = x, Y = y;
      for (let k = 1; k <= 5; k++) {
        const s = k / 5;
        const q = x + dx * s, v = y + dy * s - bend * s * s;
        limb(
          X,
          Y,
          q,
          v,
          z - .007 * j,
          r * (1.15 - s),
          r * (1 - s),
          tint,
          id,
          .6 + .4 * (k - 1) / 5,
          .6 + .4 * s,
        );
        X = q;
        Y = v;
      }
    }
  }
}
