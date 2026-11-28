import type { SideAnimation } from '../types';

// Ported from `kick` in the reference implementation (SPECS).
export const dbKickback: SideAnimation = {
  id: 'db-kickback',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 165, forearm: 92 },
  end: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 165, forearm: 172 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['triceps'],
  secondary: ['rearDelts'],
  timing: [500, 900, 600, 1400],
  view: { s: 1, tx: 74.6, ty: -25.9, ground: true },
  alt: 'Triceps kickback: hinge forward with your upper arm pinned to your side, straighten your elbow fully, then bend it back.',
};
