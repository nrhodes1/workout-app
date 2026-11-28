import type { FrontAnimation } from '../types';

// The reference's upright row, seen from behind so the rear delts and traps show: elbows pull high and wide.
export const dbHighPull: FrontAnimation = {
  id: 'db-high-pull',
  front: true,
  back: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  via: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [44, 70] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [84, 204] },
  held: 'both',
  primary: ['traps', 'rearDelts'],
  secondary: ['sideDelts', 'upperBack'],
  timing: [500, 1000, 400, 1600],
  view: { s: 1, tx: 0, ty: 10, ground: true },
  alt: 'Dumbbell high pull, seen from behind: pull your elbows up high and wide, keeping your shoulders away from your ears, then lower.',
};
