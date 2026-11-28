import type { ExerciseAnimation } from '../types';

// One working arm shown; the braced hand is off-screen.
export const dbOneArmRow: ExerciseAnimation = {
  id: 'db-one-arm-row',
  pin: { joint: 'ankle' },
  start: { thigh: 55, shin: 100, torso: -8, neck: -30, upperArm: 100, forearm: 100 },
  end: { thigh: 55, shin: 100, torso: -8, neck: -30, upperArm: 190, forearm: 95 },
  armInFront: true,
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['lats', 'upperBack'],
  secondary: ['biceps', 'rearDelts', 'lowerBack'],
  alt: 'One-arm dumbbell row: brace one hand on your knee or a chair, then row the dumbbell to your hip and lower it slowly.',
};
