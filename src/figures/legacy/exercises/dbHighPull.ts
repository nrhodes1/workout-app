import type { ExerciseAnimation } from '../types';

export const dbHighPull: ExerciseAnimation = {
  id: 'db-high-pull',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 90, forearm: 90 },
  end: { thigh: 88, shin: 92, torso: -94, neck: -92, upperArm: -25, forearm: 100 },
  held: { kind: 'dumbbell' },
  primary: ['upperBack', 'sideDelts'],
  secondary: ['biceps', 'forearms'],
  alt: 'Dumbbell high pull: pull the dumbbells straight up to chest height, leading with high elbows, then lower under control.',
};
