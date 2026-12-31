# What belongs in experiments?

A proposal for the [106 files at 09c0b6a](https://github.com/Protonk/redsky/tree/09c0b6a874913d6fec89da7a1627e62a9c0fef05/experiments). There were 104 before the two paper readers. No files have moved. Retire this list with the last move.

A reader should be able to see the evidence, say what varied and repeat the comparison. Keep an unfinished experiment if we can describe that encounter and the answer still matters. A study gives someone a small world to operate. A sounding lets them ask a question of a painting. The paper owes them a way to check a claim.

I would keep eleven questions under `experiments/studies/`, `experiments/soundings/` and `experiments/paper/`. They would share 27 files. Move 53 checks and 12 tools out. Delete 14 programs. Each filename below is relative to the current `experiments/`.

## Retire first

| Completed work | Files to remove | What survives |
| --- | --- | --- |
| Tuning the paintings | `reflection.cjs`, `return.cjs`, `sea.cjs`, `veil.cjs`, `sitting.cjs` | The slower sea, light returned by the beach and marine layer are in the paintings. Keep the optical and clock checks. Consolidate any unique checks of the old sitting in the browser tests. |
| A particular rock, four relief rules, a search for twins and the temperature survey | `notch.cjs`, `relief.cjs`, `twins.cjs`, `cooling.mjs` | The [notch](docs/minute.md#the-foot-of-the-rock) is a reported observation. Studies V and I let a visitor try relief and white. Put the four room settings into [Compare painters](docs/compare.md#when-did-the-room-cool). Keep the two historical receipts with their original reader revision. |
| Sixteen visitors | `diary.cjs`, `visitors.mjs` | Keep the [diaries and the key](docs/sittings/looks.md) together. A fresh visit can start from the common recorder. Drop the scripts that ran those sessions. |
| Extra parameter sweeps | `pollen-light.cjs`, `ridge-sun.mjs`, `tracers.mjs` | Keep the transport bounds, area account and the check on markers advected by end velocity versus mean velocity. Extract those checks before dropping the six pool variants. The ridge study already carries the measured light comparison. |

Remove the old drivers outright. Cite the revision that made a historical observation where available. If we only know the last revision of a driver, say so. A later version of a script cannot establish the provenance of an earlier picture.

## Give each remaining experiment a reader

### Studies · 10 files

Keep the controls on the [existing pages](https://protonk.github.io/redsky/studies/). The files here make or explain something that a visitor can see there.

| Where | What a visitor can do | Source |
| --- | --- | --- |
| [IV · The clearing](docs/sittings/clearing.md) | Hold the tree or the sky still and see when the hand returns to the opening. Give fresh runs and the historical crop separate dates. | `clearing.cjs` |
| [V · A second sitting](docs/second-sitting.md) | Open the same departure twice. Compare the first touch after a wait with the immediate one. | `return-visit.cjs` |
| [VI · Sluggish light](docs/sluggish.md) | Narrow the aperture. See which return reaches half its recorded energy first. Put the time plot beside the section. | `aperture.mjs` |
| [IX · The division of the hours](docs/hours.md) | Keep the labour fixed. Compare the same minute, its oil and its accounts under three allocations. | `hours-record.cjs`, `hours-run.mjs`, `hours-plates.cjs` |
| [X · The unseen ridge](docs/ridge.md) | Compare the hidden ridge with open sky. Let the viewer distinguish light changing at the opening from air arriving later. | `ridge-browser.cjs`, `ridge-pack.mjs`, `ridge-start.cjs`, `ridge-sweep.cjs` |

The other studies already put the question on the page. Their tests and plate writers can live with the checks. [Study III](docs/studio.md#which-morning-is-in-the-catalogue) is a useful test of the move. The published plate has a source revision, and the same dose under today's light gives a different picture.

### Soundings · 8 files

| Question | What to put in the reader's hands | Source |
| --- | --- | --- |
| [What changed?](docs/looking.md) | Seven views, then the light and oil at a chosen place. Reveal which clock was held and what the instruments read after looking. | `visits.cjs`, `passages.cjs` |
| [Where did the wave lose its direction?](docs/bundle.md#where-the-crossing-fades) | Pick one strip of sea. Compare direction in the aim, the last attempted mark and the paint. Reverse time as a control. | `crossing.cjs` |
| [Which difference reached the next cell?](docs/precision.md) | Start with one pair of currents. Show the prediction over the reals, the stored heights and the input that made them agree or part. Make the larger sweep an optional repeat. | `precision.mjs`, `face-trials.mjs`, `face_bounds.py`, `face_reference.py`, `prehistory.mjs` |

### Paper · 9 files

| Claim to test | Smallest useful specimen | Source |
| --- | --- | --- |
| [A missed contact can matter later](docs/remember.md#where-to-find-a-reading) | Read the three misses and two abandoned quotes. Recompute four requests. Find where the oil first differs and where the first change in colour appears. | `windows.mjs`, `remember.mjs`, `service.mjs`, `paper/read.mjs`, `paper/replay.mjs` |
| [Seven studios can predict the wrong sign for the eighth](MIXING-PLAN.md#check-the-historical-arithmetic) | Start with the saved projections. Let a reader omit one studio and compare the prediction with the observation. Keep instrument 7 separate from a new exchange. | `reunion.mjs`, `reunion-report.mjs`, `exchange.mjs` |
| [Waiting can reveal a difference in oil](docs/reunion.md#one-number-under-the-paint) | Two deposits and one pressure test on fresh copies at each date. Show a wait that separates them and another that no longer does. | `afterimage.mjs` |

### The first experiment I would reshape

Start with the wave strip. [Column nine](docs/bundle.md#which-part-of-the-wave) came last for direction in the light over Monkey’s birthday and first in the displayed painting in a fresh run. Its own score fell. Give the reader the sixteen columns together. Let them choose one before seeing any scores, then hold it fixed from light to oil. Show the reading for that column beside the reading for the whole rectangle. Leave the controls in Soundings and the hand unaware of the choice.

## Move the supporting work

Keep each file with its caller. Where a check also takes a plate, keep that option with the check. The material calibration needs its [external reflectance file](docs/materials.md). The three Lean readers must remain executable from [the pinned build](formal/check.sh).

| Destination | Responsibility | Current files |
| --- | --- | --- |
| `tools/` | Publish the site | `pages.mjs`, `painting-notes.mjs`, `particulars.mjs` |
| | Inspect a device or make a still | `browser.cjs`, `benchmark.py`, `safari.py` |
| | Run the comparison language and extract its inputs | `compare.mjs`, `passages.mjs` |
| | Record and replay one optical history | `minute.cjs`, `reunion-tape.mjs`, `reunion-record.cjs`, `reunion-view.cjs` |
| `checks/` | Feed measured values to Lean | `compare-hours.mjs`, `instrument-lean.mjs`, `reading-lean.mjs` |
| | Gallery, shared settings and frame | `boundaries.mjs`, `shared.mjs`, `check.mjs`, `instruments.cjs`, `entrance.cjs`, `framing.cjs`, `opposite.cjs`, `hour.mjs` |
| | Weather and shore | `inshore.mjs`, `ledge.mjs`, `cut.mjs`, `atmosphere.mjs`, `pollen.mjs`, `pollen-grid.mjs` |
| | Water and transport | `column.mjs`, `direction.mjs`, `turn.mjs`, `shear.mjs`, `work.mjs` |
| | Optical controls and reference sky | `immersion.mjs`, `light-field.mjs`, `refraction.mjs`, `lip.mjs`, `section-sky.cjs`, `inshore-sky.json`, `ridge.mjs` |
| | Oil, contact, storage and labour | `absence.mjs`, `attention.mjs`, `card.mjs`, `film.mjs`, `historical.mjs`, `shelf.mjs`, `oil.mjs`, `contact.mjs`, `hours.mjs`, `bearing.mjs`, `paintouts.mjs` |
| | Interactive studies and catalogue | `studies.cjs`, `hours.cjs`, `seam.cjs`, `sluggish.cjs`, `thread.cjs`, `sitting-return.cjs` |
| | Soundings | `soundings.cjs`, `soundings.mjs` |
| | Comparison language | `compare-check.mjs`, `compare.cjs`, `handover.mjs`, `relay.mjs`, `tools.mjs` |

Make one move per caller. Update the Deno paths, workflows, Lean shell commands, imports, browser routes and instructions in the same commit. Check a clean clone, the gallery package, the affected studies and both paper readers. Keep a saved observation fixed while moving its reader. If a result changes, stop and identify why.
