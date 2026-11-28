import type { ExerciseAnimation } from '../types';

export const dbFrontSquat: ExerciseAnimation = {
  id: 'db-front-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 20, forearm: -130 },
  end: { thigh: 12, shin: 105, torso: -68, neck: -78, upperArm: 5, forearm: -125 },
  held: { kind: 'dumbbell' },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['abs', 'upperBack'],
  alt: 'Dumbbell front squat: rest the dumbbells on your shoulders with your elbows high, squat to at least parallel, then drive up.',
};
