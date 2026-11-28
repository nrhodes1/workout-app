import type { SideAnimation } from '../types';

// Ported from `goblet` in the reference implementation (SPECS).
export const dbGobletSquat: SideAnimation = {
  id: 'db-goblet-squat',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: 86, forearm: -62 },
  end: { thigh: 10, shin: 105, torso: -52, neck: -74, upperArm: 86, forearm: -62 },
  held: { type: 'vert' },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'abs'],
  timing: [600, 1800, 500, 1200],
  view: { s: 0.997, tx: 106.2, ty: 0.9, ground: true },
  alt: 'Goblet squat: hold the dumbbell at your chest, sit down between your hips with your chest tall, then stand back up.',
};
