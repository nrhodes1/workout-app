import type { FrontAnimation } from '../types';

// Ported from `arnold` in the reference implementation (SPECS).
export const dbArnoldPress: FrontAnimation = {
  id: 'db-arnold-press',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [28, 205] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [168, 172] },
  held: 'both',
  primary: ['frontDelts', 'sideDelts'],
  secondary: ['triceps'],
  timing: [600, 1300, 500, 1800],
  view: { s: 0.848, tx: 28.8, ty: 46.9, ground: true },
  alt: 'Arnold press, seen from the front: start with the dumbbells at chin height, rotate your arms outward as you press overhead, then reverse.',
};
