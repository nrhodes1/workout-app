import type { ExerciseAnimation } from '../types';

export const dbStepUp: ExerciseAnimation = {
  id: 'db-step-up',
  pin: { joint: 'ankle', at: [190, 195] },
  start: { thigh: 10, shin: 105, torso: -86, neck: -86, upperArm: 92, forearm: 92 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 92, forearm: 92 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [205, 206] }],
  farLeg: { start: { thigh: 86, shin: 118.5, foot: 0 }, via: [
    { thigh: 75.1, shin: 116.8, foot: 0 },
    { thigh: 66.5, shin: 113.9, foot: 0 },
    { thigh: 58.8, shin: 111.1, foot: 0 },
    { thigh: 51.4, shin: 109.1, foot: 0 },
    { thigh: 43.6, shin: 107.8, foot: 0 },
    { thigh: 35.1, shin: 107.2, foot: 0 },
    { thigh: 25.7, shin: 106.5, foot: 0 },
  ], end: { thigh: 15, shin: 105, foot: 0 } },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'forearms'],
  alt: 'Dumbbell step-up: plant your whole foot on the bench, drive up through that heel until you stand tall, then lower slowly.',
};
