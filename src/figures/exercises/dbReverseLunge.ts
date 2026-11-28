import type { SideAnimation } from '../types';

// Ported from `lunge` in the reference implementation (SPECS).
export const dbReverseLunge: SideAnimation = {
  id: 'db-reverse-lunge',
  pin: { joint: 'ankle', at: [88, 244] },
  // `via` is added to the reference: it keeps the back toe from dipping through the floor mid-step.
  far: { start: { thigh: 88, shin: 92 }, via: { thigh: 94, shin: 146.5 }, end: { thigh: 100, shin: 190 }, foot: [0, 60] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  end: { thigh: 6, shin: 98, torso: -88, neck: -86, upperArm: 90, forearm: 90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'calves'],
  timing: [600, 1700, 500, 1200],
  view: { s: 0.997, tx: 127.9, ty: 0.9, ground: true },
  alt: 'Dumbbell reverse lunge: step back, lower your back knee toward the floor, then drive through your front heel to return.',
};
