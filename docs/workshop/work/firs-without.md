# A pair of firs — first working

## False start (kept)

I first read the `.bin` files as raw bytes and got zero differing sites. That was a bad read: the `1f 8b` header showed that the films are gzip files. I repeated the arithmetic after gunzipping them.

## Frame 15

I read the fir passage from `passages.firline[0]` and applied the reader’s integer site rule. It contains 540 one-square-millimetre sites. For AAA I used `join-0.bin` as the opening canvas, then added `AAAA-15.bin` modulo 256 for the ordinary first look. For the released first look I added `AAAB-15.bin` modulo 256 to that same AAA ordinary frame-15 picture, following the archive key.

Exactly **one** of the 540 passage sites differs. So the labels can be restored there. The lowest numbered site that works is **65404** (archive coordinates `x=124, y=81`, with the stated top-left origin).

- Ordinary: **RGB (58, 61, 66)**
- Released: **RGB (58, 62, 66)**
- Released minus ordinary: **(0, +1, 0)**

## Frame 1 and the shared appointment

I repeated the same reconstruction with `AAAA-1.bin` and `AAAB-1.bin`. There are **0** differing sites in the passage at frame 1, so no site can identify the two labels then. The number of sites that work at both frame 15 and frame 1 is **0**.
