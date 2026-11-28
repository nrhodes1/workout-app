import type { SideAnimation } from '../types';

// Ported from `bridge` in the reference implementation (SPECS).
export const gluteBridge: SideAnimation = {
  id: 'glute-bridge',
  pin: { joint: 'ankle', at: [230, 244.1] },
  face: -90,
  start: { thigh: -55, shin: 71.3, torso: 180, neck: 180, upperArm: 5, forearm: 5 },
  // end torso and neck are 163.2 and 179.5 (reference: 163, 178), which keeps the head and hand on the floor.
  end: { thigh: -32.6, shin: 84.7, torso: 163.2, neck: 179.5, upperArm: 5, forearm: 5 },
  // Added to the reference: linear angles would dip the hand through the floor mid-lift.
  via: { thigh: -43.8, shin: 78, torso: 172.2, neck: 179.8, upperArm: 5, forearm: 5 },
  primary: ['glutes', 'hamstrings'],
  timing: [500, 1200, 700, 1500],
  view: { s: 1, tx: 57.4, ty: -82.7, ground: true, shadow: true },
  alt: 'Glute bridge: lie on your back with your knees bent, lift your hips until your body is a straight line, squeeze, then lower.',
};
