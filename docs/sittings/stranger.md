# Another brush’s colour

[When does the brush forget?](https://github.com/Protonk/paddlewheel/blob/main/MIXING.md) · [Earlier interventions](starts.md) · [Firline](../stills/remember/firline/stranger.json) · [Monkey’s birthday](../stills/remember/monkeys-birthday/stranger.json) · [The Ledge Below](../stills/remember/the-ledge/stranger.json)

At look 15 on the ledge, brush 146 aims at $(202,162,102)$. It missed $(212,174,113)$ on its last look. Brush 148 has a colour just as far on the other side, $(192,150,91)$. Give a quarter of the request to either memory.

| Memory | Request | Recipe | Service |
| --- | --- | --- | ---: |
| Its own | 204.5, 165, 104.75 | Well 105 with half of the draw from 76 | 43 ms |
| Brush 148’s | 199.5, 159, 99.25 | Well 105 with a quarter from 16 | 43 ms |

Both strokes touch the same three places and give up 14.717 nL. After fifteen looks the mean squared error at these three places is 0.000481 with the brush’s own colour and 0.000672 with the other one. At the missed place it is 0.002081 in both rooms. There is a gain we can name. It comes where the brush went next.

At look 165 in Firline, brush 49 does slightly better with brush 145’s colour. The loss over the receiving stroke falls from 0.000188317 to 0.000188259 at the last reading. The missed place is again unchanged between rooms.

At that first touch the brush also gives a little more rose madder. [Did the spot gain any?](https://github.com/Protonk/paddlewheel/blob/main/docs/workshop/madder.md)

## What a different recipe buys

| Seat | Equal-price pairs | Different charges at first contact | Different charges and delivery | Own better | Other better | Ties |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Firline | 8 | 2 | 1 | 0 | 1 | 7 |
| Monkey’s birthday | 8 | 1 | 0 | 0 | 0 | 8 |
| The Ledge Below | 8 | 4 | 1 | 1 | 0 | 7 |

All three readings, after 1, 5 and 15 looks counting the changed service, give the same classification. No missed-place score separates the two choices. A brush can specify a different recipe and already have enough on the hairs. It can also arrive with different paint and leave none we can register. The delivery column requires more than the hand’s resolution of $5\times10^{-9}$ nL at one contact on that stroke.

## Selection before scoring

Use the ordinary histories of [the eighth studio](../eighth.md). Begin at looks 15, 45, …, 225. In each of the eight intervals of fifteen looks take the first paid service with a match, in execution order. Take the first eligible donor in brush order among the brushes yet to work on this look. Use the donor’s actual distance-weighted memory, leaving its register alone.

Match the two quarter-share requests by squared distance from the same aim, with the planner’s weights 0.9, 1.2 and 1 on red, green and blue, to within $10^{-10}$ squared counts. Require positive distance, different recipes, the same wipe and the same price. The ordinary service was accepted. Both can pay for the same travel and path. The [reader](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/stranger.mjs) first selects on an unaltered run, then repeats it, checking the final RGB digest. The second room substitutes the request for that service alone. Check that contact sites, pressures and aims on the stroke agree. Let both rooms continue with the gallery rule.

For each missed contact contributing to the original memory, keep the aim **when it was missed**. Separately take every site of the paid stroke, with its own aim then. Include attempts with zero transfer. In this sample the two sets are disjoint within each trial. Decode each aim byte $c$ as $(c/255)^{2.1}$ and average squared linear reflectance errors over contacts and channels in each set. A gain requires a lower loss in at least one set without an increase in the other. Differences up to $10^{-12}$ count as ties. These are selected services within three shared histories. The two gains tell us little about frequency and nothing about preference by eye.

From the Paddlewheel checkout root, run `node experiments/paper/stranger.mjs --saved` to check the matching and recount the results. With a [fresh tape](../eighth.md#repeat-the-sitting), run `node experiments/paper/stranger.mjs DIR`, then repeat with `DIR --check`. The longest trial ends by look 253. The tape reader checks the entire ordinary input receipt.
