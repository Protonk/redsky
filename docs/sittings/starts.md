# Can the extra start help?

[The sitting](service.md) · [Firline](../stills/remember/firline/trials.json) · [Monkey’s birthday](../stills/remember/monkeys-birthday/trials.json) · [The Ledge Below](../stills/remember/the-ledge/trials.json)

In [a second experiment](stranger.md) we match the distance from the aim and the service price, then follow the missed place and the receiving stroke separately.

At a single brush's first quote with a nonempty memory, fork the whole room. Change whether that brush gives a quarter of its next request to the colours it missed. Keep the change until the first accepted service, including any retries, then restore the usual rule for the room. In a gallery history this takes away the quarter. In a Plain history it gives the quarter to a brush which has so far only listened. No other brush gets a change of rule. The wells and canvas remain common to all brushes within each copy.

We tried this 110 times on each history. Here a win means **less squared error with the share**. The first two columns of numbers reverse their order twice over a single second.

| Looks after the first quote | Whole film wins | Losses | Ties |
| ---: | ---: | ---: | ---: |
| 1 | 46 | 50 | 124 |
| 5 | 56 | 51 | 113 |
| 15 | 47 | 61 | 112 |

| Window after 15 looks | Wins | Losses | Ties |
| --- | ---: | ---: | ---: |
| Intended starting site | 23 | 38 | 159 |
| 3 × 3 mm | 34 | 44 | 142 |
| 8 × 8 mm | 52 | 47 | 121 |

Of the 45 cases where the quarter alone could pay for the first start, the whole film won 14 times, lost 24 and tied seven at the last reading. For the 48 cases selected specifically for a difference of recipe at equal cost, the counts were seven, eight and 33. A trial can count as a tie even if its paint differs.

## Selection and readings

At looks 15, 45, …, 225 in each history and seat, take the first quote in brush order in each of the four [affordability groups](service.md#the-first-price) present. Only consider the first quote for a memory, as in the census. Also take the first affordable pair with equal price and different recipe. Record it as `recipe` and count it once if it is already the first in `both`. In the records `share` and `plain` mean only the indicated start is possible. The outer key names the history. The three files give the exact look, brush, site and group, and when the altered service was finally paid. The longest wait in that arm was nine looks.

Each hand has the same aim at every site. Decode its three bytes with the studio exponent 2.1 and subtract them from the linear diffuse film. For the whole film sum squared errors over all sites and channels. For a patch, average the signed error in each channel **before** squaring and summing. Use offsets −1 through 1 or −3 through 4 in each axis around the first intended start and clip at the edges. Keep that centre even if the brush goes elsewhere. Each row holds the cost with the share minus the cost without it at three dates, in the order whole, site, small patch, large patch. We call absolute differences up to $10^{-12}$ ties.

The sample favours early brushes, overrepresents changes of affordability and reuses histories. The windows can miss the place that supplied the colour. Counts ignore the size of the effect. These observations give no estimate of a visitor's preference or the frequency of improvements in the gallery.

## Count from the saved trials

From the Paddlewheel checkout root, run `node experiments/paper/read.mjs` with Node 24. The [reader](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/read.mjs) checks both tables against `trials.json` at all three seats, then reports the whole-film outcomes for each selection group on the fifteenth look. Each triple gives wins, losses and ties. It needs only the checkout.

## Repeat the interventions

The [recording instructions](../remember.md#repeat-the-sitting) include this step. If the recordings are still in `$d`, run just

```sh
(cd /path/to/paddlewheel && node experiments/paper/replay.mjs "$d/firline" "$d/monkeys-birthday" "$d/the-ledge")
```

The [replay](https://github.com/Protonk/paddlewheel/blob/main/experiments/paper/replay.mjs) uses the saved sample. It checks the recording against the original inputs, forks the room at each selected look, and checks the time of payment, equality of aims, all four differences at all three dates (absolute tolerance $10^{-12}$) and the material balance. It does not select a fresh sample or measure how often the five groups occur. A changed light history is a different experiment.
