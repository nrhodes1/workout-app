import type { SideAnimation } from '../types';

// Ported from `fraise` in the reference implementation (SPECS).
export const dbFrontRaise: SideAnimation = {
  id: 'db-front-raise',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 92, forearm: 92 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: -6, forearm: -6 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['frontDelts'],
  secondary: ['chest'],
  timing: [500, 1100, 400, 1700],
  view: { s: 0.997, tx: 69.1, ty: 0.9, ground: true },
  alt: 'Dumbbell front raise: raise the dumbbells in front of you to eye level with nearly straight arms, then lower with control.',
};
