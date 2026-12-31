# Read one colour

Gunzip the files. The first letter chooses the canvas, A for `join-0.bin` and B for `join-1.bin`. The last letter tells you which look you have.

Take one invented red byte at the same place in three files. Keep the low byte of each sum.

| File | Byte | Reading |
| --- | ---: | --- |
| `join-0.bin` | 120 | 120 |
| `ABAA-15.bin` | 253 | Ordinary 120 + 253 − 256 = 117 |
| `ABAB-15.bin` | 5 | Released 117 + 5 = 122 |

Begin each date afresh at the join. Add the released residual to **that studio’s ordinary at that date**.

Check by taking ordinary less released. Keep the sign. Here 117 − 122 = −5. Add the released residual back to the difference and you should get zero modulo 256.
