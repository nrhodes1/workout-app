import type { ExerciseAnimation } from '../types';

export const dbKickback: ExerciseAnimation = {
  id: 'db-kickback',
  pin: { joint: 'ankle' },
  start: { thigh: 60, shin: 98, torso: -30, neck: -45, upperArm: 150, forearm: 90 },
  end: { thigh: 60, shin: 98, torso: -30, neck: -45, upperArm: 150, forearm: 150 },
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['triceps'],
  secondary: ['rearDelts'],
  alt: 'Triceps kickback: hinge forward with your upper arm pinned to your side, straighten your elbow to push the dumbbell back, then bend it again.',
};
