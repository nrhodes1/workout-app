import type { FrontAnimation } from '../types';
import { chinUp } from './chinUp';

// The chin-up with the hands close together.
export const neutralPullUp: FrontAnimation = {
  ...chinUp,
  id: 'neutral-pullup',
  grip: 13,
  primary: ['lats', 'biceps'],
  secondary: ['upperBack'],
  view: { s: 0.888, tx: 21.3, ty: -5.9, ground: false },
  alt: 'Close-grip pull-up, seen from behind: hands close together with your palms facing each other, pull yourself up to the bar, then return to a full hang.',
};
