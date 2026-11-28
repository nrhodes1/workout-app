import type { ExerciseAnimation } from '../types';

export const dbPullover: ExerciseAnimation = {
  id: 'db-pullover',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: -12, forearm: -12 },
  end: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: -90, forearm: -90 },
  held: { kind: 'dumbbell' },
  supine: true,
  primary: ['lats'],
  secondary: ['chest', 'triceps'],
  alt: 'Floor pullover: hold one dumbbell with both hands, lower it in an arc behind your head, then pull it back over your chest with straight-ish arms.',
};
