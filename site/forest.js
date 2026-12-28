import { mix, noise, random } from './math.js';

// Two transverse coordinates per member. The reaction of each branch spring
// acts on its support, weighted by the attachment's share of tip motion.
export class Forest {
  constructor(seed, plant, shore, substeps = 1) {
    this.substeps = substeps;
    const rng = random(seed + 708);
    const range = (a, b) => mix(a, b, rng());
    this.members = [{ x: 0, y: 0, z: 0, u: 0, v: 0, du: 0, dv: 0 }];
    const member = (parent, f, x, y, z, mass, freq, area) => {
      const omega = 6.283 * freq;
      return this.members.push({
        parent,
        f,
        x,
        y,
        z,
        mass,
        k: mass * omega * omega,
        damping: 0.52 * mass * omega,
        area,
        u: 0,
        v: 0,
        du: 0,
        dv: 0,
      }) - 1;
    };
    const mesh = [];
    const point = (x, y, z, shade, id, w) => mesh.push(x, y, z, shade, id, w);
    function limb(x, y, X, Y, z, r, R, shade, id, start, end, support = id, attach = start) {
      const k = 1 / (Math.hypot(X - x, Y - y) || 1), a = (Y - y) * k, b = (x - X) * k;
      const l = () => point(x - a * r, y - b * r, z, shade, support, attach);
      const h = () => point(X + a * R, Y + b * R, z, shade, id, end);
      l();
      point(x + a * r, y + b * r, z, shade, support, attach);
      h();
      l();
      h();
      point(X - a * R, Y - b * R, z, shade, id, end);
    }
    if (plant) {
      plant({ seed, member, point, limb, rng, range, shore });
      this.geometry = new Float32Array(mesh);
      return;
    }
    function spray(x, y, z, span, drop, shade, id, w, count) {
      // Irregular, split tips and small gaps between shoots.
      for (let j = 0; j < count; j++) {
        const f = range(-1, 1), a = range(0.03, 0.38);
        const dy = drop * range(0.35, 1.48) * (1.22 - 0.58 * Math.abs(f));
        const tint = shade * range(0.52, 1.57);
        point(x + (f * 0.57 - a) * span, y, z, tint, id, w);
        point(x + (f * 0.57 + a) * span, y + drop * 0.2, z, tint, id, w);
        point(x + f * span, y + dy, z, tint, id, w);
      }
    }
    // Rock and low scrub below the stand, in the same depth buffer as the trees.
    const n = noise(seed + 51);
    const bank = (i, j) => {
      const p = -i / 225., depth = 5.3 + 0.32 * j;
      const edge = 4.4 + 26 * Math.exp(4.6 * p) + 2.45 * n(4 * p, 2.7) + 1.18 * n(14 * p, 1);
      const x = depth * p, z = depth;
      const rock = n(x * .66, z * .71) * .48 + n(x * 1.23, z * 1.36) * .21 + n(x * 3., z * 3.) * .11;
      const r = Math.min(1, Math.max(0, (-p - .055) * 2.26));
      const h = Math.min(1.23 * r, .44 * (depth - edge)) + .41 * n(x * .28, z * .19) + rock +
        Math.min(0, (-p - .09) * 32.) - .18;
      const shade = 3. + .65 * rock + .35 * n(47 * p, z * .23);
      return [x, h, z, shade, 0, 0];
    };
    for (let j = 0; j < 110; j++) {
      let a = bank(0, j), b = bank(0, j + 1);
      for (let i = 1; i < 305; i++) {
        const c = bank(i, j), d = bank(i, j + 1);
        if (c[0] / c[2] < -.038 && (a[1] > -.7 || d[1] > -.7)) {
          point(...a);
          point(...b);
          point(...c);
          point(...b);
          point(...c);
          point(...d);
        }
        a = c;
        b = d;
      }
    }
    const tree = (x, y, z, height, breadth, bend, near) => {
      const base = range(0.35, 1.02);
      const radius = height * range(0.006, 0.013);
      const trunk = member(
        0,
        0,
        x,
        y + height * 0.69,
        z,
        2.8 * height ** 1.8,
        range(0.26, 0.47),
        height * (near ? 0.15 : 0.49),
      );
      const curve = range(-0.46, 0.46);
      if (near) {
        limb(x, y, x - .025, y - .84, z, radius, radius * 1.42, -.53, 0, 0, 0);
        for (let j = -2; j <= 2; j++) {
          limb(x, y + .38, x + radius * j * 2.7, y - .4, z, radius * .74, radius * .28, -.39, 0, 0, 0);
        }
      }
      const axis = (f) => x + f * (bend + curve * (1 - f)) + 0.008 * height * Math.sin(9 * f);
      for (let j = 0; j < 12; j++) {
        const f = j / 12, g = (j + 1) / 12;
        limb(
          axis(f),
          y + height * f,
          axis(g),
          y + height * g,
          z,
          radius * (1 - f),
          radius * (1 - g),
          -0.55,
          trunk,
          f * f,
          g * g,
        );
      }
      const low = near ? range(0.16, 0.4) : range(0.01, 0.2);
      const whorls = near ? 49 : 23;
      for (let j = 0; j < whorls; j++) {
        const f = low + (1 - low) * (j + rng()) / whorls;
        const d = j % 2 ? 1 : -1;
        const a = axis(f), b = y + f * height;
        const len = breadth * (0.16 + 1.34 * (1 - f) ** 0.64) * range(0.38, 1.27) * d;
        const dead = near && f < 0.43 && rng() < 0.35;
        const sag = (dead ? -0.51 : range(-0.43, 0.24)) * Math.abs(len);
        const tint = base * range(0.57, 1.46);
        const branch = near
          ? member(
            trunk,
            f * f,
            a + len,
            b + sag,
            z,
            0.13 + 0.68 * Math.abs(len),
            range(0.71, 1.66),
            (dead ? 0.01 : 0.17) * Math.abs(len),
          )
          : trunk;
        let px = a, py = b;
        const segments = near ? 8 : 4;
        for (let k = 1; k <= segments; k++) {
          const q = k / segments;
          const X = a + q * len, Y = b + sag * q + Math.abs(len) * (0.28 * q * (q - 1) + range(-0.04, 0.04));
          const w = near ? q : f * f, prev = near ? (k - 1) / segments : f * f;
          limb(
            px,
            py,
            X,
            Y,
            z,
            0.003 * height * (1.18 - q),
            0.003 * height * (1.05 - q),
            -0.47,
            branch,
            prev,
            w,
            k === 1 ? trunk : branch,
            k === 1 ? f * f : prev,
          );
          const width = height * (near ? 0.03 : 0.057) * range(0.53, 1.41) * (1.1 - 0.36 * q);
          if (!dead && (q > 0.26 || rng() > 0.4)) {
            if (near) {
              const side = width * range(0.3, 1.36) * d;
              const s = width * range(0.25, 0.91);
              limb(X, Y, X + side, Y + s, z, 0.007, 0.002, -0.45, branch, w, w);
              spray(X + side, Y + s, z, width * 0.66, -width * range(0.36, 1.1), tint, branch, w, 8);
              spray(X + side, Y + s, z, width * 0.61, width * 0.56, tint, branch, w, 6);
            }
            spray(X, Y, z, width, -width * range(0.4, 1.42), tint, branch, w, near ? 10 : 5);
            spray(X, Y, z, width * 0.71, width * 0.72, tint, branch, w, near ? 6 : 3);
          }
          px = X;
          py = Y;
        }
      }
      spray(axis(1), y + height, z, height * 0.023, height * 0.056, base, trunk, 1, 13);
    };
    // Receding headland and a line of older trees at its near edge.
    for (let i = 0; i < 178; i++) {
      const s = rng(), p = -1.44 + 1.38 * s;
      const z = 14 + 35 * s * s + range(0, 29);
      const h = (1 - s) ** 0.78;
      const height = (2.6 + 8 * h) * range(0.38, 1.28);
      tree(
        p * z,
        0.05 + h * (z - 14 - 35 * s * s) * 0.16,
        z,
        height,
        height * range(0.13, 0.27),
        range(-0.1, 0.19) * height,
        false,
      );
    }
    for (
      const [p, z, h, r, b] of [
        [-1.13, 8.4, 9.4, 2.5, 0.62],
        [-0.87, 10.9, 10, 2, 0.43],
        [-0.809, 8.6, 6.9, 1.7, 0.58],
        [-0.58, 13, 8.3, 1.72, 0.56],
        [-0.47, 15.8, 6.7, 1.55, 0.36],
        [-0.37, 17, 6.4, 1.45, 0.79],
        [-0.27, 21, 5.1, 1.26, 0.23],
        [-0.77, 6, 7.2, 1.52, 0.4],
      ]
    ) {
      tree(p * z, 0.28, z, h, r, b, true);
    }
    for (let j = 0; j < 82; j++) {
      const p = range(-1.12, -.39), z = range(5.2, 6.2);
      const x = p * z, y = range(-.27, .04) + .12 * n(7 * p, z);
      const a = member(0, 0, x, y + .6, z, .4, range(1.21, 2.3), .065);
      const h = (range(.22, .84) + .44 * Math.exp(-(((p + .79) * 12) ** 2))) * Math.min(1, (-p - .36) * 4.6);
      limb(x, -.36, x + .14, y + h, z, .021, .002, -.52, a, 0, 1);
      for (let k = 0; k < 10; k++) {
        const f = rng();
        spray(x + .14 * f + range(-.14, .14), y + h * f, z, .18, .23, range(.46, 1.2), a, f, 12);
      }
    }
    this.geometry = new Float32Array(mesh);
  }
  step(dt, weather) {
    // Stiff plant joints need a smaller step under the same wind.
    for (let k = 0; k < this.substeps; k++) this.integrate(dt / this.substeps, weather);
  }
  integrate(dt, weather) {
    const nodes = this.members;
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i], a = nodes[n.parent];
      const [u, z] = weather.wind(n.x, n.z, n.y);
      const wind = u - n.du;
      const drag = 0.39 * n.area * Math.hypot(wind, z);
      const x = n.k * (a.u * n.f - n.u) + n.damping * (a.du * n.f - n.du);
      const y = n.k * (a.v * n.f - n.v) + n.damping * (a.dv * n.f - n.dv);
      n.fx = x + drag * wind;
      n.fy = y + drag * (0.23 * z - 0.09 * wind);
      if (n.parent) {
        a.fx -= x * n.f;
        a.fy -= y * n.f;
      }
    }
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i];
      n.du += dt * n.fx / n.mass;
      n.dv += dt * n.fy / n.mass;
      n.u += dt * n.du;
      n.v += dt * n.dv;
    }
  }
}
