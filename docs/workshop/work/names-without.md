# Put the names back — first working

## Readings and reconstruction

I used the Ledge Below passage `Foot of the rock`, whose `windowSites` list has 540 sites. The books contain the B-first/released picture for each studio. To recover a byte picture for a studio at frame `f`, I decompressed its `STUDIOA-f.bin` and `STUDIOB-f.bin` from the record, started with `join-0.bin` for studios whose first letter is A and `join-1.bin` for studios whose first letter is B, and added both residual arrays modulo 256, in that order. This follows the archive key: the B-first residual is added to that studio's A-first picture. For each proposed binding, I compared the three stored RGB bytes at each allowed site for the two candidate studios in the pair. Equality means that reading cannot tell the bindings apart.

The site's linear site index maps to displayed grid coordinates by `x = index % 384`, `y = 251 - floor(index / 384)`. The two useful sites below are both in the 540-site passage.

## First place I went wrong, and check

My first scan covered all 96,768 sites and found a first-look difference for `BAB` versus `BBB`. That does not answer this question: the brief restricts the search to the passage's 540 sites. I corrected the scan to use `windowSites(passages['the-ledge'][0])`. It finds **zero** first-look distinguishing sites for `BAB`/`BBB` in the allowed passage. This is the check on the initial mistake.

## Single-book binder

The first pair can be resolved for 1 penny. At first impression (frame 1, 1/15 second), ask to read book `AAA` at site index **54815**, coordinates **(287, 109)**. The reference released plates give:

| Candidate plate | RGB |
| --- | --- |
| AAA | (164, 139, 97) |
| ABA | (156, 131, 94) |

Put the candidate whose triple matches in book `AAA`; put the other name in book `ABA`.

For the second pair, no allowed site distinguishes `BAB` from `BBB` at frame 1. At frame 15 (one second), read book `BAB` at site index **51735**, coordinates **(279, 117)**. The reference triples are:

| Candidate plate | RGB |
| --- | --- |
| BAB | (191, 186, 170) |
| BBB | (205, 200, 183) |

Again, put the matching candidate in book `BAB` and the other in book `BBB`.

The list is fixed in advance: these two readings cost **1 + 2 = 3 pennies**. It is sufficient because each query separates the two candidates for its pair. It is cheapest: the AAA/ABA swap needs at least one informative reading, whose minimum price is 1 penny; the BAB/BBB swap has no informative frame-1 site in the passage, so needs a later reading costing at least 2 pennies. A reading concerns only one book, so it cannot resolve both independent pair swaps at once.

## Four-book binder

At one site, open all four books at frame 15. Use the same site index **51735**, coordinates **(279, 117)**. The four reference triples are:

| Book / candidate plate | RGB |
| --- | --- |
| AAA | (158, 144, 115) |
| ABA | (162, 149, 121) |
| BAB | (191, 186, 170) |
| BBB | (205, 200, 183) |

Both pairwise triples differ, so one opening settles both swaps. Cost: **2 pennies**. It cannot cost 1 penny: at frame 1 the BAB/BBB pair agrees at every one of the 540 allowed sites, and any single shared-site opening at that date therefore leaves that pair unresolved.

## Repeatable check

With Node 24, use `site/studies/deal.js`'s `windowSites` and `passages` to get the 540 sites. For frames 1, 15 and 60, decompress `join-0.bin`, `join-1.bin`, and the `AAA`, `ABA`, `BAB`, `BBB` A/B residuals described above; reconstruct the B-first bytes modulo 256; then count sites where each candidate pair's RGB triples differ. I get:

| Frame | AAA vs ABA sites | BAB vs BBB sites | Sites distinguishing both |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 0 | 0 |
| 15 | 76 | 147 | 30 |
| 60 | 271 | 313 | 221 |

The site used for the first binder's first query is the sole frame-1 site for AAA/ABA. Site 51735 is among the 30 shared frame-15 sites. This independently checks the two price lower bounds and the common-site choice.
