import type { ExerciseAnimation } from '../types';

export const dbBenchHipThrust: ExerciseAnimation = {
  id: 'db-bench-hip-thrust',
  pin: { joint: 'ankle' },
  start: { thigh: 223.3, shin: 112.5, torso: -30.4, neck: -20, upperArm: 164.6, forearm: 164.6 },
  via: [
    { thigh: 219.2, shin: 106.4, torso: -25.4, neck: -20, upperArm: 169.6, forearm: 169.6 },
    { thigh: 214.5, shin: 101, torso: -20.6, neck: -20, upperArm: 174.4, forearm: 174.4 },
    { thigh: 209.4, shin: 96.3, torso: -15.9, neck: -20, upperArm: 179.1, forearm: 179.1 },
    { thigh: 204.1, shin: 92.5, torso: -11.3, neck: -20, upperArm: 183.7, forearm: 183.7 },
    { thigh: 198.8, shin: 89.6, torso: -6.8, neck: -20, upperArm: 188.2, forearm: 188.2 },
    { thigh: 193.5, shin: 87.6, torso: -2.3, neck: -20, upperArm: 192.7, forearm: 192.7 },
    { thigh: 188.4, shin: 86.5, torso: 2.1, neck: -20, upperArm: 197.1, forearm: 197.1 },
  ],
  end: { thigh: 183.4, shin: 86.4, torso: 6.6, neck: -20, upperArm: 201.6, forearm: 201.6 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [345.5, 206] }],
  supine: true,
  primary: ['glutes'],
  secondary: ['hamstrings'],
  alt: 'Bench hip thrust: rest your upper back on the edge of the bench with a dumbbell on your hips, drive your hips up until your body is level, then lower.',
};
