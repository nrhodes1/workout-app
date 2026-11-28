import type { ExerciseAnimation } from '../types';

export const dbBulgarianSplitSquat: ExerciseAnimation = {
  id: 'db-bulgarian-split-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 75, shin: 95, torso: -90, neck: -90, upperArm: 92, forearm: 92 },
  end: { thigh: 5, shin: 95, torso: -86, neck: -86, upperArm: 94, forearm: 94 },
  held: { kind: 'dumbbell' },
  props: [{ kind: 'bench', at: [88, 206] }],
  farLeg: { start: { thigh: 110.5, shin: 166.3, foot: 0 }, via: [
    { thigh: 100.8, shin: 172.3, foot: 0 },
    { thigh: 92.6, shin: 177.7, foot: 0 },
    { thigh: 85.6, shin: 183.2, foot: 0 },
    { thigh: 80.1, shin: 189.1, foot: 0 },
    { thigh: 76.3, shin: 196, foot: 0 },
    { thigh: 75.1, shin: 204.6, foot: 0 },
    { thigh: 77.6, shin: 215.5, foot: 0 },
  ], end: { thigh: 85.2, shin: 229.7, foot: 0 } },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'forearms'],
  alt: 'Bulgarian split squat: rest your back foot on the bench, lower straight down until your front thigh is level, then drive back up.',
};
