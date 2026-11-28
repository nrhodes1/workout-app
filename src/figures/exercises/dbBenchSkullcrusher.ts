import type { ExerciseAnimation } from '../types';

export const dbBenchSkullcrusher: ExerciseAnimation = {
  id: 'db-bench-skullcrusher',
  pin: { joint: 'hip', at: [190, 194.5] },
  start: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: -90, forearm: 10 },
  end: { thigh: 192, shin: 90, torso: 0, neck: -20, upperArm: -90, forearm: -90 },
  held: { kind: 'dumbbell', view: 'side' },
  props: [{ kind: 'bench', at: [230, 206] }],
  supine: true,
  primary: ['triceps'],
  secondary: ['forearms'],
  alt: 'Bench skull crusher: lie on the bench with your upper arms vertical, bend only your elbows to lower the dumbbells beside your head, then straighten your arms.',
};
