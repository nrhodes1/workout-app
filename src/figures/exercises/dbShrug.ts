import type { FrontAnimation } from '../types';

// Ported from `bshrug` in the reference implementation (SPECS). Back view: the traps are the target.
export const dbShrug: FrontAnimation = {
  id: 'db-shrug',
  front: true,
  back: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  end: { lean: 0, scale: 1, shrug: 12, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  held: 'both',
  primary: ['traps'],
  secondary: ['upperBack'],
  timing: [400, 700, 500, 1000],
  view: { s: 0.989, tx: 2, ty: 10.8, ground: true },
  alt: 'Dumbbell shrug, seen from behind: lift your shoulders straight up toward your ears, pause, then lower.',
};
