// A profile fixes the seat, landscape and initial conditions. Both use the
// same clocks, instruments and painting process. URL arguments can edit a run.
export const profiles = {
  firline: {
    id: 'firline',
    name: 'firline',
    poster: 'before.jpg',
    description: 'Daybreak at the edge of a maritime forest',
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
    horizon: .44,
    portraitShift: .15,
    field: 1.16,
  },
  'monkeys-birthday': {
    id: 'monkeys-birthday',
    name: "monkey's birthday",
    poster: 'monkeys-birthday.jpg',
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
    horizon: .37,
    portraitShift: -.18,
    field: 1.13,
  },
};

export function getProfile(name = '') {
  const key = (name || '').toLowerCase().trim().replace(/['’]/g, '').replace(/[ _]+/g, '-');
  return Object.hasOwn(profiles, key) ? profiles[key] : profiles.firline;
}

// A dedicated page fixes the view. Keep the root's original query links working.
export function pageProfile() {
  return getProfile(
    document.documentElement.dataset.profile || new URLSearchParams(location.search).get('profile'),
  );
}
