import type { ExerciseAnimation } from '../types';

// Lying on the floor, head to the right. Elbows stay near the floor at the bottom.
export const dbFloorPress: ExerciseAnimation = {
  id: 'db-floor-press',
  pin: { joint: 'hip', at: [190, 243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 188, forearm: 285 },
  end: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 270, forearm: 270 },
  supine: true,
  held: { kind: 'dumbbell' },
  primary: ['chest', 'triceps'],
  secondary: ['frontDelts'],
  alt: 'Dumbbell floor press: lie on your back with your knees bent, lower the dumbbells until your upper arms rest on the floor, then press straight up.',
};
