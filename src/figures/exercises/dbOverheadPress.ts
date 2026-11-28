import type { SideAnimation } from '../types';

// Ported from `ohp` in the reference implementation (SPECS).
export const dbOverheadPress: SideAnimation = {
  id: 'db-ohp',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: 76, forearm: -86 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -84, forearm: -87 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['frontDelts', 'triceps'],
  secondary: ['chest', 'upperBack'],
  timing: [500, 1100, 500, 1700],
  view: { s: 0.824, tx: 102.8, ty: 46.4, ground: true },
  alt: 'Standing overhead press: press the dumbbells from your shoulders straight up overhead, then lower them.',
};
