import type { FrontAnimation } from '../types';

// Ported from `bpullup` in the reference implementation (SPECS). Back view: the lats are the target.
export const widePullUp: FrontAnimation = {
  id: 'wide-pullup',
  front: true,
  back: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 52], feet: [-9, 9], arm: [0, 0] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 12], feet: [-9, 9], arm: [0, 0] },
  grip: 48,
  barY: 24,
  hang: 127.5,
  primary: ['lats'],
  secondary: ['triceps', 'traps'],
  timing: [400, 1400, 500, 1800],
  view: { s: 0.858, tx: 27.1, ty: 0.3, ground: false },
  alt: 'Wide-grip pull-up, seen from behind: with your hands well outside your shoulders, pull your elbows down to lift your body, then lower to a full hang.',
};
