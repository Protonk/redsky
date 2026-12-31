# The second stroke

A clean brush touches two red spots in turn. It finds paint on the second. Shall we make a black stroke beside it?

In `mark.ppm` the **left** painter asks whether the brush carried any paint away. The **right** painter asks whether the hand felt the pickup. Count the strokes before you read the receipts.

## Four spots

Read each panel like a print. The two upper spots are older. The left column gets the gentle pressure and the right column the firmer one. The print puts the studio’s first row at the top, so the black strokes run up to the right. In the studio they run down to the right, along axis byte 64.

At 19 °C, put down two spots of vermilion. Wait 120 seconds, put down another two, then let all four rest for 60 seconds. A spot is one coat on one square millimetre, equal parts pigment and linseed oil. All 25 nL of the oil starts free. Only the ages differ. Changing the oil ratio instead would change how much pigment the brush delivered.

[Mark.lean](Mark.lean) starts the common clock when the younger spots land. Given the same positive binding rate and an older deposit that is still mobile, it identifies the open interval in which **some** common pressure lifts material from the younger spot alone. The lower endpoint is when the older film leaves saturation. It may already be past. The upper endpoint is when the younger film sets at 5% of its binder, or 0.025 coats.

## Read the brush

[The OCaml client](mark.ml) computes both layers locally. It also gives the same instructions to the JavaScript studio, through `Redsky_studio`. Each panel gets its own copy. Each probe starts with an empty brush, room for eight coats and no incoming delivery.

The first line of `mark.txt` gives the old and young free oil in coats, about 0.198 and 0.367. The next four lines give pressure, raw pickup (`taken`) and felt pickup (`picked`). The native name for the last quantity is `seen`.

| Pressure | Older spot | Younger spot | Which painter makes a stroke? |
| --- | --- | --- | --- |
| 0.08000000001 | Nothing | About 1.09 × 10⁻¹¹ coats | Left |
| About 0.206 | Nothing | About 0.137 coats | Both |

The gentle pressure is just above the younger film's yield point. The hand registers transfers **above** 10⁻¹⁰ coats. The firmer pressure is halfway between the two yield points. Both painters park the red residue before loading ivory black. The extra stroke records a decision. Its size comes from the fresh black charge.

[The JavaScript client](mark.mjs) makes the spots again with the installed package, checks both sets of receipts and reads the foot of each stroke. It enlarges each studio site to a square of 16 pixels on a side.

## Give the hand a little more

Change `1e-11` to `1e-9` in the gentle pressure in [mark.ml](mark.ml) and run `sh run.sh` again. Predict which panel will change. Look at the second probe in `mark.txt` to explain it.
