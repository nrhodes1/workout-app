import type { SideAnimation } from '../types';

// Ported from `triext` in the reference implementation (SPECS).
export const dbOverheadExtension: SideAnimation = {
  id: 'db-overhead-extension',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -84, forearm: -200 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -86, forearm: -90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['triceps'],
  secondary: ['rearDelts'],
  timing: [500, 1100, 500, 1500],
  view: { s: 0.824, tx: 129.3, ty: 46.6, ground: true },
  alt: 'Overhead triceps extension: with the dumbbell overhead, lower it behind your head by bending your elbows, then straighten your arms.',
};
