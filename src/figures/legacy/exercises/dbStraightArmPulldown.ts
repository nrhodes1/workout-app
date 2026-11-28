import type { ExerciseAnimation } from '../types';

export const dbStraightArmPulldown: ExerciseAnimation = {
  id: 'db-straight-arm-pulldown',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 180, shin: 180, torso: 0, neck: -20, upperArm: -15, forearm: -15 },
  end: { thigh: 180, shin: 180, torso: 0, neck: -20, upperArm: -165, forearm: -165 },
  held: { kind: 'dumbbell' },
  primary: ['lats'],
  secondary: ['triceps', 'lowerBack'],
  alt: 'Prone straight-arm raise: lie face down with your arms reaching forward, then sweep your straight arms back to your hips.',
};
