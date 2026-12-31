function integer(n) {
  if (typeof n === 'bigint' || Number.isSafeInteger(n)) return BigInt(n);
  throw new TypeError('Expected an exact integer');
}

class Rational {
  constructor(n, d) {
    if (!d) throw new RangeError('Zero denominator');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    let a = n < 0n ? -n : n, b = d;
    while (b) [a, b] = [b, a % b];
    this.n = n / a;
    this.d = d / a;
    Object.freeze(this);
  }

  toString() {
    return this.d === 1n ? String(this.n) : this.n + '/' + this.d;
  }

  toJSON() {
    return this.toString();
  }
}

export function q(value, denominator = 1) {
  if (value instanceof Rational) return value;
  if (typeof value === 'string') {
    const parts = /^(-?\d+)(?:\/(\d+))?$/.exec(value);
    if (!parts) throw new TypeError('Expected an integer or a fraction');
    return new Rational(BigInt(parts[1]), BigInt(parts[2] ?? 1) * integer(denominator));
  }
  return new Rational(integer(value), integer(denominator));
}

export function add(a, b) {
  return q(a.n * b.d + a.d * b.n, a.d * b.d);
}

export function sub(a, b) {
  return q(a.n * b.d - a.d * b.n, a.d * b.d);
}

export function mul(a, b) {
  return q(a.n * b.n, a.d * b.d);
}

export function div(a, b) {
  return q(a.n * b.d, a.d * b.n);
}
