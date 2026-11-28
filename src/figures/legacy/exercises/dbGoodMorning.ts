import type { ExerciseAnimation } from '../types';

export const dbGoodMorning: ExerciseAnimation = {
  id: 'db-good-morning',
  pin: { joint: 'ankle' },
  start: { thigh: 62, shin: 98, torso: -20, neck: -40, upperArm: 147, forearm: 2 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 75, forearm: -70 },
  held: { kind: 'dumbbell' },
  primary: ['hamstrings', 'lowerBack'],
  secondary: ['glutes'],
  alt: 'Dumbbell good morning: hold one dumbbell at your chest, push your hips back until your torso is near parallel, then stand tall.',
};
