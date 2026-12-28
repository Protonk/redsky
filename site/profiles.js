// A profile fixes the seat, landscape and initial conditions. Both use the
// same clocks, instruments and painting process. URL arguments can edit a run.
export const profiles = {
  firline: {
    id: 'firline',
    name: 'firline',
    landscape: 'coast',
    poster: 'before.jpg',
    focus: 35,
    description: 'Daybreak over a tide pool at the edge of a maritime forest',
    seed: 61,
    elevation: -3,
    latitude: 49,
    bearing: .29,
    wind: 5.8,
    humidity: 0,
    temperature: 14,
    fetch: 14000,
    opacity: 3.3,
    haze: 1,
    gain: 1,
    pitch: 2.9,
    view: { eye: 1.15, field: 1.16, minWidth: 1.12, horizon: .44, portraitShift: .15, portraitLift: 0 },
  },
  'monkeys-birthday': {
    id: 'monkeys-birthday',
    name: "monkey's birthday",
    landscape: 'island',
    poster: 'monkeys-birthday.jpg',
    focus: 54,
    description: 'Sunlit sand, a coral shelf and a wind-shaped grove beside the Andaman Sea',
    seed: 221,
    elevation: 35,
    latitude: 12,
    bearing: -1.43,
    wind: 5.1,
    humidity: -.038,
    temperature: 27,
    fetch: 7300,
    opacity: 4.6,
    haze: .63,
    gain: 3.85,
    pitch: 2.45,
    view: { eye: 1.15, field: 1.13, minWidth: 1.05, horizon: .37, portraitShift: .08, portraitLift: .12 },
  },
};

export function getProfile(name = '') {
  const key = (name || '').toLowerCase().trim().replace(/['’]/g, '').replace(/[ _]+/g, '-');
  if (!key) return profiles.firline;
  if (!Object.hasOwn(profiles, key)) throw RangeError('Unknown painting ' + name);
  return profiles[key];
}
