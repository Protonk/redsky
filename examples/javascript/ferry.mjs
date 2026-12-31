import { writeFileSync } from 'node:fs';
import { transmission } from '@protonk/redsky/light';
import { Oil, recipe } from '@protonk/redsky/oil';

// Scene y increases downward. Reflect it into the film at each contact.
const width = 480, height = 320;
const canvas = new Oil(width, height);

// Shore lamps: horizontal position, radius, RGB at the centre.
const lamps = [
  [73, 3, 102, 213, 223],
  [291, 8, 255, 105, 47],
  [308, 5, 255, 182, 82],
  [394, 2, 255, 244, 207],
];
const sunset = transmission(0, Math.sin(2 * Math.PI / 180));

function light(x, y) {
  const depth = y - 109;
  const ripple = Math.sin(y * .87 + x * .026) + .6 * Math.sin(y * 2.7 - x * .063);
  const sky = depth < 0 ? Math.exp(depth / 37) : .25 * Math.exp(-depth / 120);
  const rgb = [21, 35, 63].map((night, c) => night + 370 * sky * sunset[c]);
  for (const [position, radius, ...colour] of lamps) {
    const dx = x - position;
    const distance = depth < 0
      ? Math.hypot(dx, depth + 10)
      : Math.abs(dx + ripple * depth * .21) / (1 + depth * .007);
    const glow = Math.exp(-distance / radius);
    const strength = depth < 0 ? 2 : Math.max(0, .75 + ripple) * Math.exp(-depth / 135);
    for (let c = 0; c < 3; c++) rgb[c] += colour[c] * glow * strength;
  }
  return rgb.map((value) => Math.min(255, Math.round(value)));
}

// A short flat brush along the near-horizontal axis (byte 128). Keep the colour picked up along each stroke.
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x += 8) {
    canvas.dip(recipe(...light(x + 4, y)), 8);
    for (let i = 0; i < 8; i++) canvas.contact((height - 1 - y) * width + x + i, 128, .3, 1);
  }
}

// Pull a clean tooth down through each lamp, then let it skip. Byte 0 is vertical.
canvas.rest(25);
for (const [position, radius] of lamps) {
  for (let x = position - radius; x <= position + radius; x += 3) {
    canvas.lift();
    for (let y = 99; y < height; y++) {
      if (Math.sin(y * .31 + x) > .35) continue;
      canvas.contact((height - 1 - y) * width + x, 0, .9, .45);
    }
  }
}
canvas.lift();

// The oil grid starts at the bottom. PPM stores the top scanline first.
const pixels = Buffer.alloc(width * height * 3);
for (let i = 0; i < width * height; i++) {
  const site = (height - 1 - Math.floor(i / width)) * width + i % width;
  pixels.set(canvas.color.subarray(site * 4, site * 4 + 3), i * 3);
}
writeFileSync('ferry.ppm', Buffer.concat([Buffer.from(`P6\n${width} ${height}\n255\n`), pixels]));
