# A pair of firs

I read the two AAA plates at the same site after restoring each saved byte to the A canvas. The reading window for `passages.firline[0]` contains 540 site centres.

**False start.** I first compared the released file’s bytes with the ordinary picture as if those bytes were the released RGB values. That would treat the second reading as a replacement. The key says to add the released residual to that studio’s ordinary reading, keeping the low byte, so I redid the comparison that way.

At frame 15 there is one site in the passage where the plates differ: site **65404** (grid x=124, y=81; the stored index is `x + 384 × (251 − y)`). At this site the join is (62, 66, 71). The ordinary residual is (252, 251, 251), giving

`(62,66,71) + (252,251,251) mod 256 = (58,61,66)`.

The released residual is (0, 1, 0), so the released picture is (58, 62, 66). The signed change, released less ordinary, is **(0, +1, 0)**. Thus one choice in the passage works at frame 15, and it is the lowest numbered choice.

At frame 1, I found **zero** differing sites in the 540-site window. There is no appointment site that works on both dates: the intersection has **zero** sites. I cannot keep the appointment at site 65404 for frame 1.
