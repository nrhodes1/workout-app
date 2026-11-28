import type { SideAnimation } from '../types';

// Ported from `pullover` in the reference implementation (SPECS).
export const dbPullover: SideAnimation = {
  id: 'db-pullover',
  pin: { joint: 'hip', at: [150, 239.3] }, // 0.2 above the reference, so the shoes stay on the floor
  face: -90,
  start: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: 175, forearm: 195 },
  end: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: 270, forearm: 265 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['lats', 'chest'],
  secondary: ['triceps'],
  timing: [600, 1500, 500, 1700],
  view: { s: 1, tx: 76.2, ty: -103.4, ground: true, shadow: true },
  alt: 'Floor dumbbell pullover: lying on your back, arc the dumbbell back behind your head, then pull it back over your chest.',
};
