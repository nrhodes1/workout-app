import type { FrontAnimation } from '../types';

// Ported from `bchinup` in the reference implementation (SPECS). Back view: the lats and upper back are the target.
export const chinUp: FrontAnimation = {
  id: 'chinup',
  front: true,
  back: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 52], feet: [-9, 9], arm: [0, 0] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 12], feet: [-9, 9], arm: [0, 0] },
  grip: 22,
  barY: 24,
  hang: 127.5,
  primary: ['lats', 'upperBack'],
  secondary: ['triceps'],
  timing: [400, 1400, 500, 1800],
  view: { s: 0.858, tx: 27.1, ty: 0.3, ground: false },
  alt: 'Chin-up, seen from behind: with an underhand shoulder-width grip, pull yourself up to the bar, then lower with control.',
};
