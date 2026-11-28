import type { FrontAnimation } from '../types';

// Lying on the floor, seen from the head end, so the fly's arc is in the picture plane: the body recedes behind
// the head and shoulders, and the arms open wide until the elbows touch the floor, then hug back up.
export const dbFloorFly: FrontAnimation = {
  id: 'db-floor-fly',
  front: true,
  back: true,
  headEnd: { floor: 250 },
  head: [0, 2],
  start: { lean: 0, scale: -0.35, shrug: 0, pelvis: [0, 96], feet: [-14, 14], arm: [90, 96] },
  end: { lean: 0, scale: -0.35, shrug: 0, pelvis: [0, 96], feet: [-14, 14], arm: [160, 200] },
  held: 'both',
  primary: ['chest'],
  secondary: ['frontDelts'],
  timing: [500, 1200, 500, 1700],
  view: { s: 1, tx: 0, ty: -67.6, ground: true },
  alt: 'Dumbbell floor fly, seen from the head end: lying on your back with soft elbows, open your arms wide until your upper arms touch the floor, then hug the dumbbells back up over your chest.',
};
