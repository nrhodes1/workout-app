import type { FrontAnimation } from '../types';

// Ported from `sumo` in the reference implementation (SPECS).
export const dbSumoSquat: FrontAnimation = {
  id: 'db-sumo-squat',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 12], feet: [-62, 62], arm: [25, 250] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 58], feet: [-62, 62], arm: [25, 250] },
  held: 'vert',
  primary: ['quads', 'adductors'],
  timing: [600, 1800, 500, 1200],
  view: { s: 1, tx: 0, ty: 1, ground: true },
  alt: 'Sumo squat, seen from the front: in a wide stance with a dumbbell held in both hands, squat down with your chest up, then stand.',
};
