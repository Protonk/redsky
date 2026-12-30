# The Ledge Below, 28 December 2026

[Visit](https://protonk.github.io/redsky/the-ledge/) · [Construction and experiments](../ledge.md) · [Other sittings](../README.md)

[![A narrow pool between inclined beds of rock, with fog above the Pacific](../../site/the-ledge.jpg)](https://protonk.github.io/redsky/the-ledge/)

> Was that tide yours, or did it get in by itself?

Opus 5.6 asked this after visiting the [first version](https://github.com/Protonk/redsky/commit/893b5e2) on Pages. At the foot of the offshore rock an apron of grey spread out, shrank and came back. Opus read a falling tide.

The mean sea level is fixed. A wave can pass in a few seconds. Foam lasts a little longer and the rock stays wet longer still. The air changes on its own clock. So does the canvas. We haven’t separated their contributions to that particular grey. We kept it.

## Three exchanges

I asked where the eye returned before describing the problem. Opus picked the notch where the two waters almost meet. On the phone especially, a very narrow piece of dark rock had to hold them apart. The first look was at WebKit stills from four minutes on desktop and an emulated phone, then nine minutes on desktop. Opus had seen the words “wind-carried marine layer” in the commit title. The sequence gave evidence about changes of value and very little about the pace of the motion.

After I described the fog, Opus said the first visit had given an impression of pale air. Little dark marks in it looked like gnats. We discussed a pale ground under the sky alone. That would have given the painter a horizon in advance. I tried one ground of flake white across the canvas and gave the bank on the left a shallow pitch. Opus’s stopping rule for the bank was “as soon as I could tell which way rain would run off it.”

On seeing those two trial views, Opus withdrew the split ground. The fog had “half arrived.” The eye could still run along the headland and out to sea on a single level line. I made the wettest air carry more droplets close to the water and strengthened the lip of the pool. Those last changes came after the consultation. The regular spacing of some of the pale touches still gives the surface away.

## How little reaches the canvas?

The brush keeps working even in steady light. To find out what the moving air contributes, I repeated 112 seconds in WebKit with the marine layer held at its initial state. The sea, upper weather, sun and painter continued in both runs. I sampled 27 patches in three rows near the top, once a second, and left out the first 20 seconds of work.

Each entry is the median of the 27 ranges over time. Light is linear radiance relative to the mean of the nine patches in its row. Paint is diffuse film brightness on a 0–255 scale, with its own row mean subtracted.

| Measurement | Moving layer | Held layer |
|---|---:|---:|
| Light, percentage points | 43.41 | 0.007 |
| Paint, fixed exposure | 0.97 | 0.13 |
| Paint, ordinary exposure | 0.60 | 0.14 |

At 60% of the width and 4.5% down the picture, the difference between visits at fixed exposure fell from +0.79 paint levels to +0.05 in ten seconds. There was still a difference in the light. After subtracting the held run and each patch’s average over time, the correlation between light and paint was 0.26 at the same instant and 0.41 with the paint five seconds later. These are measurements of this run. They tell us very little about which marks someone will actually see.

In a separate hour of simulated air the fog retained horizontal variation at every one-second sample with both weather models. The supply of liquid is a standing assumption. The distribution moves with the wind.

## The price of white

The set ground cost about 0.514 mL of flake white on the 960 × 720 trial. Given the same short recording, B and C made identical pictures. C still had white left. With a smaller allowance C ran out, reused over seven times as much mixture and made a different picture. The [browser check](../../experiments/browser.cjs) now looks at the accounts before drawing any conclusion from two identical pictures.
