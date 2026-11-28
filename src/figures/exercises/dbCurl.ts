import type { SideAnimation } from '../types';

// Ported from `curl` in the reference implementation (SPECS).
export const dbCurl: SideAnimation = {
  id: 'db-curl',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 92, forearm: 88 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 80, forearm: -108 },
  // The exact midpoint, so the motion matches the reference while no step turns more than 180°.
  via: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 86, forearm: -10 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['biceps'],
  secondary: ['forearms', 'frontDelts'],
  timing: [500, 1100, 500, 1700],
  view: { s: 0.997, tx: 87.6, ty: 0.9, ground: true },
  alt: 'Dumbbell curl: keep your elbows at your sides and curl the dumbbells to your shoulders, then lower slowly.',
};
