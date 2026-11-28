import type { SideAnimation } from '../types';

// Ported from `floorpress` in the reference implementation (SPECS).
export const dbFloorPress: SideAnimation = {
  id: 'db-floor-press',
  pin: { joint: 'hip', at: [150, 239.3] }, // 0.2 above the reference, so the shoes stay on the floor
  face: -90,
  start: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: 10, forearm: -90 },
  end: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: -90, forearm: -90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['chest', 'triceps'],
  secondary: ['frontDelts'],
  timing: [500, 1100, 500, 1500],
  view: { s: 1, tx: 49.7, ty: -71.6, ground: true, shadow: true },
  alt: 'Dumbbell floor press: lying on your back, press the dumbbells straight up, then lower until your upper arms touch the floor.',
};
