import type { FrontAnimation } from '../types';

// Ported from `latlunge` in the reference implementation (SPECS).
export const dbLateralLunge: FrontAnimation = {
  id: 'db-lateral-lunge',
  front: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [25, 250] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [-60, 37], feet: [-72, 32], arm: [25, 250] },
  held: 'vert',
  primary: ['quads', 'adductors'],
  timing: [600, 1500, 500, 1200],
  view: { s: 1, tx: 30, ty: 7, ground: true },
  alt: 'Lateral lunge, seen from the front: step wide and sit back into one hip with the other leg straight, then push back to standing.',
};
