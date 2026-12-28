# What changes when the seat changes?

This is a record of an earlier sitting. See [the current calculation and comparison](common.md) for the four paintings under one instrument.

[Four paintings](https://protonk.github.io/redsky/paintings/) · [Source at the sitting](https://github.com/Protonk/redsky/tree/a729642) · [Running experiments](studio.md#headless-checks-and-stills)

[Jump to the trial on all four landscapes](#letting-all-four-keep-their-own-light) · [Audit and proposed changes](dependencies.md)

## One morning, four sets of instruments

Here is Firline painted four times. The camera, sea, trees, weather and every value of the incident light were held fixed. The name above each image tells us **which painting lent its instruments**.

| Firline | Monkey’s birthday |
| --- | --- |
| ![Warm horizon above the shadowed pool](stills/instruments/firline.png) | ![Bright shore with a pale golden distance](stills/instruments/monkeys-birthday.png) |
| **The Ledge** | **Flor** |
| ![The horizon nearly dissolves into white](stills/instruments/the-ledge.png) | ![The pool is dark again under a light rose sky](stills/instruments/flor.png) |

Look at the narrow band of orange just beyond the last tree. Much of what looks like a change of weather happened after we recorded the light.

| The last exposure, displayed at Firline’s meter reading | A single set of instruments, repeated for all four seats |
| --- | --- |
| ![Unpainted light, mapped for display](stills/instruments/reference.png) | ![All four routes made this same picture with the controls matched](stills/instruments/common.png) |

### Where the differences enter

The [replay](https://github.com/Protonk/redsky/blob/19e4767/experiments/instruments.cjs) records five preparatory exposures and three ordinary ones, 1/15 s apart, on a 512 × 320 canvas. It reads the floating-point optical target before the meter. Each trial starts with a new film. We replay the same arrays, durations and preparation stages through the actual painter constructed for each seat. Firline’s last image and account must agree with an ordinary uninterrupted run.

Each entry below counts distinct **histories**. For two to agree, the samples, film colours, accounts or displayed images in that column must agree at every exposure.

| Trial | Brush samples | Film colours | Accounts | Images |
| --- | ---: | ---: | ---: | ---: |
| Public defaults | 4 | 4 | 4 | 4 |
| `?studio` | 4 | 4 | 4 | 4 |
| Public, match gain and pitch | 1 | 3 | 3 | 3 |
| Also match the white ground | 1 | 2 | 2 | 2 |
| Also match the hand and its reach | 1 | 1 | 1 | 1 |

For this control I used a gain of 1, 2.5 display pixels per contact site, 5 µm of set ground, the following hand and overlapping territories. These values serve to isolate causes. They have no special standing as artistic choices. The last row took 29,535 strokes in WebKit and 29,569 in Chromium. All four agreed within each engine. These comparisons cover eight exposures and the measured outputs. They cannot establish equivalence of every hidden material state or of a long run.

### Before the brush

The [field comparison](../experiments/shared.mjs) gives each landscape seed 61, wind 5.8 m/s, humidity offset zero, temperature 14 °C and fetch 14 km. The weather fields, condensate, wind at the same low point and 32 wave modes agree across the four seats, at preparation and after another five seconds. We get agreement both with public air and, in a separate run, with studio air. Each of the three closed basins keeps its own volume to within 10⁻¹⁰ m³. Flor has no pool. In a temporary copy, multiplying only the island’s fetch by 0.97 caused this check to fail on the wave modes.

For the optical comparison we keep one set of Firline textures, camera, opacity, sun, sampling grid and output target. We draw only the upper cloud pass, once with each compiled program, before adding any low fog. The island program changed the colour at 157,465 of 163,840 pixels in WebKit, and the transmission at 157,432. The Ledge and Flor reproduced Firline. Chromium gave the same split with counts of 157,439 and 157,409. The counts measure exact differences. They say nothing about visibility. The [cloud code](https://github.com/Protonk/redsky/blob/a729642/site/gl/light.js#L75-L90) changes the small-scale distribution of liquid and [how it is lit](https://github.com/Protonk/redsky/blob/a729642/site/gl/light.js#L154-L164).

### Repeat the comparison

Use Node 24 and the [optional Playwright browsers](studio.md#headless-checks-and-stills) in a separate checkout of the version at this sitting. The current experiment has a different purpose.

```sh
git worktree add --detach ../redsky-audit 19e4767
cd ../redsky-audit
npm install --no-save --package-lock=false playwright@1.62.1
node experiments/shared.mjs
STILLS=/tmp/redsky-instruments node experiments/instruments.cjs
ENGINE=chromium node experiments/instruments.cjs
node experiments/instruments.cjs --strict
```

The Pages build runs the field check. The ordinary browser experiment requires the matched control to converge and reports the remaining differences. The extra `--strict` check requires the public replay and upper cloud pass to agree as well. It fails at this sitting. In a disposable checkout I set the same five painting defaults on all seats and removed the two island overrides for cloud material and scattering. The strict check then passed. Keeping this check separate lets us describe the existing differences without making a test demand that they survive.

## Letting all four keep their own light

Here each row has the same geometry, weather, light and time on both sides. On the right I gave every seat the same following hand, reach, ground and pitch from the control. I also changed the meter. These are trial images, 640 × 420 at 0.4 seconds, with the existing landscape optics. The right column changes several instruments together. It shows the stakes of the choice, while the first comparison separates the causes.

| Public | One hand and one meter |
| --- | --- |
| ![Firline, public](stills/instruments/firline-public.jpg) | ![Firline, common instruments](stills/instruments/firline-partial.jpg) |
| ![Monkey’s birthday, public](stills/instruments/monkeys-birthday-public.jpg) | ![Monkey’s birthday, common instruments](stills/instruments/monkeys-birthday-partial.jpg) |
| ![The Ledge, public](stills/instruments/the-ledge-public.jpg) | ![The Ledge, common instruments](stills/instruments/the-ledge-partial.jpg) |
| ![Flor, public](stills/instruments/flor-public.jpg) | ![Flor, common instruments](stills/instruments/flor-partial.jpg) |

The current [meter](https://github.com/Protonk/redsky/blob/a729642/site/painter.js#L174-L189) divides by the geometric mean light level `M`. Before tone mapping it brings that level to `0.143 × gain`, whatever the hour. The painting then supplies the gain.

I tried letting one stop in every four survive adaptation. For each exposure the common multiplier is `0.20 × (M / 0.001)^(1/4) / M`. The reference level 0.001, target 0.20 and quarter power are artistic choices in the renderer’s relative units. This is a trial of a rule the painter can use solely from the light it receives. The trial uses no painting identifier or table of target values.

| Seat | M on the last exposure | Public gain | Equivalent gain from the trial rule |
| --- | ---: | ---: | ---: |
| Firline | 0.000335 | 1 | 1.06 |
| Monkey’s birthday | 0.033849 | 3.85 | 3.37 |
| The Ledge | 0.008897 | 5.06 | 2.42 |
| Flor | 0.008257 | 2.65 | 2.37 |

The Ledge and Flor deliver nearly the same mean light here. The old gains are almost a factor of two apart. With a common response, the bluff darkens, the little outcrop becomes easier to separate from the water and the yellow flowers lose some of their brilliance. I would want to look at that loss for quite a while before moving the meter for all four. These levels will change again when the light transport is shared.
