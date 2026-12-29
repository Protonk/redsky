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

At departure, the set layer above the primer was 41.05 µm thick. The deepest revision the hand can ask for there is 33.47 µm. With a brush that measures from the primer, even lifting the whole mobile layer leaves more paint than the brush wants. It can never deliver another charge there while this rule holds. In I everything had set. In II there was still 11.444 nL to lift.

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

## How much freshness survives?

[Compare I and II on two dry canvases](https://protonk.github.io/redsky/studies/sitting.html?visit=flor&pair=mobile-level). I measures mobile paint. II also feels the height of the neighbours.

| [I at four seconds](stills/return/flor-open60.png) | [II at four seconds](stills/relief/flor-neighbours.png) |
|---|---|
| ![An island in the distance above the bay](stills/return/flor-open60.png) | ![The island a little less distinct](stills/relief/flor-neighbours.png) |

The first glimpse of the island survives, fainter than before. In the [same three windows](second-sitting.md#two-visits), the island's contrast started at 8.37 counts. One second later the ordinary return had brought it up to 10.78. The neighbour rule got to 9.61, about half the increase. Simply halving the request gave 9.85. The primer rule gave 8.39.

Across the four works, these were the amounts **laid down** in the first fifteenth of a second on returning to the open canvas, in µL. No paint came back onto the brushes in that impression. The last column counts sites already unable to receive paint under the primer rule, out of 96,768. Some of the others may also turn down a particular stroke.

| Painting | Mobile | Primer | Neighbours | Half | Already at the limit |
|---|---:|---:|---:|---:|---:|
| Firline | 14.37 | 0.08 | 12.15 | 7.79 | 72,045 |
| Monkey’s birthday | 22.04 | 0.01 | 15.12 | 12.83 | 77,601 |
| The Ledge | 26.71 | 0.02 | 19.19 | 14.46 | 76,319 |
| Flor | 22.05 | 0.12 | 15.74 | 12.00 | 78,758 |

One reason the primer rule was so severe is the hand's history. Its first lay-in asks for 39 µm multiplied by local tooth. Its later revisions ask for **at most 35.1 µm** with the same multiplier. A place that received the full first charge and kept it until it set can already be out of reach. We changed the rule only on returning to an existing work. Starting with one of these brushes at the first lay-in would be another experiment.

<details>
<summary>How much of the same change did we get?</summary>

For each open canvas, subtract the picture at departure from the one four seconds later. Call that vector of changes in diffuse RGB counts D. Use the ordinary hand's change B as a reference. The coefficient ⟨D,B⟩ / ⟨B,B⟩ measures the component along B. A value of one still allows other changes. It gives no percentage of perceived freshness.

| Painting | Primer | Neighbours | Half |
|---|---:|---:|---:|
| Firline | 0.09 | 0.69 | 0.77 |
| Monkey’s birthday | 0.01 | 0.69 | 0.74 |
| The Ledge | 0.00 | 0.72 | 0.78 |
| Flor | 0.02 | 0.66 | 0.72 |

The neighbour brush delivered **more** paint than the half-change control on the first pass in every painting. After four seconds it had reproduced **less** of the ordinary change in each. In Flor, computing the same measure one minute after the return gives 0.94 for neighbours. The early difference was easy to miss by then.

</details>

## Blue in the cove

[Return to Firline](https://protonk.github.io/redsky/studies/sitting.html?visit=firline&pair=ground). In II the brush found some of the blue Sol had waited for below the wooded point. A minute in, the wet painting had given up a net 139.75 µL. The dry one had gained 5.72 µL.

| [Departure](stills/return/firline-past900.png) | [II after a minute](stills/relief/firline-minute.png) |
|---|---|
| ![Soft blue below the point](stills/return/firline-past900.png) | ![A sharper blue in the cove and small light marks in the pool](stills/relief/firline-minute.png) |

At the 138 site centres in the earlier cove rectangle the mean blue minus red rose from 13.74 to 20.97 counts. The sites lost a net 686 nL. On the sealed canvas with the ordinary brush that colour difference fell to 3.25. These readings use diffuse colour before display lighting. The earlier visit measured the displayed pixels.

In [Monkey’s birthday](https://protonk.github.io/redsky/studies/sitting.html?visit=monkeys-birthday&pair=ground) I liked the breaks in the blue overhead on II. The sand acquired a speckle that made it harder to see the long slope into the sea. At [The Ledge](https://protonk.github.io/redsky/studies/sitting.html?visit=the-ledge&pair=mobile-level), the neighbour rule kept the first return greyer across the bluff. I lost a little of the rust that came up so quickly there. These are choices among trials. The four paintings keep the mobile rule.

## When can the brush ignore height?

On a [three by three support](../experiments/contact.mjs) we raised every site by 10 µm with clear, set oil. In this model the clear oil has no absorption or scattering. The diffuse faces and initial slopes agreed. Across 90 impressions of changing light the ordinary hand made the same 128 touches, including the same pressures, deliveries and pickups. Both inventories balance, including the additional oil on the higher support. This is a finite test of the hand. The display can still use absolute height when spreading a mark.

Raise only the middle site and the hand has a way to notice. In a second trial a 20 µm rise left the centred slope at that site unchanged. It altered the slope one site over enough to turn down a 14-count correction there. The [hand](../site/attention.js) uses a single oblique reading to decide whether to work and how long to wait. Colour and material can supply other evidence of thickness.

There is another way to miss a decision. We loaded two brushes to capacity with white and pressed them into separate samples of madder. One exchanged 19.57 nL, the other 39.57 nL. Both left exactly the original height. When we emptied the brushes on fresh squares, the colours were (229, 181, 206) and (222, 157, 192). A height measurement alone missed a difference that travelled.

## What is the search trying to improve?

We checked every contact in the first four seconds of all 32 returns. The hand has a local aim at each site. Its decision to visit uses the sum of absolute differences in the three colour channels. For each touch we measured this discrepancy just before and just after exchange, using **that touch's aim** for both readings.

| Brush and room | Attempts | Moved paint | Closer | Further away |
|---|---:|---:|---:|---:|
| Mobile, open | 368,847 | 365,093 | 284,952 | 45,772 |
| Mobile, sealed | 412,000 | 276,769 | 135,981 | 26,466 |
| Primer, open | 471,650 | 5,200 | 3,598 | 967 |
| Primer, sealed | 437,199 | 254,173 | 24,123 | 52,510 |
| Neighbours, open | 404,598 | 310,680 | 244,920 | 40,967 |
| Neighbours, sealed | 407,007 | 295,135 | 144,512 | 34,482 |
| Half, open | 372,375 | 371,178 | 304,536 | 45,421 |
| Half, sealed | 412,441 | 278,961 | 137,597 | 22,209 |

A transfer can leave the discrepancy unchanged. Each reading ends at the touch itself. It misses what the remaining charge will do at the next square.

Among the ordinary dry returns, 13.8% of touches that changed the discrepancy made it worse. On the sealed canvases measured from the primer, 68.5% did. In that last group, improvements were large enough to outweigh the many small losses in three paintings. In Monkey’s birthday the total went the other way. Those sums use changing aims and count repeated visits. They measure the decisions taken along a route. They cannot rank the resulting paintings.

The hand chooses a place to work from a colour discrepancy, the relief and its own history. The exchange at that place solves a thickness problem. Sometimes those two decisions work against each other. It is worth asking what the hand could learn from the **colour left by its last touch**. Today it gets a receipt for whether paint moved. At its next look it can see a changed face, but it doesn't compare the result with the aim it had when it touched the site.

[Receipts for each return](stills/relief/receipts.csv) include the counts above. The first five measurements after the three identifying columns refer to the first four seconds. The signed difference sums the changes in discrepancy. The limit column counts sites at the instant of return, before the first touch. First, four and minute refer to cumulative readings at one impression, four seconds and one minute. Change compares the film with departure. Pair compares open with sealed and is reported once per pair. Projections use the corresponding ordinary brush in the same painting. The contrast columns refer only to Flor.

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

<details>
<summary>Count the corrections in a browser</summary>

Run this on the [study catalogue](https://protonk.github.io/redsky/studies/) in the JavaScript console. It prepares a separate sitting in memory. Each hand attempts a site at most once per impression, so the easel's reading before the pass and the film at its end bracket that site's touch. In WebKit the attempt and transfer counts agreed with the independent recorder in every row.

```js
async function measure(id) {
  const { Sitting } = await import(new URL('sittings.js', location.href));
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const room = new Sitting(c, id);
  const wait = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const out = [];
  try {
    for (let t = 0; t < 900; t++) {
      room.step('one');
      if (t % 12 === 11) await wait();
    }
    room.setAside(Date.now());
    for (const rule of ['mobile', 'ground', 'level', 'half']) {
      room.returnAfter(28800, rule, rule, true);
      for (const side of ['open', 'sealed']) {
        out.push({ id, rule, side, contacts: 0, moved: 0, closer: 0, further: 0, difference: 0 });
      }
      for (let t = 0; t < 60; t++) {
        room.step('one');
        room.hands.forEach((s, k) => {
          const r = out.at(k - 2), f = s.surface;
          const { aim, visited } = s.mind;
          function error(a, p) {
            return Math.abs(a[p] - aim[p]) + Math.abs(a[p + 1] - aim[p + 1]) +
              Math.abs(a[p + 2] - aim[p + 2]);
          }
          for (let i = 0; i < f.n; i++) {
            if (!visited[i]) continue;
            r.contacts++;
            if (f.lastMove[i] === f.time) r.moved++;
            const delta = error(f.color, i * 4) - error(s.easel.face, i * 4);
            if (delta < 0) r.closer++;
            if (delta > 0) r.further++;
            r.difference += delta;
          }
        });
        if (t % 12 === 11) await wait();
      }
    }
    return out;
  } finally {
    room.gpu.dispose();
  }
}
console.table(await measure('flor'));
```

Use `firline`, `the-ledge` and `monkeys-birthday` for the other three works. Keep the page visible while the frames run.

</details>
