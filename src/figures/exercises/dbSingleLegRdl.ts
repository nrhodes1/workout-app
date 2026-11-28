import type { ExerciseAnimation } from '../types';

export const dbSingleLegRdl: ExerciseAnimation = {
  id: 'db-single-leg-rdl',
  pin: { joint: 'ankle' },
  start: { thigh: 70, shin: 96, torso: -6, neck: -30, upperArm: 100, forearm: 100 },
  end: { thigh: 86, shin: 94, torso: -92, neck: -90, upperArm: 92, forearm: 92 },
  held: { kind: 'dumbbell' },
  farLeg: { start: { thigh: 175, shin: 175, foot: 0 }, end: { thigh: 98, shin: 140, foot: 20 } },
  primary: ['hamstrings', 'glutes'],
  secondary: ['lowerBack', 'forearms'],
  alt: 'Single-leg Romanian deadlift: hinge forward on one leg while the other leg reaches straight back, then stand tall.',
};
