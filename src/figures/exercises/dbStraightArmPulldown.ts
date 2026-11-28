import type { FrontAnimation } from '../types';

// Lying face down on a mat, seen from above: the straight arms sweep from overhead, out to the sides, back to
// the hips.
export const dbStraightArmPulldown: FrontAnimation = {
  id: 'db-straight-arm-pulldown',
  front: true,
  back: true,
  mat: true,
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-12, 12], arm: [168, 170] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-12, 12], arm: [14, 12] },
  held: 'both',
  primary: ['lats'],
  secondary: ['rearDelts', 'triceps'],
  timing: [500, 1400, 500, 1600],
  view: { s: 0.834, tx: 31.5, ty: 45.8, ground: false },
  alt: 'Prone straight-arm raise, seen from above: lying face down holding light dumbbells, lift your straight arms slightly and sweep them from overhead back to your hips, then return.',
};
