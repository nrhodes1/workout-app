import type { ExerciseAnimation } from '../types';

export const dbSeatedCurl: ExerciseAnimation = {
  id: 'db-seated-curl',
  pin: { joint: 'hip', at: [190, 195] },
  start: { thigh: -12, shin: 90, torso: -92, neck: -90, upperArm: 86, forearm: 90 },
  end: { thigh: -12, shin: 90, torso: -92, neck: -90, upperArm: 86, forearm: -75 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [220, 206] }],
  primary: ['biceps'],
  secondary: ['forearms'],
  alt: 'Seated dumbbell curl: sit upright on the bench with your elbows pinned to your sides, curl the dumbbells up, then lower slowly.',
};
