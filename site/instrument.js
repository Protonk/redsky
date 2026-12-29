// A site is 1 mm² on the support. At 960 pixels a contact spans 2.5 px.
// A smaller display samples the same canvas. A study can specify pixel pitch.
export const instrument = Object.freeze({
  version: 9,
  bearing: 'bundle',
  longSide: 384,
  mode: 'B',
  hand: 'following',
  reach: 'overlap',
  prime: 5,
  meterMode: 'instant',
  response: 'partial',
  gain: 1,
  raking: 1,
  grain: 1,
  studioTemperature: 19,
  weatherModel: 'historical',
  opacity: 3.3,
});

export function contactGrid(w, h, pitch) {
  if (pitch) {
    return [Math.ceil(w / pitch), Math.ceil(h / pitch)];
  }
  const count = (pixels) => Math.max(1, Math.round(pixels * instrument.longSide / Math.max(w, h)));
  return [count(w), count(h)];
}

// Retain one stop of four before tone mapping. Full adaptation is the old
// laboratory meter. Both operate only on the geometric mean of incident light.
export function exposureAt(mean, response) {
  const target = response === 'full' ? .143 : .20 * (mean / .001) ** .25;
  return target / mean;
}

// This is the complete construction boundary on the studio side.
export function paintOptions({
  mode,
  budget,
  grain,
  pitch,
  gain,
  hand,
  reach,
  studioTemperature,
  meterMode,
  response,
  raking,
  prime,
}) {
  return {
    mode,
    budget,
    grain,
    pitch,
    exposure: gain,
    hand,
    reach,
    temperature: studioTemperature,
    meterMode,
    response,
    raking,
    prime,
  };
}
