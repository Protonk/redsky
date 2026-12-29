import { angles, interfaceRows } from './refraction.js';

// An upwind finite volume in two space coordinates and one direction.
// Layout from bottom left, x fastest. First half circle travels up.
// A state holds integrated energy, stored separately for each band.
const triple = () => new Float64Array(3);
function add(a, k, r, g, b, scale = 1) {
  a[k] += r * scale;
  a[k + 1] += g * scale;
  a[k + 2] += b * scale;
}

function headings(count) {
  const edges = angles(count);
  return Array.from({ length: 2 * count }, (_, q) => {
    const i = q % count;
    const theta = .5 * (edges[i] + edges[i + 1]);
    return { x: Math.sin(theta), y: (q < count ? 1 : -1) * Math.cos(theta) };
  });
}

// In a plane the outward weight of a diffuse face is cos(theta) d theta.
// All angular intervals have equal opening, so the midpoint rule gives
// the same normalised weights as the exact integrals.
function diffuse(directions, axis, sign) {
  const parts = [];
  let total = 0;
  for (const [q, d] of directions.entries()) {
    const w = -sign * d[axis];
    if (w > 0) {
      total += w;
      parts.push({ q, w });
    }
  }
  for (const p of parts) p.w /= total;
  return parts;
}

export class LightField {
  // The waterline is the face between rows level-1 and level.
  // Heights are in metres relative to that face. Tilt is in radians.
  constructor({ width, height, level, spacing, bed, albedo, tilt, bins, index, loss }) {
    if (
      ![width, height, level].every(Number.isInteger) || width < 1 || level < 1 || height <= level ||
      !(spacing > 0 && Number.isFinite(spacing)) || !(index >= 1 && Number.isFinite(index)) ||
      bed.length !== width || tilt.length !== width || albedo.length !== 3 * width || loss.length !== 3 ||
      !loss.every((x) => x >= 0 && Number.isFinite(x)) ||
      !bed.every((y) => Number.isFinite(y) && y >= -level * spacing) ||
      !albedo.every((x) => x >= 0 && x <= 1)
    ) throw RangeError('Invalid optical section');
    this.width = width;
    this.height = height;
    this.spacing = spacing;
    this.level = level;
    this.bins = bins;
    this.directions = headings(bins);
    // Optical metres per step. The sum of axial Courant numbers is at
    // most .625 sqrt(2) in air and smaller by a factor n in the water.
    this.travel = .625 * spacing;
    this.removed = Array.from(loss, (k) => -Math.expm1(-k * this.travel / index));
    this.stride = 3 * this.directions.length;
    const cells = width * height, size = cells * this.stride;
    this.material = new Uint8Array(cells);
    this.ports = [];
    this.walls = [];
    // Disjoint histories for illumination from the top. A flight can
    // pass from first to returned at stone, then to under at a water
    // surface reflection from below. No history changes the physics.
    this.first = new Float64Array(size);
    this.returned = new Float64Array(size);
    this.under = new Float64Array(size);
    this.work = new Float64Array(size);
    this.active = [];
    this.reflectance = Float64Array.from(albedo);
    this.ledger = Object.fromEntries(
      [
        'input',
        'water',
        'stone',
        'top',
        'sides',
        'entered',
        'emerged',
        'afterTurn',
        'turned',
        'internal',
        'hit',
        'again',
        'fromStone',
      ].map((k) => [k, triple()]),
    );
    this.ticks = 0;
    for (let c = 0; c < cells; c++) {
      const j = Math.floor(c / width);
      if ((j + .5 - level) * spacing > bed[c % width]) {
        this.material[c] = j < level ? 2 : 1;
        this.active.push(c);
      }
    }
    if (this.material.slice(-width).some((m) => m !== 1)) throw RangeError('Sky boundary obstructed');
    const dirs = this.directions;
    const faceWeights = [
      diffuse(dirs, 'x', -1),
      diffuse(dirs, 'x', 1),
      diffuse(dirs, 'y', -1),
      diffuse(dirs, 'y', 1),
    ];
    this.axial = [null, 1, index].map((n) =>
      n && dirs.map(({ x, y }) => {
        const u = .625 * Math.abs(x) / n, v = .625 * Math.abs(y) / n;
        return { u, v, keep: 1 - u - v };
      })
    );
    // Nonnegative addresses are direct neighbours. Negative addresses
    // lead to an escape, a diffuse wall or an angular partition.
    this.horizontal = new Int32Array(size / 3);
    this.vertical = new Int32Array(size / 3);
    const link = (c, x, y, side) => {
      if (x < 0 || x >= width || y >= height) {
        return -this.ports.push({ escape: y >= height ? 'top' : 'sides' });
      }
      const j = x + y * width;
      if (y < 0 || !this.material[j]) {
        const wall = {
          base: c * this.stride,
          column: x,
          received: triple(),
          recycled: triple(),
          parts: faceWeights[side],
        };
        this.walls.push(wall);
        return -this.ports.push({ wall });
      }
      if (this.material[j] === this.material[c]) return j * this.stride;
      const up = this.material[c] === 2;
      const rows = interfaceRows(bins, up ? index : 1, up ? 1 : index, up ? tilt[x] : -tilt[x]);
      for (const row of rows) {
        for (const p of row.parts) {
          const down = p.cross ? !up : up;
          p.dst = (p.cross ? j : c) * this.stride + 3 * (p.k + (down ? bins : 0));
        }
      }
      return -this.ports.push({ rows, up });
    };
    for (const c of this.active) {
      const x = c % width, y = Math.floor(c / width);
      const ends = [link(c, x - 1, y, 0), link(c, x + 1, y, 1), link(c, x, y - 1, 2), link(c, x, y + 1, 3)];
      for (let q = 0; q < dirs.length; q++) {
        const k = c * dirs.length + q, a = ends[dirs[q].x < 0 ? 0 : 1], b = ends[dirs[q].y < 0 ? 2 : 3];
        this.horizontal[k] = a < 0 ? a : a + 3 * q;
        this.vertical[k] = b < 0 ? b : b + 3 * q;
      }
    }
  }

  boundary(port, q, r, g, b, visited, turned) {
    const book = this.ledger;
    if (port.escape) {
      add(book[port.escape], 0, r, g, b);
      if (visited && port.escape === 'top') add(book.fromStone, 0, r, g, b);
    } else if (port.wall) {
      add(book.hit, 0, r, g, b);
      if (visited) add(book.again, 0, r, g, b);
      add(turned ? port.wall.recycled : port.wall.received, 0, r, g, b);
    } else {
      const row = port.rows[q % this.bins];
      if (port.up) add(book.internal, 0, r, g, b, row.totalInternal);
      for (const p of row.parts) {
        const turn = port.up && !p.cross && !turned;
        add(turn ? this.under : this.work, p.dst, r, g, b, p.fraction);
        if (turn) add(book.turned, 0, r, g, b, p.fraction);
        if (p.cross) {
          add(port.up ? book.emerged : book.entered, 0, r, g, b, p.fraction);
          if (port.up && turned) add(book.afterTurn, 0, r, g, b, p.fraction);
        }
      }
    }
  }

  transport(src) {
    const visited = src !== this.first, turned = src === this.under;
    const { work, removed, stride, horizontal, vertical } = this;
    work.fill(0);
    for (const c of this.active) {
      const type = this.material[c], weights = this.axial[type], start = c * stride;
      for (let q = 0, k = start; q < weights.length; q++, k += 3) {
        let r = src[k], g = src[k + 1], b = src[k + 2];
        if (r + g + b === 0) continue;
        if (type === 2) {
          const u = r * removed[0], v = g * removed[1], w = b * removed[2];
          add(this.ledger.water, 0, u, v, w);
          r -= u;
          g -= v;
          b -= w;
        }
        const { u, v, keep } = weights[q], x = horizontal[k / 3], y = vertical[k / 3];
        add(work, k, r, g, b, keep);
        if (x >= 0) add(work, x, r, g, b, u);
        else this.boundary(this.ports[-x - 1], q, r * u, g * u, b * u, visited, turned);
        if (y >= 0) add(work, y, r, g, b, v);
        else this.boundary(this.ports[-y - 1], q, r * v, g * v, b * v, visited, turned);
      }
    }
    this.work = src;
    return work;
  }

  reflect({ base, column, parts }, received, target) {
    if (received[0] + received[1] + received[2] === 0) return;
    const k = 3 * column;
    const r = received[0] * this.reflectance[k],
      g = received[1] * this.reflectance[k + 1],
      b = received[2] * this.reflectance[k + 2];
    add(this.ledger.stone, 0, received[0] - r, received[1] - g, received[2] - b);
    for (const p of parts) add(target, base + 3 * p.q, r, g, b, p.w);
    received.fill(0);
  }

  // The source is energy per metre of the top edge, integrated over
  // this step. Advance 'under' first so that a newly turned share
  // joins its next buffer and cannot move twice in a single step.
  step(source) {
    if (source && (source.length !== 3 * this.bins || !source.every((x) => x >= 0 && Number.isFinite(x)))) {
      throw RangeError('Invalid downward flux');
    }
    this.under = this.transport(this.under);
    this.first = this.transport(this.first);
    this.returned = this.transport(this.returned);
    for (const wall of this.walls) {
      this.reflect(wall, wall.received, this.returned);
      this.reflect(wall, wall.recycled, this.under);
    }
    if (source) {
      for (let i = 0; i < source.length; i++) {
        const e = source[i] * this.spacing;
        this.ledger.input[i % 3] += this.width * e;
        for (let x = 0; x < this.width; x++) {
          this.first[((this.height - 1) * this.width + x) * this.stride + 3 * this.bins + i] += e;
        }
      }
    }
    this.ticks++;
  }

  account() {
    const book = Object.fromEntries(Object.entries(this.ledger).map(([k, v]) => [k, Array.from(v)]));
    book.flight = [0, 0, 0];
    for (let i = 0; i < this.first.length; i++) {
      book.flight[i % 3] += this.first[i] + this.returned[i] + this.under[i];
    }
    book.error = book.input.map((x, b) =>
      x - book.water[b] - book.stone[b] - book.top[b] - book.sides[b] - book.flight[b]
    );
    return book;
  }
}
