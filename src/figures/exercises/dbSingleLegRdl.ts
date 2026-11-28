import type { SideAnimation } from '../types';
import { dbRdl } from './dbRdl';

// The Romanian deadlift on the near leg: the far leg lifts behind in line with the torso as you hinge.
export const dbSingleLegRdl: SideAnimation = {
  ...dbRdl,
  id: 'db-single-leg-rdl',
  far: { start: { thigh: 90, shin: 94 }, end: { thigh: 156, shin: 158 }, foot: [0, 60] },
  end: { thigh: 80, shin: 93, torso: -20, neck: -36, upperArm: 90, forearm: 90 },
  primary: ['hamstrings', 'glutes'],
  view: { s: 1, tx: 128.4, ty: 4.5, ground: true },
  alt: 'Single-leg Romanian deadlift: balance on one leg, hinge forward as the other leg extends behind you with your hips square, then stand back up.',
};
