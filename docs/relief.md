# What the brush leaves

[A second sitting](second-sitting.md) · [Try the brushes](https://protonk.github.io/redsky/studies/sitting.html?visit=firline&pair=ground) · [The contact law](../formal/Contact.lean)

A dried stroke still occupies space. When the brush comes back it can measure the mobile paint, the distance above the primer or a rise from one deposit to the next. Which difference will another stroke leave behind?

The historical comparisons below use the receipts for the three landscapes from [instrument 7](https://github.com/Protonk/redsky/blob/13713a47876b8eeec84f505fe189aba436d3afec/docs/relief.md). The totals below are sums of those rows. The live study runs the current instrument. Under **What happened in the studio?** choose a pair and **Rewind and try** to put the hands back at the same moment.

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

[Contact.lean](../formal/Contact.lean) shows exactly which requested changes the exchange can realize. A single contact solves a constrained thickness problem. That leaves the much larger question of what the continuing hand and the paint together are searching for.

## How much freshness survives?

[Compare I and II on two dry canvases](https://protonk.github.io/redsky/studies/sitting.html?visit=firline&pair=mobile-level). I measures mobile paint. II also feels the height of the neighbours.

Across the three works, these were the amounts **laid down** in the first fifteenth of a second on returning to the open canvas, in µL. No paint came back onto the brushes in that impression. The last column counts sites already unable to receive paint under the primer rule, out of 96,768. Some of the others may also turn down a particular stroke.

| Painting | Mobile | Primer | Neighbours | Half | Already at the limit |
|---|---:|---:|---:|---:|---:|
| Firline | 14.37 | 0.08 | 12.15 | 7.79 | 72,045 |
| Monkey’s birthday | 22.04 | 0.01 | 15.12 | 12.83 | 77,601 |
| The Ledge Below | 26.71 | 0.02 | 19.19 | 14.46 | 76,319 |

One reason the primer rule was so severe is the hand's history. Its first lay-in asks for 39 µm multiplied by local tooth. Its later revisions ask for **at most 35.1 µm** with the same multiplier. A place that received the full first charge and kept it until it set can already be out of reach. We changed the rule only on returning to an existing work. Starting with one of these brushes at the first lay-in would be another experiment.

<details>
<summary>How much of the same change did we get?</summary>

For each open canvas, subtract the picture at departure from the one four seconds later. Call that vector of changes in diffuse RGB counts D. Use the ordinary hand's change B as a reference. The coefficient ⟨D,B⟩ / ⟨B,B⟩ measures the component along B. A value of one still allows other changes. It gives no percentage of perceived freshness.

| Painting | Primer | Neighbours | Half |
|---|---:|---:|---:|
| Firline | 0.09 | 0.69 | 0.77 |
| Monkey’s birthday | 0.01 | 0.69 | 0.74 |
| The Ledge Below | 0.00 | 0.72 | 0.78 |

The neighbour brush delivered **more** paint than the half-change control on the first pass in every painting. After four seconds it had reproduced **less** of the ordinary change in each.

</details>

## The same choice on today’s canvases

We repeated the short return with [instrument 9](https://github.com/Protonk/redsky/tree/556fcee) in WebKit. After a minute of painting and eight hours away, how much does the brush deliver on its first pass? After four seconds, how closely does the change in colour follow the change the ordinary brush would have made?

| Open canvas | Neighbours, µL | Half, µL | Neighbours, projection | Half, projection |
|---|---:|---:|---:|---:|
| Firline | 12.10 | 8.26 | 0.665 | 0.737 |
| Monkey’s birthday | 15.88 | 13.60 | 0.685 | 0.726 |
| The Ledge Below | 16.21 | 11.70 | 0.687 | 0.749 |

The same result held at all three seats. Feeling the height of neighbouring deposits put more paint on the canvas. Simply halving the request preserved more of the ordinary brush’s change in colour. The projection counts only the component along that change, across all sites and colour channels. It cannot tell us which marks a visitor could find again.

## Blue in the cove

These observations belong to the earlier sitting with instrument 7.

[Return to Firline](https://protonk.github.io/redsky/studies/sitting.html?visit=firline&pair=ground). In II the brush found some of the blue Sol had waited for below the wooded point. A minute in, the wet painting had given up a net 139.75 µL. The dry one had gained 5.72 µL.

| [Departure](stills/return/firline-past900.png) | [II after a minute](stills/relief/firline-minute.png) |
|---|---|
| ![Soft blue below the point](stills/return/firline-past900.png) | ![A sharper blue in the cove and small light marks in the pool](stills/relief/firline-minute.png) |

At the 138 site centres in the earlier cove rectangle the mean blue minus red rose from 13.74 to 20.97 counts. The sites lost a net 686 nL. On the sealed canvas with the ordinary brush that colour difference fell to 3.25. These readings use diffuse colour before display lighting. The earlier visit measured the displayed pixels.

In [Monkey’s birthday](https://protonk.github.io/redsky/studies/sitting.html?visit=monkeys-birthday&pair=ground) I liked the breaks in the blue overhead on II. The sand acquired a speckle that made it harder to see the long slope into the sea. At [The Ledge Below](https://protonk.github.io/redsky/studies/sitting.html?visit=the-ledge&pair=mobile-level), the neighbour rule kept the first return greyer across the bluff. I lost a little of the rust that came up so quickly there. These are choices among trials. The three paintings keep the mobile rule.

## When can the brush ignore height?

On a [three by three support](../experiments/contact.mjs) we raised every site by 10 µm with clear, set oil. In this model the clear oil has no absorption or scattering. The diffuse faces and initial slopes agreed. Across 90 impressions of changing light the ordinary hand made the same 128 touches, including the same pressures, deliveries and pickups. Both inventories balance, including the additional oil on the higher support. This is a finite test of the hand. The display can still use absolute height when spreading a mark.

Raise only the middle site and the hand has a way to notice. In a second trial a 20 µm rise left the centred slope at that site unchanged. It altered the slope one site over enough to turn down a 14-count correction there. The [hand](../site/attention.js) uses a single oblique reading to decide whether to work and how long to wait. Colour and material can supply other evidence of thickness.

There is another way to miss a decision. We loaded two brushes to capacity with white and pressed them into separate samples of madder. One exchanged 19.57 nL, the other 39.57 nL. Both left exactly the original height. When we emptied the brushes on fresh squares, the colours were (229, 181, 206) and (222, 157, 192). A height measurement alone missed a difference that travelled.

## What is the search trying to improve?

We checked every contact in the first four seconds of the 24 returns here. The hand has a local aim at each site. Its decision to visit uses the sum of absolute differences in the three colour channels. For each touch we measured this discrepancy just before and just after exchange, using **that touch's aim** for both readings.

| Brush and room | Attempts | Moved paint | Closer | Further away |
|---|---:|---:|---:|---:|
| Mobile, open | 273,622 | 270,110 | 204,843 | 36,724 |
| Mobile, sealed | 298,273 | 200,431 | 95,200 | 17,758 |
| Primer, open | 335,228 | 3,436 | 2,318 | 626 |
| Primer, sealed | 311,322 | 186,124 | 18,280 | 33,688 |
| Neighbours, open | 296,067 | 230,432 | 177,350 | 33,163 |
| Neighbours, sealed | 294,212 | 215,094 | 102,711 | 23,814 |
| Half, open | 277,273 | 276,128 | 220,163 | 37,746 |
| Half, sealed | 298,648 | 201,231 | 97,953 | 15,176 |

A transfer can leave the discrepancy unchanged. Each reading ends at the touch itself. It misses what the remaining charge will do at the next square.

Among the ordinary dry returns, 15.2% of touches that changed the discrepancy made it worse. On the sealed canvases measured from the primer, 64.8% did. In that last group, improvements were large enough to outweigh the many small losses in two paintings. In Monkey’s birthday the total went the other way. Those sums use changing aims and count repeated visits. They measure the decisions taken along a route. They cannot rank the resulting paintings.

The hand chooses a place to work from a colour discrepancy, the relief and its own history. The exchange at that place solves a thickness problem. Sometimes those two decisions work against each other. It is worth asking what the hand could learn from the **colour left by its last touch**. Today it gets a receipt for whether paint moved. At its next look it can see a changed face, but it doesn't compare the result with the aim it had when it touched the site.

[Receipts for each return](stills/relief/receipts.csv) include the counts above. The first five measurements after the three identifying columns refer to the first four seconds. The signed difference sums the changes in discrepancy. The limit column counts sites at the instant of return, before the first touch. First, four and minute refer to cumulative readings at one impression, four seconds and one minute. Change compares the film with departure. Pair compares open with sealed and is reported once per pair. Projections use the corresponding ordinary brush in the same painting.

## Repeating the experiment

Use the [browser setup](studio.md#headless-checks-and-stills). Both runs used WebKit on Apple Silicon at 640 × 420 and the ordinary 384 × 252 support. The five preparatory impressions and first 900 exposures use the ordinary hand. We then compare four pairs for up to another 900 exposures at 15 per second.

```sh
node experiments/pages.mjs
node experiments/contact.mjs
d=$(mktemp -d)
STEPS=900 node experiments/relief.cjs "$d/views"
RELIEF="$d/views" node experiments/sitting-return.cjs
STEPS=60 node experiments/relief.cjs "$d/short"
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
console.table(await measure('firline'));
```

Use `the-ledge` and `monkeys-birthday` for the other two works. Keep the page visible while the frames run.

</details>
