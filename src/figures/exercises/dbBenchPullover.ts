import type { ExerciseAnimation } from '../types';

export const dbBenchPullover: ExerciseAnimation = {
  id: 'db-bench-pullover',
  pin: { joint: 'hip', at: [190, 194.5] },
  start: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: 20, forearm: 20 },
  end: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: -90, forearm: -90 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [230, 206] }],
  supine: true,
  primary: ['lats'],
  secondary: ['chest', 'triceps'],
  alt: 'Bench pullover: lie across the bench holding one dumbbell, lower it in an arc behind your head below bench level, then pull it back over your chest.',
};
