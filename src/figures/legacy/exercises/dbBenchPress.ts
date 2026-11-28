import type { ExerciseAnimation } from '../types';

export const dbBenchPress: ExerciseAnimation = {
  id: 'db-bench-press',
  pin: { joint: 'hip', at: [190, 194.5] },
  start: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: 165, forearm: 280 },
  end: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: 270, forearm: 270 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [230, 206] }],
  supine: true,
  primary: ['chest', 'triceps'],
  secondary: ['frontDelts'],
  alt: 'Dumbbell bench press: lie back on the bench with your feet flat, lower the dumbbells until your elbows dip just below the bench, then press straight up.',
};
