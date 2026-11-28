import type { SideAnimation } from '../types';

// Shoulders on the edge of the bench, feet planted, one dumbbell on the hips: drive the hips up until the body
// is level from knees to shoulders. Leg angles are solved so the feet stay put.
export const dbBenchHipThrust: SideAnimation = {
  id: 'db-bench-hip-thrust',
  pin: { joint: 'ankle', at: [250, 244] },
  bench: { x0: 30, x1: 125, top: 191 },
  face: -90,
  start: { thigh: -27.5, shin: 77.4, torso: 205.2, neck: 200, upperArm: 7.3, forearm: 19.6 },
  end: { thigh: 0, shin: 90, torso: 180, neck: 180, upperArm: -17.9, forearm: -5.6 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['glutes'],
  secondary: ['hamstrings', 'quads'],
  timing: [500, 1100, 700, 1500],
  view: { s: 1, tx: 41.5, ty: -65.5, ground: true },
  alt: 'Bench hip thrust: shoulders on the edge of the bench and a dumbbell across your hips, drive your hips up until your body is level, squeeze, then lower.',
};
