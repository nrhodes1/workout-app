import type { SideAnimation } from '../types';
import { dbRdl } from './dbRdl';

// The Romanian deadlift with nearly straight knees and a deeper hinge.
export const dbStiffLegDeadlift: SideAnimation = {
  ...dbRdl,
  id: 'db-stiff-leg-deadlift',
  start: { thigh: 88, shin: 92, torso: -92, neck: -88, upperArm: 88, forearm: 88 },
  end: { thigh: 86, shin: 92, torso: -14, neck: -30, upperArm: 90, forearm: 90 },
  primary: ['hamstrings'],
  secondary: ['glutes', 'lowerBack'],
  view: { s: 1, tx: 62.1, ty: 4.6, ground: true },
  alt: 'Stiff-leg deadlift: with your legs nearly straight and your back flat, hinge until you feel the hamstrings stretch, then squeeze your glutes to stand.',
};
