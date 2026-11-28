import type { SideAnimation } from '../types';

// The lying rig curled into a shallow banana: shoulders and straight legs off the floor, arms reaching past the
// head. A small, slow bob keeps the hold alive.
export const hollowHold: SideAnimation = {
  id: 'hollow-hold',
  pin: { joint: 'hip', at: [150, 239.3] },
  face: -90,
  foot: -104,
  start: { thigh: -12, shin: -12, torso: 197, neck: 204, upperArm: 194, forearm: 192 },
  end: { thigh: -16, shin: -16, torso: 201, neck: 208, upperArm: 198, forearm: 196 },
  primary: ['abs'],
  secondary: ['quads'],
  timing: [1200, 1500, 1200, 1500],
  view: { s: 1, tx: 45.8, ty: -82.5, ground: true, shadow: true },
  alt: 'Hollow hold: lying on your back, press your lower back into the floor and lift your shoulders and straight legs, arms reaching past your head; hold.',
};
