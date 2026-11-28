import type { SideAnimation } from '../types';

// Lying on a flat bench with the feet planted: the floor press, but the elbows can travel below the body.
export const dbBenchPress: SideAnimation = {
  id: 'db-bench-press',
  pin: { joint: 'ankle', at: [260, 244] },
  bench: { x0: 100, x1: 215, top: 186.5 },
  face: -90,
  start: { thigh: 4, shin: 90, torso: 180, neck: 180, upperArm: 30, forearm: -90 },
  end: { thigh: 4, shin: 90, torso: 180, neck: 180, upperArm: -86, forearm: -90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['chest'],
  secondary: ['triceps', 'frontDelts'],
  timing: [500, 1100, 500, 1700],
  view: { s: 1, tx: 6.4, ty: -34.7, ground: true },
  alt: 'Dumbbell bench press: lying on a flat bench with your feet planted, lower the dumbbells until your elbows dip below the bench, then press them up over your chest.',
};
