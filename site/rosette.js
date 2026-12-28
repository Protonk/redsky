import { mix, tau } from './math.js';

// A succulent in fractured stone. Coordinates here are metres relative
// to the eye. Drag samples height above the root, in the sheltered air.
export function rosette({ member, range, face, quad, vertex, shore }) {
  const x0 = .048, z0 = .52, y0 = shore.ground(x0, z0) + .006;
  const joint = (a, [x, y, z], grams, freq, cm2) =>
    member(a, a ? 1 : 0, x, Math.max(.024, y - y0), z, grams * .001, freq, cm2 * 1e-4);
  function sheet(rows, cols, build) {
    let last;
    for (let j = 0; j <= rows; j++) {
      const row = Array.from({ length: cols + 1 }, (_, i) => build(j / rows, i / cols));
      if (last) { for (let i = 0; i < cols; i++) quad(last[i], last[i + 1], row[i + 1], row[i]); }
      last = row;
    }
  }

  // Leaves fill a spiral from the outer, low whorl to the upright centre.
  // Each has a curved, cupped face and a darker return under the rim.
  for (let i = 0; i < 34; i++) {
    const f = i / 34, a = i * 2.39996 + .26;
    const ca = Math.cos(a), sa = Math.sin(a);
    const span = (.164 - .136 * f) * range(.85, 1.12);
    const rise = (.018 + .067 * Math.sin(1.95 * f)) * range(.82, 1.08);
    const width = range(.033, .046) * (1 - .59 * f);
    const tint = range(.36, 1.1);
    const twist = range(-.52, .52);
    const id = joint(0, [x0 + span * ca, y0 + rise, z0 + span * sa], 24, 3.45, span * width * 3100);
    const leaf = (s, t) => {
      const v = 2 * t - 1, dist = span * s;
      const side = width * Math.pow(Math.sin(Math.PI * s), .68) * (.68 + .74 * s) * v;
      const bend = (v * v * .24 + twist * v) * width * Math.sin(Math.PI * s);
      const x = x0 + dist * ca - side * sa, z = z0 + dist * sa + side * ca;
      const y = y0 + .94 * rise * s + .026 * Math.sin(2.75 * s) + bend;
      const tone = .13 + (.19 + .76 * s + .21 * Math.abs(v) ** 6) * tint;
      return vertex(x, y, z, 2 + tone, id, s * s);
    };
    sheet(12, 6, leaf);
    for (const edge of [0, 1]) {
      const rim = (s) => {
        const p = leaf(s, edge);
        p[1] -= .009 * Math.sin(Math.PI * s);
        p[3] = 2.13;
        return p;
      };
      for (let j = 0; j < 12; j++) {
        quad(leaf(j / 12, edge), leaf((j + 1) / 12, edge), rim((j + 1) / 12), rim(j / 12));
      }
    }
  }
  // Shared rings at the moving joints keep each shoot attached.
  const root = { p: [x0, y0, z0], id: 0 };
  function shoot(base, path, width, grams, frequency, area) {
    const nodes = [base];
    for (const p of path) {
      const id = joint(nodes.at(-1).id, p, grams, frequency, area);
      nodes.push({ p, id });
    }
    // Cardinal spline through the rest joints. In a moving ring the
    // two endpoint displacements interpolate linearly across the span.
    let last;
    for (let j = 1; j < nodes.length; j++) {
      const a = nodes[j - 1].p, b = nodes[j].p;
      const prev = nodes[Math.max(0, j - 2)].p, next = nodes[Math.min(nodes.length - 1, j + 1)].p;
      const spline = (t, k) =>
        mix(a[k], b[k], t * t * (3 - 2 * t)) +
        .5 * t * (1 - t) * ((1 - t) * (b[k] - prev[k]) - t * (next[k] - a[k]));
      for (let i = j === 1 ? 0 : 1; i <= 5; i++) {
        const f = i / 5, x = spline(f, 0), y = spline(f, 1), z = spline(f, 2);
        const angle = Math.atan2(
          spline(f + .02, 1) - spline(f - .02, 1),
          spline(f + .02, 0) - spline(f - .02, 0),
        );
        const r = width * (1 - .53 * (j - 1 + f) / path.length);
        const row = Array.from({ length: 8 }, (_, k) => {
          const dx = r * Math.cos(tau * k / 8), dz = r * Math.sin(tau * k / 8);
          return vertex(
            x - dx * Math.sin(angle),
            y + dx * Math.cos(angle),
            z + dz,
            8.57 - .39 * dz / r,
            nodes[j].id,
            f,
          );
        });
        if (last) { for (let k = 0; k < 8; k++) quad(last[k], last[(k + 1) % 8], row[(k + 1) % 8], row[k]); }
        last = row;
      }
    }
    return nodes;
  }

  // The five folds of the corolla share a dark throat. Unequal lengths,
  // scalloped rims and radial ridges change the normals across each fold.
  function corolla(base, r, turn, tilt, phase, open) {
    const [x, y, z] = base.p, id = base.id;
    const st = Math.sin(turn), ct = Math.cos(turn), sa = Math.sin(tilt), ca = Math.cos(tilt);
    const lobes = Array.from({ length: 5 }, () => range(.82, 1.18));
    function loc(u, v, d, tint) {
      const a = v * ca - d * sa, b = -d * ca - v * sa;
      return vertex(x + r * (u * ct - b * st), y + r * a, z + r * (b * ct + u * st), tint, id, 1);
    }
    sheet(16, 90, (s, t) => {
      const angle = t * tau + phase + .16 * s * s;
      const v = 5 * t, l = Math.floor(v + .5) % 5, a = tau * v;
      const edge = (.5 + .5 * Math.cos(a)) ** .56;
      const waviness = .032 * Math.sin(3 * a + phase) + .021 * Math.cos(7 * angle);
      const lip = mix(.64, .71 + .29 * lobes[l], edge) + waviness;
      const rho = .06 + .22 * s + open * lip * s ** 1.74;
      const h = .22 * edge * s +
        (.115 * Math.sin(2 * a + phase) + .21 * Math.sin(angle * 2.) + .18 * (lobes[l] - 1) * edge) * s * s;
      const reach = 1.01 * s + .35 * Math.sin(2.58 * s) + h + .096 * Math.sin(a) * s ** 4;
      const tone = .016 +
        (.67 + .76 * edge + .26 * Math.sin(2 * a)) * Math.min(1, Math.max(0, (s - .49) * 2.32));
      return loc(rho * Math.cos(angle), rho * Math.sin(angle), reach, 4 + tone);
    });
    for (let j = 0; j < 11; j++) {
      const a = tau * j / 11;
      const u = .157 * Math.cos(a), v = .157 * Math.sin(a);
      const t = range(.91, 1.19);
      face(
        loc(0, 0, .12, 6.1),
        loc(u - v * .11, v + u * .11, t, 6.5),
        loc(u + v * .11, v - u * .11, t, 6.54),
      );
      if (j % 3 === 0) face(loc(u - .047, v, t, 10.3), loc(u + .047, v, t, 10.3), loc(u, v + .065, t, 10.45));
    }
  }
  function bud(base, dx, dy, r, opening) {
    const [x, y, z] = base.p;
    sheet(12, 21, (s, t) => {
      const ridge = .81 + .12 * Math.cos(5 * t * tau + .52 * s) + .065 * Math.sin(3 * t * tau);
      const w = r * ridge * Math.sin(Math.PI * s) ** .79 * (1.15 - .34 * s);
      const d = w * Math.cos(t * tau);
      const hue = opening && s > .68 ? 4.37 + s : 6.17 + .68 * s + .23 * ridge;
      return vertex(
        x + s * dx - d * dy / r * .29,
        y + s * dy + d * dx / r * .29 + .003 * Math.sin(s * Math.PI),
        z + w * Math.sin(t * tau),
        hue,
        base.id,
        1,
      );
    });
  }
  const stem = shoot(
    root,
    [
      [.048, -.301, .499],
      [.05, -.233, .478],
      [.049, -.195, .455],
      [.034, -.152, .447],
      [-.001, -.138, .451],
      [-.040, -.149, .459],
      [-.066, -.169, .469],
      [-.081, -.198, .469],
    ],
    .0056,
    8,
    3.1,
    2.2,
  );
  const full = shoot(stem[4], [[.055, -.148, .438], [.064, -.16, .418]], .0044, 5, 3.05, 12);
  corolla(full.at(-1), .036, -.40, .46, .57, 1);
  const rear = shoot(stem[4], [[.016, -.176, .447], [-.013, -.182, .448]], .0036, 3, 3.1, 4);
  corolla(rear.at(-1), .018, -1.12, 1.12, .51, .72);
  const side = shoot(stem[6], [[-.059, -.131, .468], [-.081, -.138, .46]], .0029, 3, 3.3, 3);
  bud(side.at(-1), -.019, -.023, .008, false);
  bud(stem.at(-1), -.009, -.031, .011, true);
  bud(stem[7], -.022, -.022, .008, false);
  const fork = shoot(
    stem[2],
    [[.088, -.24, .481], [.126, -.248, .485], [.149, -.272, .479]],
    .003,
    3,
    3.7,
    3,
  );
  bud(fork.at(-1), .009, -.030, .009, false);
  const low = shoot(
    stem[1],
    [[.013, -.259, .474], [-.031, -.249, .465], [-.047, -.261, .455]],
    .0028,
    3,
    3.5,
    2,
  );
  bud(low.at(-1), -.009, -.026, .008, false);
  bud(low[2], -.028, -.012, .008, false);
}
