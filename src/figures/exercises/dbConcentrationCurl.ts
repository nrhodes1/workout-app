import type { SideAnimation } from '../types';

// Seated on the floor with the knees up, leaning forward so the upper arm hangs straight down, braced against
// the inner thigh. Only the forearm moves.
export const dbConcentrationCurl: SideAnimation = {
  id: 'db-concentration-curl',
  pin: { joint: 'hip', at: [120, 238] },
  start: { thigh: -35, shin: 44, torso: -58, neck: -44, upperArm: 92, forearm: 36 },
  end: { thigh: -35, shin: 44, torso: -58, neck: -44, upperArm: 92, forearm: -118 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['biceps'],
  secondary: ['forearms'],
  timing: [500, 1100, 700, 1600],
  view: { s: 1, tx: 15.9, ty: -65.1, ground: true, shadow: true },
  alt: 'Concentration curl: seated on the floor with your elbow braced against your inner thigh, curl the dumbbell up, squeeze at the top, then lower slowly.',
};
