import type { ExerciseAnimation } from '../types';

export const dbCurl: ExerciseAnimation = {
  id: 'db-curl',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 86, forearm: 90 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 86, forearm: -75 },
  held: { kind: 'dumbbell' },
  primary: ['biceps'],
  secondary: ['forearms'],
  alt: 'Dumbbell curl: keep your elbows pinned to your sides and curl the dumbbells up to your shoulders, then lower slowly.',
};
