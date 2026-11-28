import type { ExerciseAnimation } from '../types';

export const dbRdl: ExerciseAnimation = {
  id: 'db-rdl',
  pin: { joint: 'ankle' },
  start: { thigh: 62, shin: 98, torso: -12, neck: -32, upperArm: 98, forearm: 98 },
  end: { thigh: 84, shin: 96, torso: -92, neck: -88, upperArm: 92, forearm: 92 },
  held: { kind: 'dumbbell' },
  primary: ['glutes', 'hamstrings'],
  secondary: ['lowerBack', 'forearms'],
  alt: 'Dumbbell Romanian deadlift: push the hips back with soft knees and a flat back until the dumbbells pass the knees, then stand tall.',
};
