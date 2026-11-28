import type { SideAnimation } from '../types';

// Ported from `row` in the reference implementation (SPECS).
export const dbBentRow: SideAnimation = {
  id: 'db-bent-row',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 92, forearm: 92 },
  end: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 166, forearm: 98 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['lats', 'upperBack'],
  secondary: ['biceps', 'rearDelts'],
  timing: [500, 1100, 400, 1500],
  view: { s: 1, tx: 70.7, ty: -25.9, ground: true },
  alt: 'Bent-over dumbbell row: hinge forward with a flat back, pull your elbows past your ribs, then lower the dumbbells.',
};
