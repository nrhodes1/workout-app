import type { ExerciseAnimation } from '../types';

// Forearms swing 150° from behind the head to straight up; end uses 270 (= -90) to keep the swing under 180°.
export const dbOverheadExtension: ExerciseAnimation = {
  id: 'db-overhead-extension',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: -80, forearm: 120 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: -80, forearm: 270 },
  held: { kind: 'dumbbell' },
  primary: ['triceps'],
  secondary: ['abs'],
  alt: 'Overhead triceps extension: hold one dumbbell overhead with both hands, lower it behind your head by bending your elbows, then straighten your arms.',
};
