import type { SideAnimation } from '../types';

// The near foot is planted on the bench: drive up through it to stand on the bench, then step back down.
export const dbStepUp: SideAnimation = {
  id: 'db-step-up',
  pin: { joint: 'ankle', at: [180, 190] },
  bench: { x0: 150, x1: 250, top: 196 },
  far: { start: { thigh: 98.8, shin: 104 }, end: { thigh: 84, shin: 100 }, foot: [0, 20] },
  start: { thigh: 10, shin: 105, torso: -75, neck: -78, upperArm: 92, forearm: 92 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'calves'],
  timing: [500, 1200, 400, 1700],
  view: { s: 0.864, tx: 43, ty: 45.7, ground: true },
  alt: 'Dumbbell step-up: plant your whole foot on the bench and drive up through that heel to stand on it, then lower yourself back down slowly.',
};
