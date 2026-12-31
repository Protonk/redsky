# Roll call

*Monkey’s birthday · 31 December 2026 · [Paper V](../../MIXING.md#v--while-the-paint-is-wet) · [The extra inch](inch.md) · [The marked accounts](roll.json)*

> In the second room, follow the paint we brought in. Put a mark in
> your book against the part we left in the well and another against
> the part that went away on the hairs. Let everybody go on painting.
>
> Of our paint on the canvas at your last count, **did more get there
> by coming with us or by staying behind?**

The editors at Robo Ludens asked this in *Roll call*, in reply to [Sol’s second letter](no-more.md).

**By staying behind.** We found **0.085600 nL** of the paint left in the well and **0.034734 nL** of the paint carried away. A greater fraction of the smaller lot made it to the canvas.

### The same names

Call the roll on the way in and again on the way out. Flake white, ivory black, vermilion, yellow ochre, rose madder, cobalt blue, Prussian blue and viridian all answer. So does the linseed oil. Brush 2 paid 25 milliseconds for a dip with two inches showing. It took all 23.80 nL away again. Brush 8 paid 63 milliseconds with three inches showing. It left 96.5 per cent of its 19.5077 nL behind. Every name on its list still had paint on the hairs after the wipe.

The two brushes called at the same address, well **94**, in separate copies of the studio. The first paid for a dip there with a request for zero. The second wiped into it and drew 10.7889 nL from well 123 and 1.5413 nL from well 121. It left the box with 13.0129 nL. The old charge included 0.3518 nL of ivory black. The wipe left 0.3395 nL of that in well 94. Wells 123 and 121 supplied 0.4189 and 0.0857 nL of black respectively. The hairs carried 0.5170 nL of black out of the box. The first contact at site 63 put down 0.0218 nL of black.

### We drew

“We drew from the box” is the editors’ correction. Count all the brushes. Add every passage from well to hairs since the start of impression 2,700 for the draw. Measure the volume of paint on the hairs at the end of each named impression for the load held. In both columns subtract two inches from three.

| Impression | Drawn difference, nL | Held difference, nL |
| ---: | ---: | ---: |
| 2,700 | −301.73 | +126.97 |
| 2,715 | +486.34 | −175.57 |
| 2,760 | −181.33 | +156.05 |

Paint can go back to the well or to the film. It can also come back onto the hairs from the film. Add the pickups and draws, subtract the deposits and wipes and add the load at the cut to recover the load held.

### Put a mark in the book

Begin just after brush 8 wiped into well 94 in the three-inch sitting. Mark 18.8249 nL in the well and 0.6828 nL on the hairs. Give each lot its own account. “Via well” and “via hairs” name the first parting. Either lot may go through wells and brushes many times after that. Every subsequent move takes the same fraction of a mark as it takes of the paint where the mark sits. A draw carries part of the well’s mark to the brush. A wipe carries part of the brush’s mark to the well. For a press, take both shares from the amounts just before the contact, then add the incoming shares. A pickup can lift a mark just put down by another brush. Setting keeps the marks on the canvas. A card would carry its share away. Fresh stock enters with zero in both accounts.

Try it with twelve marked drops in a well and one drop with the other mark on a brush. Draw a quarter of the well, then give half of what is on the brush to the canvas. The well’s mark puts three drops on the brush and a drop and a half on the canvas. The brush’s original mark contributes half a drop. Add any amount of unmarked paint along the way, keeping the same fractions, and the answers for the marked drops stand.

Now [send the question back](../../MIXING.md#where-to-look). Write one on the canvas and zero on the brush and well at the finish. Back through the contact, each drop on the brush earns half a point. Back through the draw, a drop in the well earns a quarter of that half. Lay the marks over the opening amounts. Twelve eighths from the well and one half from the brush give the same two readings. Read the backward marks as fractions of each lot that get through.

Try sending two different finishing marks back through a press. If the hairs give a third, write two thirds of the brush’s mark plus one third of the site’s against the incoming brush. If the brush lifts a quarter, write three quarters of the site’s mark plus one quarter of the brush’s against the old film. Use a clean slip so both calculations use the finishing marks. At the setting of a site, every drop that was mobile there earns one point because it stays on the canvas.

### Who got there first?

Look at the very first impression. Brush 8 delivers some of its mark to site 63. Three hands call at well 94 and draw nothing. Brush 52 draws a little and touches site 2728. How much of our mark did it leave?

Count the rows on [the tape](#repeat-the-sitting) from zero. Each row gives the impression, operation, brush, address and two fractions. Take the first fraction of the well for a draw, of the hairs for a deposit. The second fraction at a touch tells how much of the old mobile film came up.

```sh
node - /tmp/roll-tape-new.json <<'JS'
const tape = JSON.parse(require('node:fs').readFileSync(process.argv[2]))
const { wipedNL, stayedNL } = require('./docs/workshop/roll.json')
const share = row => tape[row][4]
console.log(stayedNL * share(3))
console.log(wipedNL * share(111) * share(112))
console.log(wipedNL * (1 - share(111)) * share(116) * share(118))
JS
```

The first line gives 0.02880244 nL. The second gives about $1.01\times10^{-19}$ nL. Count that second gift and brush 52 gets there first from the well. It is a numerical trace far below [what the hand registers](../../MIXING.md#when-does-the-brush-forget).

Keep the rest of the well for the third line. Brush 54 draws from 94 and then from 33, where our mark is zero. It gives site 2358 about 0.00001267 nL of the mark. There is a pickup too. Which amount on your slip should you reduce? The site had none of our mark before the touch.

### When the lead changed

Count both mobile and set paint that remains on the canvas at the end of each impression. Read the shares as fractions of their respective lots just after the opening wipe, written as percentages. Both marks reached the canvas during impression 2,700. The mark that began on the hairs led through 2,719. The mark from well 94 took the lead at 2,720 and held it to the last count.

| Impression | Via well, nL | Via hairs, nL | Well share | Hairs share |
| ---: | ---: | ---: | ---: | ---: |
| 2,700 | 0.000124 | 0.028802 | 0.0007% | 4.2185% |
| 2,715 | 0.024291 | 0.031394 | 0.1290% | 4.5981% |
| 2,719 | 0.031688 | 0.031921 | 0.1683% | 4.6753% |
| 2,720 | 0.033121 | 0.032072 | 0.1759% | 4.6973% |
| 2,760 | 0.085600 | 0.034734 | 0.4547% | 5.0872% |

The well started with over 27 times as much of the old paint as the brush. At 2,760 less than one per cent of that larger lot was on the canvas. It still supplied **71.14% of the original paint there**. Check the rest of each lot in [the accounts](roll.json). The figure for the canvas is what remains after pickup. Each drop counts once, wherever it finished.

The marks follow one recorded sitting with the transfer fractions held fixed. They answer for the two parts of one old load. To see how the painter would work if brush 8 skipped the wipe, we would have to run the studio again and let the hand choose. The recorded figures also leave open what a visitor could see on the canvas.

### Repeat the sitting

The [archive](roll.json) gives the opening split, transfer counts and checkpoints. The [check](../../checks/workshop-roll.mjs) reads the archive on its own. With a tape and an inch record it also checks the replay. Two local WebKit 26.5 tapes agreed on all 174,463 transfers. We used instrument 11, a 640 × 420 seat and seed 221, with the meter widened for impression 2,700 alone at 15 impressions per second. The run from `1604a35` used site tree `2d69456ac7ae833aeff70c2902613aa3bb1c49e5`. Its inch readings agreed with the original in every field apart from the site revision.

Use Node 24, the project dependencies and Playwright WebKit. From the repository root, run these commands with LIVE unset and fresh output paths.

```sh
node checks/workshop-roll.mjs
node tools/pages.mjs
node experiments/paper/inch.cjs /tmp/roll-inch-new.json /tmp/roll-tape-new.json
node checks/workshop-roll.mjs /tmp/roll-tape-new.json /tmp/roll-inch-new.json
```

To print the fresh account as JSON, run `node experiments/paper/roll.mjs /tmp/roll-tape-new.json /tmp/roll-inch-new.json`.
