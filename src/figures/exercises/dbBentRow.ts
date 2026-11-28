import type { ExerciseAnimation } from '../types';

export const dbBentRow: ExerciseAnimation = {
  id: 'db-bent-row',
  pin: { joint: 'ankle' },
  start: { thigh: 60, shin: 98, torso: -20, neck: -40, upperArm: 100, forearm: 100 },
  end: { thigh: 60, shin: 98, torso: -20, neck: -40, upperArm: 185, forearm: 100 },
  armInFront: true,
  held: { kind: 'dumbbell' },
  primary: ['lats', 'upperBack'],
  secondary: ['biceps', 'rearDelts', 'lowerBack'],
  alt: 'Bent-over dumbbell row: hinge forward with a flat back, then pull your elbows back past your ribs and lower slowly.',
};
