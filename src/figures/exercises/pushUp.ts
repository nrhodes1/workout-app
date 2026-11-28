import type { SideAnimation } from '../types';

// Ported from `pushup` in the reference implementation (SPECS). The hands stay planted: the arms are solved by IK.
export const pushUp: SideAnimation = {
  id: 'pushup',
  pin: { joint: 'ankle', at: [60, 230.2] },
  foot: 62,
  hand: 'flat',
  ik: { hand: [254.4, 246.4], side: 1 },
  start: { thigh: 164.1, shin: 164.1, torso: -15.9, neck: -14, upperArm: 90, forearm: 90 },
  end: { thigh: 175, shin: 175, torso: -5, neck: -8, upperArm: 90, forearm: 90 },
  primary: ['chest', 'triceps', 'frontDelts'],
  secondary: ['abs'],
  timing: [500, 1100, 400, 1300],
  view: { s: 1, tx: 22, ty: -69.6, ground: true, shadow: true },
  alt: 'Push-up: with your body in one straight line, lower your chest toward the floor, then press back up.',
};
