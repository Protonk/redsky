"""Check the final binary64 rounding of six real-valued face readings.

All interval arithmetic uses exact fractions of the measured inputs. The
two exponentials use alternating series and sqrt(2) uses integer square
root. A split at a rounding boundary is inconclusive and fails the check.
"""
from fractions import Fraction as F
from math import isqrt


_SCALE = 1 << 230
_ROOT = isqrt(2 * _SCALE**2)


def _decay(x):
    if not 0 < x < 1:
        raise ValueError("The sampled face check requires 0 < 9t < 1")
    # The alternating terms decrease. Stop before adding the first term
    # smaller than one grid unit. The partial sum is in [k, k+1) units
    # and the error is less than one unit in either direction.
    term = total = F(1)
    n = 0
    while True:
        n += 1
        term *= -x / n
        if abs(term) * _SCALE < 1:
            k = (total * _SCALE) // 1
            return F(k - 1, _SCALE), F(k + 2, _SCALE)
        total += term


def _scale(bounds, factor):
    lo, hi = bounds
    return (lo * factor, hi * factor) if factor >= 0 else (hi * factor, lo * factor)


def _add(a, b):
    return a[0] + b[0], a[1] + b[1]


def _bounds(row):
    m, s, r, stress, head, t, ratio, before = (
        F.from_float(float(row[k]))
        for k in ("m", "s", "r", "stress", "head", "t", "ratio", "rightBefore")
    )
    a, b, c, d = (F.from_float(float(x)) for x in row["neighbours"])
    other = before + ratio * ((a - b) + (c - d))
    slow, fast = _decay(t), _decay(9 * t)
    lower, upper = slow[0] - fast[1], slow[1] - fast[0]
    if lower <= 0:
        raise ArithmeticError("Could not separate the two decay rates")
    cross = lower * _ROOT / (4 * _SCALE), upper * (_ROOT + 1) / (4 * _SCALE)
    mean = m + stress - head
    common = _scale(_add(slow, fast), mean / 2)
    for group, contrast in (("base", s), ("changed", r)):
        q = _add(common, _scale(cross, mean + contrast + stress))
        yield group, "discharge", q
        yield group, "rise", _add((other, other), _scale(q, ratio))
    # Subtract the two expressions before bounding their shared factors.
    dq = _scale(cross, r - s)
    yield "delta", "discharge", dq
    yield "delta", "rise", _scale(dq, ratio)


def check(rows, results):
    """Raise if any reference or either exact bound rounds differently."""
    if len(rows) != len(results):
        raise ValueError("Expected one reference per face")
    margins = []
    for i, (row, result) in enumerate(zip(rows, results)):
        heights = {}
        for group, key, (lo, hi) in _bounds(row):
            if key == "rise":
                heights[group] = (lo, hi)
            reading = float(result[group][key]).hex()
            if float(lo).hex() != float(hi).hex():
                raise ArithmeticError(f"Unresolved rounding at sample {i} {group}.{key}")
            if reading != float(lo).hex():
                raise ArithmeticError(f"Reference mismatch at sample {i} {group}.{key}")
        if "observed" in row:
            # RedSky.separates, applied after the fact. Bound each measured
            # error from above and the absolute signal from below.
            x, y = map(F.from_float, row["observed"])
            ex = max(abs(x - z) for z in heights["base"])
            ey = max(abs(y - z) for z in heights["changed"])
            lo, hi = heights["delta"]
            margin = ex + ey < max(lo, -hi)
            if margin and x == y:
                raise ArithmeticError(f"Indistinguishable within a strict margin at {i}")
            margins.append(margin)
    return margins
