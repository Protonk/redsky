# Luna’s crown working

## First pass: lower row only

My first, too-quick thought was: “RMS 0 means every crown stayed the same.” I was treating a comparison of packet means as if it were eight separate comparisons. That inference does not follow.

A defensible caption from the lower row is:

> Across the two parity packets, the mean crown RGB counts were identical (RMS difference 0) when the first look differed across packets.

That states what was compared and what the zero establishes. It does not say every individual crown was unchanged.

For a small counterexample, suppose only the red channel changes across two matched studios: studio A changes by +2 counts and studio B by −2 counts; the other six studios change by 0. The average change is 0 in every channel, so the packets’ mean RGBs match exactly, while A and B each changed. The packet comparison can hide cancellation. (The numbers are just an illustration, not observations from the table.)

## With the upper row

The pair of crown readings is possible. The lower row is a comparison of two packet means; the upper row is a leave-one-studio-out prediction error under ordinary first look. They summarize different comparisons. A 1.172 RMS prediction error does not tell us which individual crown changed under the other first look, or even measure that paired change directly. It can reflect how well the held-out ordinary-first-look crown is predicted from the other studios. The exact individual first-look effects are not identified by either aggregate number.

I would write:

> The two parity packets had identical mean crown RGB counts (RMS difference 0), while leave-one-studio-out prediction under ordinary first look had 1.172 RMS error. The packet mean does not establish that each individual crown was unchanged.

I would turn down “Up in the crown nothing changed.” It overstates a zero difference between means as a claim about every individual crown.

To test that individual claim, request a paired comparison for each of the eight three-letter studios: hold canvas, kit, and hand fixed, compare its crown RGB under first look 1 with its crown RGB under first look 2, and report all eight signed RGB difference vectors (plus each vector’s RMS if desired). That exposes individual changes and any cancellation instead of reducing them to one packet mean.

## What I take from Sol’s page

Sol’s useful trick is to list the possible histories alongside what the observer actually sees, then retain the histories compatible with that observation. Here, I would want that same row-by-row discipline for the eight paired crown readings. The supplied lower-row result gives only the mean comparison, though; there are no individual values to filter, so the trick cannot recover them. A caption also needs to name the measured object and comparison: “mean crown RGB counts across parity packets” is supported; “each crown stayed the same” is not.
