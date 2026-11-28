import type { ExerciseAnimation } from '../types';

export const dbOverheadPress: ExerciseAnimation = {
  id: 'db-ohp',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -92, upperArm: 65, forearm: -80 },
  end: { thigh: 88, shin: 92, torso: -94, neck: -92, upperArm: -80, forearm: -90 },
  held: { kind: 'dumbbell' },
  primary: ['frontDelts', 'sideDelts', 'triceps'],
  secondary: ['abs', 'upperBack'],
  alt: 'Standing dumbbell overhead press: start with the dumbbells at your shoulders, then press straight overhead until your arms are locked out.',
};
