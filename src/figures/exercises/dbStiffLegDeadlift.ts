import type { ExerciseAnimation } from '../types';

export const dbStiffLegDeadlift: ExerciseAnimation = {
  id: 'db-stiff-leg-deadlift',
  pin: { joint: 'ankle' },
  start: { thigh: 80, shin: 86, torso: -10, neck: -30, upperArm: 105, forearm: 105 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -88, upperArm: 92, forearm: 92 },
  held: { kind: 'dumbbell' },
  primary: ['hamstrings', 'glutes'],
  secondary: ['lowerBack', 'forearms'],
  alt: 'Stiff-leg deadlift: keep your legs nearly straight and your back flat, hinge until you feel the hamstrings stretch, then stand tall.',
};
