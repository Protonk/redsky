import { declarations, forms } from './forms.js';

// Shared by the gallery, headless runner and comparison editor.
// The five opening impressions prepare identical studios before any tool runs.
export const presentSource = `(painter plain
  (stroke exposure) (rate 1) (places all)
  (reach overlap) (room 19) (ground 5))
(instrument unfinished
  (at contact) (when miss)
  (remember aim (weighted-by distance) (scope brush))
  (offer mean-colour (at next-mix) (share 1/4))
  (forget on-load))
(painter present plain (tools unfinished))`;
const gallery = declarations(forms(presentSource));
export const present = gallery.painters.get('present');
if (present.stroke !== 'exposure') throw Error('The gallery uses exposure strokes');

// A site is 1 mm² on the support. At 960 pixels a contact spans 2.5 px.
// A smaller display samples the same canvas. A study can specify pixel pitch.
export const instrument = Object.freeze({
  version: 11,
  bearing: 'bundle',
  longSide: 384,
  mode: 'B',
  hand: 'following',
  reach: present.reach,
  prime: present.ground,
  meterMode: 'instant',
  response: 'partial',
  gain: 1,
  raking: 1,
  grain: 1,
  studioTemperature: present.room,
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
export function exposureAt(mean, response = 'partial') {
  if (response !== 'partial' && response !== 'full') throw RangeError('Expected partial or full response');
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
