# The studio and its line protocol

## Choosing pressure

[Press](../../examples/ocaml/Press.ml) tries a clean brush at site 20 on
a rested vermilion spot. The OCaml caller chooses each pressure from the
previous pickup. The site's JavaScript painter performs every exchange.
A fresh fork at each trial lets us find material on the brush while the
hand still reports zero, press a little harder and repeat the first result.

From the checkout root with Node 24 on PATH

```sh
dune build --root ocaml @install
export OCAMLPATH="$PWD/ocaml/_build/install/default/lib${OCAMLPATH:+:$OCAMLPATH}"
dune exec --root examples/ocaml ./press.exe -- "$PWD/tools/studio.mjs"
node checks/studio.mjs
```

After installation use `(libraries redsky.studio)` in Dune. The client
uses Unix from OCaml. Pass `~worker:"/path/to/redsky/tools/studio.mjs"`
to [with_studio](redsky_studio.mli) when working outside the checkout.
The worker imports the painter and specimens from that checkout. Use the
handle sequentially inside the callback. Returning or raising drops the
handle, closes the pipes and waits for Node. A copy expires at the end of
its own callback.

For a new painting, supply a light grid. The first step prepares the
hand, then the ordinary exposure hand follows subsequent frames.

```ocaml
open Redsky_studio

let paint () =
  with_studio (Blank (8, 4)) (fun t ->
    let grid = Array.init 32 (fun i ->
      { red = 200; green = 50 + 16 * (i mod 8); blue = 30; angle = 128 }) in
    let opening = step t ~dt:0.2 grid in
    let next = step t ~dt:0.2 grid in
    opening, next, inspect t 12)
```

## Local line protocol v1

Start `node tools/studio.mjs`. Send one space-separated line per request,
beginning with `1` and a command. Read one line back before sending the
next. Replies begin with `ok` followed by numeric fields, or `error`
followed by a message (OCaml raises `Redsky_studio.Error`). Close stdin
to finish. Handles live in one process. Numbers are finite nonnegative decimals, with an optional exponent.
Sites run left to right from zero at the bottom left and rows advance
upward. Time is in seconds.
An interval that would overflow the studio clock is rejected before the
brush or film changes.
Each coat is 50 nL on 1 mm².

| Command after version | Result after ok |
| --- | --- |
| `blank width height` | New handle on the gallery ground, positive integer dimensions up to 262144 sites |
| `early` or `late` | New handle on one of the [8 × 8 twins](../../tools/specimens.mjs), prepared at different times |
| `fork id` | New independent handle including brush, memory and random streams |
| `drop id` | Empty |
| `step id dt` followed by red, green, blue and direction bytes per site | Cumulative film time and contact count |
| `inspect id site` | Time, three RGB bytes, free oil in nL, nine mobile and nine set amounts in nL |
| `rest id dt` | Empty. Advances binding alone |
| `dip id coats oilRatio` followed by eight pigment weights | Manual load in coats (capacity 8). Oil ratio is oil volume per pigment volume |
| `contact id site angle pressure amount travel` | Raw give and take, felt give and take, transfer event (0 or 1), remaining load, all volumes in coats |
| `lift id` | Empty. Parks the manual residue in the tray |

Palette order follows [Oil](../oil.mli), with total oil last for inspection.
Free oil counts inside that total. Angles encode an unoriented axis in one
byte. For byte b the angle is π(b/255 − ½) radians counterclockwise from
the rightward horizontal. Both 0 and 255 are vertical, 128 is nearly
horizontal and 191 rises to the right at about 45°.
Pressure ranges from 0 to 1. The amount offers coats. Travel is positive
in mm. Manual contacts bypass hand planning and memory. Lift a remaining
manual charge before stepping the automatic brushes. The experimenter
can inspect raw transfers even when both felt values are zero.

A local controller can run these lines in order. Both children start at
the same instant. Inspect the parent again to check the intervention.

```text
1 early
1 inspect 1 20
1 fork 1
1 contact 2 20 128 0.46 0 1
1 fork 1
1 contact 3 20 128 0.46 0 1
1 inspect 1 20
1 drop 2
1 drop 3
1 drop 1
```
