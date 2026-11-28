import type { SideAnimation } from '../types';

// Ported from `pullup` in the reference implementation (SPECS).
export const pullUp: SideAnimation = {
  id: 'pullup',
  pin: { joint: 'hand', at: [0, 0] },
  foot: 100,
  start: { thigh: 82, shin: 160, torso: -93, neck: -82, upperArm: -97, forearm: -97 },
  end: { thigh: 82, shin: 160, torso: -104, neck: -78, upperArm: 72, forearm: -78 },
  props: ['pullUpBar'],
  primary: ['lats', 'biceps'],
  secondary: ['upperBack', 'forearms'],
  timing: [400, 1400, 500, 1800],
  view: { s: 0.87, tx: 219, ty: 42.6, ground: false },
  alt: 'Pull-up: from a full hang, pull your chest up to the bar by driving your elbows down, then lower with control.',
};
