import type { SideAnimation } from '../types';

// Ported from `crunch` in the reference implementation (SPECS).
export const crunch: SideAnimation = {
  id: 'crunch',
  pin: { joint: 'hip', at: [150, 239.3] }, // 0.2 above the reference, so the shoes stay on the floor
  face: -90,
  start: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: 5, forearm: 5 },
  end: { thigh: -50, shin: 64, torso: 212, neck: 224, upperArm: -8, forearm: -8 },
  primary: ['abs'],
  timing: [400, 900, 500, 1200],
  view: { s: 1, tx: 49.7, ty: -82.2, ground: true, shadow: true },
  alt: 'Crunch: lying on your back with your knees bent, curl your ribs toward your pelvis, then lower.',
};
