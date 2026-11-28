import type { SideAnimation } from '../types';

// Ported from `hknee` in the reference implementation (SPECS).
export const hangingKneeRaise: SideAnimation = {
  id: 'hanging-knee-raise',
  pin: { joint: 'hand', at: [0, 0] },
  foot: 100,
  start: { thigh: 84, shin: 92, torso: -93, neck: -82, upperArm: -97, forearm: -97 },
  end: { thigh: 10, shin: 98, torso: -100, neck: -80, upperArm: -97, forearm: -97 },
  props: ['pullUpBar'],
  primary: ['abs'],
  secondary: ['forearms'],
  timing: [400, 1100, 500, 1500],
  view: { s: 0.725, tx: 157.7, ty: 51.2, ground: false }, // 0.3 above the reference, so the toes clear the safe area
  alt: 'Hanging knee raise: hang from the bar, bring your knees up toward your chest without swinging, then lower slowly.',
};
