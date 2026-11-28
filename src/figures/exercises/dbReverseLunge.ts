import type { ExerciseAnimation } from '../types';

export const dbReverseLunge: ExerciseAnimation = {
  id: 'db-reverse-lunge',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -90, neck: -90, upperArm: 92, forearm: 92 },
  end: { thigh: 2, shin: 95, torso: -82, neck: -82, upperArm: 94, forearm: 94 },
  held: { kind: 'dumbbell' },
  farLeg: { start: { thigh: 88, shin: 92, foot: 0 }, via: { thigh: 59.4, shin: 168.2, foot: 30 }, end: { thigh: 106.6, shin: 192.1, foot: 60 } },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'forearms'],
  alt: 'Dumbbell reverse lunge: step one foot back and lower until your front thigh is level with the floor, then push through the front heel to stand.',
};
