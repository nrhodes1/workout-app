import type { ExerciseAnimation } from '../types';

export const dbSkullcrusher: ExerciseAnimation = {
  id: 'db-skullcrusher',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: -90, forearm: 10 },
  end: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: -90, forearm: -90 },
  held: { kind: 'dumbbell', view: 'side' },
  supine: true,
  primary: ['triceps'],
  secondary: ['forearms'],
  alt: 'Floor skull crusher: lie on your back with your upper arms vertical, bend only your elbows to lower the dumbbells beside your head, then straighten your arms.',
};
