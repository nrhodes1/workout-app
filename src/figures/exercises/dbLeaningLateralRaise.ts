import type { FrontAnimation } from '../types';

// Seen from the front: the left hand holds a doorframe and the body leans away from it, so the free right arm
// raises through a longer arc.
export const dbLeaningLateralRaise: FrontAnimation = {
  id: 'db-leaning-lateral-raise',
  front: true,
  frame: 126,
  gripL: [129, 74],
  start: { lean: 16, scale: 1, shrug: 0, pelvis: [2, 3], feet: [-16, 0], arm: [6, 6] },
  end: { lean: 16, scale: 1, shrug: 0, pelvis: [2, 3], feet: [-16, 0], arm: [96, 90] },
  held: 'R',
  primary: ['sideDelts'],
  secondary: ['traps'],
  timing: [500, 1100, 400, 1700],
  view: { s: 1, tx: -32.5, ty: 4.6, ground: true },
  alt: 'Leaning lateral raise, seen from the front: hold a doorframe with one hand and lean away, then raise the free arm out to the side in a wide arc and lower it slowly.',
};
