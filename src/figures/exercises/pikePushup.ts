import type { SideAnimation } from '../types';

// Hips high in an inverted V, toes and hands planted. The hips drift forward as the head lowers between the hands.
export const pikePushup: SideAnimation = {
  id: 'pike-pushup',
  pin: { joint: 'ankle', at: [70, 233.2] },
  foot: 40,
  hand: 'flat',
  ik: { hand: [255, 246.4], side: -1 },
  start: { thigh: 135, shin: 135, torso: 46, neck: 58, upperArm: 90, forearm: 90 },
  end: { thigh: 148, shin: 148, torso: 42, neck: 66, upperArm: 90, forearm: 90 },
  primary: ['frontDelts', 'triceps'],
  secondary: ['upperBack', 'chest'],
  timing: [500, 1300, 400, 1100],
  view: { s: 1, tx: 24, ty: -56.8, ground: true, shadow: true },
  alt: 'Pike push-up: hips high in an upside-down V, bend your elbows to lower the top of your head between your hands, then press back up.',
};
