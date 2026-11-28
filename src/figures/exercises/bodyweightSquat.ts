import type { ExerciseAnimation } from '../types';

export const bodyweightSquat: ExerciseAnimation = {
  id: 'bodyweight-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 0, forearm: 0 },
  end: { thigh: 12, shin: 105, torso: -55, neck: -68, upperArm: 0, forearm: 0 },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'abs', 'lowerBack'],
  alt: 'Tempo bodyweight squat: reach your arms forward, sit down for three seconds, pause at the bottom, then stand up fast.',
};
