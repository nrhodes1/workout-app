import type { ExerciseAnimation } from '../types';

export const dbSplitSquat: ExerciseAnimation = {
  id: 'db-split-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 75, shin: 95, torso: -90, neck: -90, upperArm: 92, forearm: 92 },
  end: { thigh: 5, shin: 95, torso: -86, neck: -86, upperArm: 94, forearm: 94 },
  held: { kind: 'dumbbell' },
  farLeg: { start: { thigh: 136.2, shin: 137.3, foot: 60 }, via: { thigh: 118.5, shin: 149.5, foot: 60 }, end: { thigh: 97.8, shin: 191.7, foot: 60 } },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'forearms'],
  alt: 'Dumbbell split squat: stand with one foot far forward, lower straight down until your front thigh is level, then press back up.',
};
