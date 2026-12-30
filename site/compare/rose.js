// Opus's two flashes, 30 December 2026. A cyan crest and a four-site
// rose appear on opposite sides of a territory boundary. A brief shadow
// after each flash nearly undoes its effect on the hand's running mean.
// Bring the rose back after a second. Only the light enters the studio.
export function rose(again = 17) {
  const w = 37, count = 5 + Math.max(60, again + 5);
  const bytes = new Uint8Array(count * w * 4);
  const ground = [130, 153, 172];
  for (let i = 0; i < count * w; i++) bytes.set([...ground, 128], 4 * i);
  function flash(frame, start, length, shift) {
    for (const [step, scale] of [[0, 1], [1, -.862]]) {
      const colour = ground.map((x, j) => Math.round(x + scale * shift[j]));
      const first = (4 + frame + step) * w + start;
      for (let i = first; i < first + length; i++) bytes.set(colour, 4 * i);
    }
  }
  flash(1, 7, 25, [-66, 89, 59]);
  for (const frame of [2, again]) flash(frame, 3, 4, [118, -98, -46]);
  return { w, h: 1, count, bytes };
}
