// Composition, initial conditions and publishing information.
// URL arguments can edit a run.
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
    seaLevel: -.31,
    liquid: 0,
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
    seaLevel: -.31,
    liquid: 0,
    view: { eye: 1.15, field: 1.13, minWidth: 1.05, horizon: .37, portraitShift: .08, portraitLift: .12 },
  },
  'the-ledge': {
    id: 'the-ledge',
    name: 'the ledge below',
    landscape: 'bluff',
    poster: 'the-ledge.jpg',
    focus: 61,
    description: 'A fold of rock and a narrow pool above the Pacific in fog',
    seed: 137,
    elevation: 23,
    latitude: 35,
    bearing: -2.46,
    wind: 4.3,
    humidity: .04,
    temperature: 13,
    fetch: 20200,
    seaLevel: -.31,
    liquid: 1,
    view: { eye: 2.14, field: 1.03, minWidth: .70, horizon: .769, portraitShift: -.32, portraitLift: -.15 },
  },
};

function keyOf(name) {
  return name.toLowerCase().trim().replace(/['’]/g, '').replace(/[ _]+/g, '-');
}

export function getProfile(name = '') {
  const key = keyOf(name || '');
  if (!key) return profiles.firline;
  if (Object.hasOwn(profiles, key)) return profiles[key];
  // Titles can change while the URL and saved profile id stay put.
  const match = Object.values(profiles).find((p) => keyOf(p.name) === key);
  if (match) return match;
  throw RangeError('Unknown painting ' + name);
}
