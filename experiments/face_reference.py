"""Evaluate the one-step RedSky.detects comparison on binary64 inputs.

The step, h, viscous clock and kicks are measured. One receiving cell
contributes its old elevation and three unchanged final face discharges.
The pair shares every input except s versus r. The caller checks that
both worlds have the same neighbours, no inlet and no fifth mode.
"""
from decimal import Decimal as D, localcontext
import json
import math
import sys


def binary64(value):
    # JSON.stringify prints a round-tripping decimal, including for integer
    # tokens. Recover the Number first, then convert that value exactly.
    if type(value) not in (float, int) or not math.isfinite(value):
        raise ValueError("Expected a finite binary64 number")
    return D.from_float(float(value))


def evaluate(row, matrix):
    m, s, r, stress, head, t, ratio, before = (
        binary64(row[k]) for k in ("m", "s", "r", "stress", "head", "t", "ratio", "rightBefore")
    )
    # Lean assumes t > 0 and ratio != 0. The wet face is oriented toward
    # the receiver in both directions here, so the grid ratio is positive.
    if not (t > 0 and ratio > 0 and binary64(row["h"]) > 0 and s != r):
        raise ValueError("Need distinct contrasts and a positive depth, clock and receiving ratio")
    axis, faces = row["axis"], row["neighbours"]
    if axis not in ("x", "z") or not isinstance(faces, list) or len(faces) != 4:
        raise ValueError("Expected four receiver discharges and an x or z face")
    rest = list(map(binary64, faces))
    if rest[0 if axis == "x" else 2] != 0:
        raise ValueError("The tested incoming face must be omitted from the fixed neighbours")
    east_in, east_out, sea_in, sea_out = rest
    other = before + ratio * (east_in - east_out + sea_in - sea_out)

    # Head is the negative of the signed pressure kick. The imposed upper
    # impulse adds the same discharge to the mean and the contrast.
    slow, fast = (-t).exp(), (-9 * t).exp()
    coupling = D(2).sqrt() / 4
    total = m + stress - head

    def receive(contrast):
        kicked = contrast + stress
        if matrix:
            # Direct expansion of Water.step / Water.meanStep.
            c, d = (slow + fast) / 2, (slow - fast) * coupling
            q = (c + d) * total + d * kicked
        else:
            # Resolve the post-kick mean into its two decaying contributions.
            low = total / 2 + coupling * (total + kicked)
            q = low * slow + (total - low) * fast
        return {"discharge": q, "rise": other + ratio * q}

    base, changed = receive(s), receive(r)
    if matrix:
        delta = {k: changed[k] - base[k] for k in base}
    else:
        dq = coupling * (slow - fast) * (r - s)
        delta = {"discharge": dq, "rise": dq * ratio}
    return {"base": base, "changed": changed, "delta": delta}


def reference(row):
    # Check all six values with 40 more digits, including subtracting the
    # two nearly equal heights. Raise precision when cancellation demands
    # it. Agreement is a numerical cross-check, without certified rounding.
    with localcontext() as ctx:
        for precision in (90, 180, 360, 720, 1440):
            ctx.prec = precision
            result = evaluate(row, matrix=False)
            ctx.prec += 40
            check = evaluate(row, matrix=True)
            if not all(abs(check[group][k] - value) <= abs(value) * D("1e-60")
                       for group, fields in result.items() for k, value in fields.items()):
                continue
            sign = 1 if row["r"] > row["s"] else -1
            if all(sign * v > 0 for v in result["delta"].values()) and all(
                sign * (result["changed"][k] - v) > 0 for k, v in result["base"].items()
            ):
                return {group: {k: str(v) for k, v in fields.items()} for group, fields in result.items()}
    raise ArithmeticError("Unresolved directional comparison at higher decimal precision")


def self_test():
    # Cancel both kicked discharges exactly. The neighbours supply 3,
    # so the receiving height starts at -1 and finishes at 1/2.
    for axis, faces in [("x", [0, 3, 11, 5]), ("z", [11, 3, 0, 5])]:
        case = dict(m=.25, s=-.125, stress=.125, head=.375, rightBefore=-1,
                    h=.25, t=.01, ratio=.5, axis=axis, neighbours=faces)
        for sign in (-1, 1):
            r = math.nextafter(case["s"], sign)
            result = reference(dict(case, r=r))
            if D(result["base"]["discharge"]) != 0 or D(result["base"]["rise"]) != D(".5"):
                raise ArithmeticError("Incorrect pressure, wind or neighbour sign")
            # The smallest change from zero requires more than 90 digits
            # to distinguish the complete receiving heights.
            tiny = reference(dict(case, s=0, r=math.nextafter(0, sign)))
            if sign * D(tiny["delta"]["rise"]) <= 0:
                raise ArithmeticError("Lost the sign of a subnormal contrast")


if __name__ == "__main__":
    self_test()
    rows = json.load(sys.stdin, parse_int=float)
    if not isinstance(rows, list):
        raise ValueError("Expected an array of face records")
    results = [reference(row) for row in rows]
    if "--bounds" in sys.argv:
        from face_bounds import check
        margins = check(rows, results)
        if margins:
            if len(margins) != len(results):
                raise ValueError("Supply observations for every trial or none")
            for result, margin in zip(results, margins):
                result["margin"] = margin
    json.dump(results, sys.stdout, allow_nan=False)
