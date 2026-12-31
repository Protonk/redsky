// The buffer determines both the field of view and the grid of wet paint.
// Choose whole 8 × 5 multiples once. CSS can then fit the same film on rotation.
export function frame(width, limit) {
  const units = Math.max(1, Math.min(Math.round(width * devicePixelRatio / 8), Math.floor(limit / 8)));
  return { width: 8 * units, height: 5 * units };
}
