import type { SideAnimation } from '../types';

// Ported from `rdl` in the reference implementation (SPECS).
export const dbRdl: SideAnimation = {
  id: 'db-rdl',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 86, shin: 94, torso: -92, neck: -88, upperArm: 88, forearm: 88 },
  end: { thigh: 78, shin: 92, torso: -22, neck: -38, upperArm: 90, forearm: 90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['glutes', 'hamstrings'],
  secondary: ['lowerBack'],
  timing: [600, 1900, 500, 1200],
  view: { s: 0.998, tx: 70.3, ty: 0.7, ground: true },
  alt: 'Dumbbell Romanian deadlift: with soft knees, push your hips back and lower the dumbbells along your thighs with a flat back, then drive your hips forward to stand.',
};
