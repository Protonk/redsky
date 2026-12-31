# My working at the foot of the rock

I took “keep the corner fixed” off the slip. I can treat a whole RGB triple as one mark. I also took the square table, with the original pairs running down its diagonal. The slip's half and half trick runs out here. Even the two lists of colours at one address might have different shares, so I'd multiply the ordinary share of each triple by the released share of that triple, then add. I found it easier to count the table once and use it for everything.

I used Node 24 and the eighth archive for the-ledge. I gunzipped each file into a Buffer. For studio s I took join-0 for an initial A in s and join-1 for an initial B. My ordinary plate was unpack(s + 'A-1.bin', join), then my released plate was unpack(s + 'B-1.bin', ordinary), with the files read before calling unpack. Date 1 is the first step after 0. I got 540 addresses from windowSites(passages['the-ledge'][0]), first 51727 and last 58284. For each pair I gave a point at p only if the bytes at 3p, 3p+1 and 3p+2 all matched their opposite numbers.

Ordinary down the side, released across the top.

| | AAA | BAA | ABA | BBA | AAB | BAB | ABB | BBB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AAA | 536 | 8 | 536 | 8 | 518 | 8 | 512 | 8 |
| BAA | 8 | 522 | 8 | 519 | 8 | 520 | 8 | 520 |
| ABA | 537 | 8 | 537 | 8 | 519 | 8 | 513 | 8 |
| BBA | 8 | 524 | 8 | 528 | 8 | 528 | 8 | 528 |
| AAB | 517 | 8 | 517 | 8 | 518 | 8 | 510 | 8 |
| BAB | 8 | 526 | 8 | 530 | 8 | 534 | 8 | 534 |
| ABB | 516 | 8 | 516 | 8 | 516 | 8 | 511 | 8 |
| BBB | 8 | 523 | 8 | 527 | 8 | 531 | 8 | 531 |

The diagonal gives 4217/4320, about 97.62%. Draw again and I get the sum of all entries over 64 × 540, or 17010/34560 = 49.21875%. I kept all eight chances of drawing the same studio again.

The place I'd have gone wrong is the ABB row. Its 516 looks like five more points for the taking, but which other book gives up its column? I went down the rows trying each unused column in turn, carrying the running sum and keeping the smallest and largest totals at row eight. There were 40320 finished books. The diagonal already wins. Swapping the released AAA and ABA also wins, so even knowing the best score wouldn't put the labels back. For the worst, switch the first letter in every pair and collect eight eights, 64/4320 or about 1.48%. That's a loss of 4153 checks, about 96.13 percentage points, with no gain available over the original.

I checked the ceiling another way. At each address I counted copies of each triple on each side and added the smaller count for each triple. Even cutting up the plates and matching separately at each address could only get 4217. The names tell me which binding actually happened. I could keep them all and still have to decide whether the second draw must follow the first. The two answers above come from that decision.

I'd print this sentence — At the foot of the rock the first impressions agreed exactly in RGB at 4217 of 4320 same-studio checks (97.62%), the best any binding could do, while drawing the released studio afresh gave 49.22% agreement and the poorest binding gave 1.48%.
