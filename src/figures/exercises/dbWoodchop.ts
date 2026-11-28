import type { FrontAnimation } from '../types';

// Seen from the front: one dumbbell in both hands chops on a diagonal from high on the right to low on the left,
// the torso turning and leaning with it.
export const dbWoodchop: FrontAnimation = {
  id: 'db-woodchop',
  front: true,
  start: { lean: 10, scale: 1, shrug: 0, pelvis: [6, 4], feet: [-30, 30], arm: [0, 0], hands: [252, 58] },
  via: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 10], feet: [-30, 30], arm: [0, 0], hands: [192, 118] },
  end: { lean: -16, scale: 0.94, shrug: 0, pelvis: [-10, 26], feet: [-30, 30], arm: [0, 0], hands: [142, 138] },
  held: 'R',
  primary: ['obliques'],
  secondary: ['abs', 'frontDelts'],
  timing: [400, 800, 300, 1400],
  view: { s: 1, tx: -3.2, ty: 5.3, ground: true },
  alt: 'Dumbbell woodchop, seen from the front: holding one dumbbell in both hands, chop diagonally from high on one side to low on the other, pivoting the back foot.',
};
