// Equinox. Latitude in degrees, camera bearing offset in radians.
const rad = Math.PI / 180;
export function sun(seconds, elevation = -3, latitude = 49, bearing = .29) {
  const lat = latitude * rad;
  const h = Math.asin(Math.sin(elevation * rad) / Math.cos(lat)) + seconds * Math.PI / 43200;
  const e = Math.asin(Math.cos(lat) * Math.sin(h));
  const a = Math.atan2(Math.sin(lat) * Math.sin(h), Math.cos(h)) + bearing;
  return { angle: e / rad, vector: [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)] };
}
// Optical distance in km along the sun ray, integrated through two
// exponential atmospheres. Working RGB radiance in relative solar units.
export const earth = 6371;
export const rayleigh = [0.0058, 0.0135, 0.0331], aerosol = 0.005;
export function transmission(h, mu, haze = 1) {
  const r = earth + h, b = r * mu;
  if (mu < 0 && r * r - b * b < earth * earth) return [0, 0, 0];
  const length = Math.sqrt(b * b + (100 - h) * (2 * earth + 100 + h)) - b;
  let air = 0, mist = 0;
  for (let i = 0; i < 64; i++) {
    const t = length * ((i + 0.5) / 64) ** 2;
    const height = Math.sqrt(r * r + t * (t + 2 * b)) - earth;
    const ds = length * (2 * i + 1) / (64 * 64);
    air += Math.exp(-height / 8) * ds;
    mist += Math.exp(-height / 1.25) * ds;
  }
  return rayleigh.map((k) => Math.exp(-k * air - haze * aerosol * mist));
}
export function transmittanceTable(haze) {
  const data = new Float32Array(256 * 128 * 4);
  for (let j = 0; j < 128; j++) {
    for (let i = 0; i < 256; i++) {
      data.set(transmission(100 * (j / 127) ** 2, i / 255 - 0.24, haze), 4 * (i + 256 * j));
    }
  }
  return data;
}
