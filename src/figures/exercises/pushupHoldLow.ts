import type { SideAnimation } from '../types';
import { pushUp } from './pushUp';

// The bottom of the push-up, hovering: a small, slow bob so the hold still reads as effort.
export const pushupHoldLow: SideAnimation = {
  ...pushUp,
  id: 'pushup-hold-low',
  start: { thigh: 173.5, shin: 173.5, torso: -6.5, neck: -8.5, upperArm: 90, forearm: 90 },
  end: pushUp.end,
  primary: ['chest'],
  secondary: ['triceps', 'frontDelts', 'abs'],
  timing: [1200, 1600, 1200, 1600],
  alt: 'Low push-up hold: lower into the bottom of a push-up with your elbows tucked and hover just above the floor, keeping your body in one line.',
};
