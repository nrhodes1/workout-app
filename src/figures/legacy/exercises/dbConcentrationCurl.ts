import type { ExerciseAnimation } from '../types';

export const dbConcentrationCurl: ExerciseAnimation = {
  id: 'db-concentration-curl',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: -55, shin: 61.7, torso: -64, neck: -52, upperArm: 105, forearm: 40 },
  end: { thigh: -55, shin: 61.7, torso: -64, neck: -52, upperArm: 105, forearm: -70 },
  held: { kind: 'dumbbell' },
  primary: ['biceps'],
  secondary: ['forearms'],
  alt: 'Concentration curl: sit with your elbow braced against your inner thigh, curl the dumbbell toward your shoulder, then lower slowly.',
};
