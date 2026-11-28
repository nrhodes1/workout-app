import type { FrontAnimation } from '../types';

// Ported from `latraise` in the reference implementation (SPECS).
export const dbLateralRaise: FrontAnimation = {
  id: 'db-lateral-raise',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [4, 4] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [88, 78] },
  held: 'both',
  primary: ['sideDelts'],
  secondary: ['traps'],
  timing: [500, 1100, 400, 1700],
  view: { s: 1, tx: 0, ty: 7, ground: true },
  alt: 'Dumbbell lateral raise, seen from the front: lift the dumbbells out to your sides to shoulder height, then lower slowly.',
};
