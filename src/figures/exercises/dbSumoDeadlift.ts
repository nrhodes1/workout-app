import type { FrontAnimation } from '../types';

// Seen from behind, so the glutes and hamstrings show: a wide stance, one dumbbell hanging between the feet.
export const dbSumoDeadlift: FrontAnimation = {
  id: 'db-sumo-deadlift',
  front: true,
  back: true,
  start: { lean: 0, scale: 0.8, shrug: 0, pelvis: [0, 56], feet: [-62, 62], arm: [4, 4] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 12], feet: [-62, 62], arm: [4, 4] },
  held: 'vert',
  primary: ['glutes', 'hamstrings', 'adductors'],
  timing: [500, 1300, 500, 1800],
  view: { s: 1, tx: 0, ty: 2, ground: true },
  alt: 'Sumo deadlift, seen from behind: in a wide stance with one dumbbell between your feet, push the floor apart and stand tall, then lower with a flat back.',
};
