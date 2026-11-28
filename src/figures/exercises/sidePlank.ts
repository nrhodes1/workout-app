import type { FrontAnimation } from '../types';

// The front-view figure turned onto its side: propped on the lower forearm, feet stacked, top arm reaching up.
// The hips start low and lift until the body is one straight line.
export const sidePlank: FrontAnimation = {
  id: 'side-plank',
  front: true,
  tilt: { deg: -71.5, at: [176.5, 250] },
  start: { lean: 5, scale: 1, shrug: 0, pelvis: [-6, 1], feet: [-3, 3], arm: [90, 90], armL: [71.5, 161.5] },
  end: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-3, 3], arm: [90, 90], armL: [71.5, 161.5] },
  primary: ['obliques'],
  secondary: ['abs', 'sideDelts'],
  timing: [800, 1400, 1400, 1400],
  view: { s: 1, tx: 130.7, ty: -26.6, ground: true },
  alt: 'Side plank: propped on one forearm with your feet stacked, lift your hips until your body is a straight line from head to heels; hold.',
};
