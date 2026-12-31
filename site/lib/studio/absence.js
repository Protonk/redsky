import { Studio } from './studio.js';
import { Oil } from '../oil/oil.js';

// Between exposures the world waits and the kit stays sealed. The absolute
// dates kept by the hand stand, so a wait can expire in either room.
export function attendLater(studio, seconds, sealed = false) {
  if (!Number.isFinite(seconds) || seconds < 0) throw RangeError('Invalid studio interval');
  if (typeof sealed !== 'boolean') throw TypeError('Expected a boolean seal');
  if (
    !(studio instanceof Studio) || !['B', 'C'].includes(studio.mode) ||
    !Number.isSafeInteger(studio.frames) || studio.frames < 1
  ) throw TypeError('Need a prepared B or C studio');
  const { surface: f, brush, prehistory } = studio;
  if (
    !(f instanceof Oil) || f.mode !== studio.mode || brush.f !== f || brush.box.f !== f ||
    f.load !== brush.station || f.loaded !== 0 || f.loadFree !== 0 || f.load.some((v) => v !== 0)
  ) throw Error('Park the studio’s own brushes between exposures');
  if (
    !Number.isFinite(prehistory) || prehistory < 0 || !Number.isFinite(f.time) || f.time < prehistory ||
    !Number.isFinite(f.time + seconds)
  ) throw RangeError('Invalid studio clock');

  let wet = 0;
  for (let i = 0; i < f.n; i++) {
    if (
      !Number.isFinite(f.mobile[i]) || f.mobile[i] < 0 || !Number.isFinite(f.free[i]) || f.free[i] < 0 ||
      !Number.isFinite(f.rate[i]) || f.rate[i] < 0
    ) throw RangeError('Invalid mobile film');
    if (f.mobile[i] > 0) wet++;
  }
  let boundNL = 0, setSites = 0;
  if (sealed) f.time += seconds;
  else if (seconds > 0) {
    const free = f.free.slice();
    // Count mobile layers lost, including those over an already set ground.
    setSites = wet;
    f.rest(seconds);
    for (let i = 0; i < f.n; i++) {
      boundNL += 50 * (free[i] - f.free[i]);
      if (f.mobile[i] > 0) setSites--;
    }
  }
  return { seconds, sealed, boundNL, setSites };
}
