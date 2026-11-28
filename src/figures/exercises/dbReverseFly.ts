import type { FrontAnimation } from '../types';

// Ported from `brevfly` in the reference implementation (SPECS). Back view. The spec calls this the weakest drawing (foreshortened torso): review it on a phone.
export const dbReverseFly: FrontAnimation = {
  id: 'db-reverse-fly',
  front: true,
  back: true,
  start: { lean: 0, scale: 0.55, shrug: 0, pelvis: [0, 6], feet: [-14, 14], arm: [8, 8] },
  end: { lean: 0, scale: 0.55, shrug: 0, pelvis: [0, 6], feet: [-14, 14], arm: [88, 84] },
  head: [0, 2],
  held: 'both',
  primary: ['rearDelts', 'upperBack'],
  secondary: ['traps'],
  timing: [500, 1100, 400, 1700],
  view: { s: 1, tx: 0, ty: -18.7, ground: true },
  alt: 'Bent-over reverse fly, seen from behind: hinged forward, open your arms out to the sides, then lower.',
};
