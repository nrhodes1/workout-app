import type { FrontAnimation } from '../types';

// Seen from the front: a wide stance with both feet planted, shifting deep into one hip while the other leg
// straightens. The goblet dumbbell is held at the chest.
export const dbCossackSquat: FrontAnimation = {
  id: 'db-cossack-squat',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 18], feet: [-64, 64], arm: [25, 250] },
  end: { lean: -6, scale: 1, shrug: 0, pelvis: [-48, 52], feet: [-64, 64], arm: [25, 250] },
  held: 'vert',
  primary: ['quads', 'adductors', 'glutes'],
  timing: [600, 1600, 500, 1300],
  view: { s: 1, tx: 22.2, ty: -1, ground: true },
  alt: 'Cossack squat, seen from the front: in a wide stance, shift side to side into a deep single-leg squat, keeping the other leg straight.',
};
