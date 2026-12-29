# What the brush leaves

[A second sitting](second-sitting.md) · [Try the brushes](https://protonk.github.io/redsky/studies/sitting.html?visit=flor&pair=ground) · [The contact in Lean](../formal/README.md#what-the-brush-can-leave)

| [Flor at departure](stills/minute/flor/7.png) | [Four seconds later in II](stills/relief/flor-four.png) |
|---|---|
| ![A dark centre in the flower](stills/minute/flor/7.png) | ![A few specks of gold in the throat](stills/relief/flor-four.png) |

The little gold marks were one of the things Sol went looking for in the second sitting. This time we found a way to get one back by making it impossible for the brush to put any paint there.

[Repeat the visit](https://protonk.github.io/redsky/studies/sitting.html?visit=flor&pair=ground). The first minute takes a while. Once the hand stops, choose **II**, then **Continue**. Pause after a few seconds. **Before** shows the painting at departure. **I** shows the same brush at work on a canvas that dried during the eight hours away.

Under **What happened in the studio?** choose another pair and **Rewind and try**. One rule compares the open canvas in I with the sealed canvas in II. A pair of different rules compares two copies of the open canvas. All these experiments start at the return. They leave the first sitting and the four public paintings intact.

## One square millimetre

We chose the square after looking at the pictures. Its centre lies near (380.83, 227.50) in the 640 × 420 image, measured from the upper left. It is site 44388 on the support. The [complete record](stills/relief/flor.json) includes the contacts on all eight copies.

At departure, the set layer above the primer was 41.05 µm thick. The deepest revision the hand can ask for there is 33.47 µm. With a brush that measures from the primer even lifting the whole mobile layer leaves more paint than the brush wants. It can never deliver another charge there while this rule holds. In I everything had set. In II there was still 11.444 nL to lift.

On II the hand came back seven times in four seconds. It took away 11.439 nL and left 0.005 nL of the original mobile layer. It laid down nothing. The diffuse face changed from (84, 62, 52) to (179, 138, 56). The set backing had been (179, 139, 56) all along.

At the fourth touch, 31 frames into the return, the local aim was (63, 39, 28). The face went from (127, 76, 53) to (156, 105, 54). The sum of absolute channel errors went from 126 to 185 **against the same aim**. Six of the seven touches increased that error. The hand could see a reason to return. The brush could only take. Neither had been told to find gold.

These are values in the painter's diffuse colour calculation. The visitor sees several nearby deposits under the final display lighting. The one square bears on a small part of a mark.

## Four ways to ask

Let T be the requested thickness, including tooth, M the mobile layer, D the set paint above the primer and H the whole height. The [brush](../site/box.js) requests a **net change** at the instant of contact.

| [Rule](../site/relief.js) | Request |
|---|---|
| Mobile paint, the ordinary hand | T − M |
| Above the primer | T − M − D |
| Neighbours | Half of (T − M) plus half of (mean adjacent H − H) |
| Half the change | Half of (T − M) |

The mean includes the four nearest sites, fewer at an edge. A previous contact in the same stroke can have changed it. The neighbour rule puts equal weight on two squared errors, missing the requested mobile thickness and missing the surrounding surface. Half the change substitutes the present height for the neighbouring mean. It controls for simply reducing the request. We chose the equal weights and the extent of contact for this experiment. The neighbour reading is a model of local contact, without a bristle bending calculation.

The hand still chooses its path, mixture and pressure. Potential pickup, capacity, actual exchange, drying and the charge carried onwards are the same calculations in each trial. An early change in a load can affect service time and the route before even the first impression ends. The copies share every exposure. Only their first touch is required to agree on position and pressure.

[Contact.lean](../formal/Contact.lean) shows exactly which requested changes the exchange can realize. It also gives the condition that excluded delivery at the gold mark. A single contact solves a constrained thickness problem. That leaves the much larger question of what the continuing hand and the paint together are searching for.

## Repeating the experiment

Use the [browser setup](studio.md#headless-checks-and-stills). We used WebKit on Apple Silicon with instrument 7 at 640 × 420 and the ordinary 384 × 252 support. The five preparatory impressions and first 900 exposures use the ordinary hand. We then compare four pairs for up to another 900 exposures at 15 per second.

```sh
node experiments/pages.mjs
node experiments/contact.mjs
d=$(mktemp -d)
STEPS=900 node experiments/relief.cjs "$d/four"
RELIEF="$d/four" node experiments/sitting-return.cjs
WATCH=380,227,1,1 node experiments/relief.cjs "$d/gold" flor
STEPS=900 WATCH=214,289,37,10 node experiments/relief.cjs "$d/cove" firline
```

The [recorder](../experiments/relief.cjs) saves the paintings, light and measurements. WATCH selects a half-open screen rectangle by left, top, width and height. If it contains exactly one nominal contact centre, the record includes its individual touches. [The browser check](../experiments/sitting-return.cjs) repeats all seven comparisons through the controls and compares the PNGs on the same machine at departure and four seconds.
