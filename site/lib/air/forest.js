import { mix, random } from '../base/math.js';

// Two transverse coordinates per member. The reaction of each branch spring
// acts on its support, weighted by the attachment's share of tip motion.
export class Forest {
  constructor(seed, plant, shore) {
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
    // Builders put the solid relief first. A fixed joint can equally well
    // belong to a stalk or a bird, so immobility cannot identify ground.
    this.groundVertices = 0;
    const endGround = () => {
      this.groundVertices = mesh.length / 6;
    };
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
    plant({ seed, member, point, limb, rng, range, shore, endGround });
    this.maxStep = stableStep(this.members);
    this.geometry = new Float32Array(mesh);
  }
  step(dt, weather) {
    const count = Math.ceil(dt / this.maxStep);
    for (let k = 0; k < count; k++) {
      this.integrate(dt / count, weather);
    }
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

// Absolute row sums bound the mass-normalised stiffness and damping.
// A spring with attachment f contributes [1,-f]ᵀ[1,-f] times its k.
// Reserve drag at 14 m/s. For the linearised symplectic Euler step keep
// dt² K + 2 dt D < 4, with a safety factor on dt. This is an estimate,
// not a guarantee for gusts and nonlinear drag.
export function stableStep(nodes) {
  const k = nodes.map((n) => n.k * (1 + (n.parent ? n.f : 0)));
  const d = nodes.map((n) => n.damping * (1 + (n.parent ? n.f : 0)) + .78 * 14 * n.area);
  for (const n of nodes) {
    if (n.parent) {
      k[n.parent] += n.k * n.f * (1 + n.f);
      d[n.parent] += n.damping * n.f * (1 + n.f);
    }
  }
  let stiffness = 0, damping = 0;
  for (let i = 1; i < nodes.length; i++) {
    stiffness = Math.max(stiffness, k[i] / nodes[i].mass);
    damping = Math.max(damping, d[i] / nodes[i].mass);
  }
  return .82 * 4 / (Math.sqrt(damping * damping + 4 * stiffness) + damping);
}
