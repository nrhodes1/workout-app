import type { FrontAnimation } from '../types';

// Ported from `bcalf` in the reference implementation (SPECS). Back view: the calves are the target.
export const dbCalfRaise: FrontAnimation = {
  id: 'db-calf-raise',
  front: true,
  back: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3], lift: 0 },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, -12], feet: [-14, 14], arm: [3, 3], lift: 12 },
  held: 'both',
  primary: ['calves'],
  timing: [500, 900, 700, 1300],
  view: { s: 0.963, tx: 7.1, ty: 17.6, ground: true },
  alt: 'Standing calf raise, seen from behind: rise onto the balls of your feet, pause at the top, then lower your heels slowly.',
};
