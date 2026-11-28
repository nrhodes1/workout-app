import type { ExerciseAnimation } from '../types';

export const dbHipThrust: ExerciseAnimation = {
  id: 'db-hip-thrust',
  pin: { joint: 'ankle' },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 195, forearm: 195 },
  via: { thigh: 214, shin: 120.5, torso: 12.5, neck: -20, upperArm: 207, forearm: 207 },
  end: { thigh: 207, shin: 90, torso: 25, neck: -20, upperArm: 218, forearm: 218 },
  held: { kind: 'dumbbell' },
  supine: true,
  primary: ['glutes'],
  secondary: ['hamstrings'],
  alt: 'Floor hip thrust: lie with your shoulders on the floor and a dumbbell on your hips, drive your hips up, and squeeze at the top.',
};
