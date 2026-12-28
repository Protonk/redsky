# Three studies for Red Sky

The studies run in a separate browser tab. They use the painting’s modules and leave the visitor’s canvas alone. The interface changes the conditions of a repeatable trial. It never sends object identities to the painter.

## I · [A brush on ochre](https://protonk.github.io/redsky/studies/)

Run `node experiments/film.mjs`. In the browser the pass selector stops the experiment after any of its three operations. Set the rest interval before the second pass. The graph measures the central tuft. The ledger sums the whole brush. A flat handle imposes the same travel on adjacent tufts with individual charges and a transverse pressure profile. Apart from that shared motion the tufts are independent.

1. The ground is a set mixture of white, ochre and a little Prussian blue. Each tuft gets at most 0.38 µL of blue and travels over the ground. Local tooth varies the amount it leaves behind. The blue runs out before the brush reaches the far end.
2. A clean brush enters the stripe. Each tuft releases 11.5% of its current load per millimetre and takes up mobile paint according to its pressure and the local oil fraction. At zero rest it lifts about 2.104 µL. With 480 s of rest it lifts nothing. The extremely narrow exposed ochre patch is where clean hairs first met the blue.
3. Another 480 s sets the result. A thin madder-rich mixture in extra oil is applied across it. The order of the layers changes the returned light.

### Film shared by the studies and both landscapes

A site is a nominal 1 mm². A volume unit is a 50 µm coat there, or 0.05 µL. The image dimensions and brush pitch therefore determine the virtual canvas size. Eight pigment volumes and total oil travel together. Free oil is part of total oil. It binds in place with a 140 s exponential time constant. When 5% or less remains free, the entire local film sets. The diffuse backing records the optical order of set coats. Their cumulative volumes are retained separately. A clean brush can uncover the last set surface. It cannot excavate older dry layers.

Let h be mobile volume and f free oil. Define u = min(1, f/(0.35 h)) and yield pressure y = 0.08 + 0.58(1−u). Pressure p can remove the fraction max(0, (p−y)/(1−y)) (0.18 + 0.82u). Capacity limits pickup. At each contact the brush releases a share of its old load and receives a share of the original mobile film. Material leaving each carries its own composition and free fraction. The brush holds at most 0.4 µL. Its remainder returns to a sealed well at lift-off. Sealed mixtures retain their binding state.

The landscape painter follows a sampled tangent for up to six adjacent sites. A gap, sharp color change or exhausted travel budget ends the stroke. A new dip takes one recipe for the whole stroke. The first pass covers the fresh ground. Subsequent passes have 2.5 site lengths per site per paint second, distributed across the image by a fixed seeded ordering. This is an ensemble budget. It excludes time in the air and assumes parallel hands. The painter tolerates a summed RGB change below three counts and never renews paint on a timer. Display reads the angle actually deposited, pigment-derived color and height. Try erasing the entire optical sampling texture and redrawing the film. The image must be unchanged.

Painter A starts a fresh ledger for each ground. B draws from tubes. C begins with a fixed stock and oil equal to 0.55 times total pigment volume. It can withdraw proportional mixtures from 512 wells addressed by the original dip color. Recovered material can be contaminated. The accounting identity for each of nine constituents is

    initial + added = remaining stock + on brush + in cup + mobile film + set film

### Two greys

The two recipes solve three opaque absorption-to-scattering constraints plus a volume constraint. A unit volume of each gives grey 60 in the opaque model. Adding 0.2 volumes of white gives approximately 74 and 68. Examine the same mixtures on light and dark grounds.

[The layer calculation](../site/palette.js) integrates absorption K and scattering S in each of three bands by summing pigment volumes times their coefficients. A common scale of seven fixes optical thickness per nominal pigment coat. For a diffuse backing B, let a = K + S, d = √(K(K + 2S)), t = tanh(d)/d with t = 1 at zero. The finite two-flux solution is (B + (S − aB)t)/(1 + (a − SB)t). It approaches the opaque limit as thickness increases. The inverse recipe only suggests the starting pigment proportions. Clear oil dilutes a fixed wet thickness. The model neglects interface losses, gloss and spectral variation within a band.

These are computational drawdowns. The coefficients, length scale and accelerated binding time are assumptions. Physical calibration would need weighed films at several thicknesses, reflectance over two grounds, a viewing illuminant and reserved mixtures for validation. See [Kubelka and Munk](https://www.graphics.cornell.edu/~westin/pubs/kubelka.pdf), the [reconstruction of Van Gogh’s palette](https://www.nature.com/articles/s40494-018-0181-6) and [IMPaSTo](https://gamma-web.iacs.umd.edu/IMPASTO/). This model transports paint by contact and has no spontaneous thin-film spreading, evaporation or individual bristle bending.

