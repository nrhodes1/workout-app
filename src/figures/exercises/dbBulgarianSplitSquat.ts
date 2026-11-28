import type { SideAnimation } from '../types';

// The split squat with the back foot laces-down on a bench behind: drop straight down, then drive up.
// The back leg's angles are solved so its foot stays on the bench.
export const dbBulgarianSplitSquat: SideAnimation = {
  id: 'db-bulgarian-split-squat',
  pin: { joint: 'ankle', at: [88, 244] },
  bench: { x0: -82, x1: -28, top: 196 },
  far: { start: { thigh: 95.7, shin: 187.3 }, end: { thigh: 117.6, shin: 222.9 }, foot: [168, 168] },
  start: { thigh: 55, shin: 64, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  end: { thigh: 6, shin: 98, torso: -84, neck: -84, upperArm: 90, forearm: 90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings'],
  timing: [600, 1600, 400, 1200],
  view: { s: 1, tx: 178.5, ty: -4.4, ground: true },
  alt: 'Bulgarian split squat: back foot on the bench, front foot well forward; drop straight down until your front thigh is level, then drive up.',
};
