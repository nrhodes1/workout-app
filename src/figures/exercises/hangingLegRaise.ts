import type { SideAnimation } from '../types';
import { hangingKneeRaise } from './hangingKneeRaise';

// The hanging knee raise with straight legs lifted to hip height.
export const hangingLegRaise: SideAnimation = {
  ...hangingKneeRaise,
  id: 'hanging-leg-raise',
  foot: [100, 20],
  start: { thigh: 86, shin: 88, torso: -93, neck: -82, upperArm: -97, forearm: -97 },
  end: { thigh: 4, shin: 4, torso: -104, neck: -80, upperArm: -97, forearm: -97 },
  primary: ['abs'],
  secondary: ['forearms'],
  timing: [400, 1300, 500, 1700],
  view: { s: 0.831, tx: 128.7, ty: 20, ground: false },
  alt: 'Hanging leg raise: hang from the bar and lift your straight legs to hip height without swinging, then lower slowly.',
};
