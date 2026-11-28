import type { ExerciseAnimation } from '../types';

export const dbSeatedPress: ExerciseAnimation = {
  id: 'db-seated-press',
  pin: { joint: 'hip', at: [190, 195] },
  start: { thigh: -12, shin: 90, torso: -92, neck: -92, upperArm: 65, forearm: -80 },
  end: { thigh: -12, shin: 90, torso: -94, neck: -92, upperArm: -80, forearm: -90 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [220, 206] }],
  primary: ['frontDelts', 'sideDelts', 'triceps'],
  secondary: ['upperBack'],
  alt: 'Seated dumbbell shoulder press: sit tall on the bench with the dumbbells at your shoulders, then press straight overhead and lower with control.',
};
