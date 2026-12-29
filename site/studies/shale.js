import { clamp, noise } from '../math.js';

// A conjecture about what lies between the samples of the ordinary
// survey. Apply it over the entire outcrop, before introducing water or
// choosing a view. The third coordinate is the model's height above
// its dipping beds. All distances are in metres.
export function weathered(sample, seed) {
  const n = noise(seed + 971);
  return (x, z) => {
    const [y, rock, layer] = sample(x, z);
    const strike = .395 * x + .919 * z;
    const grit = n(119 * x, 119 * z);
    const d = layer + .007 * n(15 * x, 12 * z) + .0025 * grit;
    const leaf = n(18 * strike, 105 * d);
    const brittle = n(6 * strike, 47 * d) + .22 * leaf;
    const joints = n(4.6 * x + 5.1 * z, 2.5 * x - 1.7 * z) + .05 * n(24 * x, 21 * z) + .014 * grit;
    const crack = clamp(1 - 19 * Math.abs(joints));
    const chip = clamp(4 * (brittle - .14 * grit) + .5);
    const iron = clamp(2.5 * (n(9 * x, 11 * z) + grit * .17 - .31));
    const spar = clamp((leaf + .32 * grit - .57) * 2.7);
    const height = y + .0055 * (chip - .5) + .0017 * leaf - .006 * crack + .0012 * grit;
    const strength = (1 - .76 * crack) * (.88 + .24 * chip + .22 * leaf + .22 * grit);
    const tint = [1.05, .71, .38];
    for (let i = 0; i < 3; i++) {
      rock[i] = clamp(strength * rock[i] * (1 + iron * (tint[i] - 1)) + .16 * spar * (1 - crack));
    }
    return [height, rock, d];
  };
}
