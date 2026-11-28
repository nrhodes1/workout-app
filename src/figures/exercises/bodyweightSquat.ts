import type { SideAnimation } from '../types';
import { dbGobletSquat } from './dbGobletSquat';

// The goblet squat without a weight: the arms reach forward for balance on the way down.
// Tempo from the planner: three seconds down, a pause, and a fast stand.
export const bodyweightSquat: SideAnimation = {
  ...dbGobletSquat,
  id: 'bodyweight-squat',
  start: { ...dbGobletSquat.start, upperArm: 84, forearm: 84 },
  end: { ...dbGobletSquat.end, upperArm: -2, forearm: -4 },
  held: undefined,
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'abs'],
  timing: [500, 3000, 1000, 700],
  view: { s: 1, tx: 94.4, ty: 4.6, ground: true },
  alt: 'Tempo bodyweight squat: reach your arms forward and take three seconds to sit down between your hips, pause at the bottom, then stand up fast.',
};
