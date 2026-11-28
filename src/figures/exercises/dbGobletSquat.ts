import type { ExerciseAnimation } from '../types';

export const dbGobletSquat: ExerciseAnimation = {
  id: 'db-goblet-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 86, shin: 94, torso: -92, neck: -90, upperArm: 75, forearm: -70 },
  end: { thigh: 12, shin: 105, torso: -55, neck: -68, upperArm: 95, forearm: -60 },
  held: { kind: 'dumbbell' },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 }, // descends first, so lowering takes the longer move
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'abs', 'lowerBack'],
  alt: 'Goblet squat: hold one dumbbell at your chest, sit down between your hips with your chest tall, then drive back up.',
};
