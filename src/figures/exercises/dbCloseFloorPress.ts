import type { ExerciseAnimation } from '../types';

export const dbCloseFloorPress: ExerciseAnimation = {
  id: 'db-close-floor-press',
  pin: { joint: 'hip', at: [190, 243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 194, forearm: 280 },
  end: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 270, forearm: 270 },
  supine: true,
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['triceps', 'chest'],
  secondary: ['frontDelts'],
  alt: 'Close-grip floor press: lie on your back with the dumbbells touching and your elbows close to your sides, then press straight up.',
};
