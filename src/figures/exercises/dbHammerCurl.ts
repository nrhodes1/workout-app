import type { FrontAnimation } from '../types';

// Ported from `hcurl` in the reference implementation (SPECS).
export const dbHammerCurl: FrontAnimation = {
  id: 'db-hammer-curl',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 172] },
  held: 'both',
  primary: ['biceps'],
  secondary: ['forearms'],
  timing: [500, 1100, 500, 1700],
  view: { s: 1, tx: 0, ty: 7, ground: true },
  alt: 'Hammer curl, seen from the front: with your palms facing each other, curl the dumbbells up, then lower slowly.',
};
