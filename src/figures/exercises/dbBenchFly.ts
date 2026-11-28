import type { FrontAnimation } from '../types';

// The floor fly on a bench, seen end-on: with the shoulders on the pad the arms can open below bench level.
export const dbBenchFly: FrontAnimation = {
  id: 'db-bench-fly',
  front: true,
  back: true,
  headEnd: { floor: 250, bench: 192 },
  head: [0, 2],
  start: { lean: 0, scale: -0.35, shrug: 0, pelvis: [0, 40], feet: [-14, 14], arm: [104, 108] },
  end: { lean: 0, scale: -0.35, shrug: 0, pelvis: [0, 40], feet: [-14, 14], arm: [160, 200] },
  held: 'both',
  primary: ['chest'],
  secondary: ['frontDelts'],
  timing: [500, 1200, 500, 1700],
  view: { s: 1, tx: 0, ty: -39.5, ground: true },
  alt: 'Dumbbell bench fly, seen from the head end: lying on the bench with soft elbows, open your arms in a wide arc until you feel a stretch across your chest, then hug the dumbbells back up.',
};
