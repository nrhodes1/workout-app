import type { SideAnimation } from '../types';

// Face down on the floor with the head up: the arms start reaching forward on the floor, then the elbows
// pull back and up beside the ribs.
export const dbChestRowProne: SideAnimation = {
  id: 'db-chest-row-prone',
  pin: { joint: 'hip', at: [210, 240] },
  face: 180,
  foot: 90,
  start: { thigh: -4, shin: -5, torso: 180, neck: 190, upperArm: 186, forearm: 184 },
  end: { thigh: -4, shin: -5, torso: 180, neck: 190, upperArm: 315, forearm: 150 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['upperBack'],
  secondary: ['rearDelts', 'lats', 'biceps'],
  timing: [500, 1000, 600, 1500],
  view: { s: 1, tx: -4, ty: -87.8, ground: true, shadow: true },
  alt: 'Prone dumbbell row: lying face down with your head up, row both dumbbells back toward your ribs and squeeze your shoulder blades, then lower.',
};
