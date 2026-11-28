import type { SideAnimation } from '../types';
import { dbGobletSquat } from './dbGobletSquat';

// The goblet squat's legs and hips, with a dumbbell racked on each shoulder: elbows high, hands at the collarbone.
// The arm turns with the torso so the elbows stay up at the bottom.
export const dbFrontSquat: SideAnimation = {
  ...dbGobletSquat,
  id: 'db-front-squat',
  start: { ...dbGobletSquat.start, upperArm: 25, forearm: -150 },
  end: { ...dbGobletSquat.end, upperArm: 52, forearm: -122 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['quads'],
  secondary: ['glutes', 'abs'],
  view: { s: 1, tx: 112.5, ty: 4.6, ground: true },
  alt: 'Dumbbell front squat: with a dumbbell resting on each shoulder and your elbows high, squat to at least parallel, then stand.',
};
