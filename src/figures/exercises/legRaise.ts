import type { SideAnimation } from '../types';

// The crunch's lying rig: back flat, arms by the sides, straight legs lift from just above the floor to vertical.
export const legRaise: SideAnimation = {
  id: 'leg-raise',
  pin: { joint: 'hip', at: [150, 239.3] },
  face: -90,
  foot: [-96, -170],
  start: { thigh: -6, shin: -6, torso: 180, neck: 180, upperArm: 5, forearm: 5 },
  end: { thigh: -82, shin: -82, torso: 180, neck: 180, upperArm: 5, forearm: 5 },
  primary: ['abs'],
  secondary: ['quads'],
  timing: [400, 1200, 400, 1800],
  view: { s: 1, tx: 25.4, ty: -42.1, ground: true, shadow: true },
  alt: 'Lying leg raise: lying on your back with your lower back pressed down, lift your straight legs to vertical, then lower them slowly without touching the floor.',
};
