import type { ExerciseAnimation } from '../types';

export const wallSit: ExerciseAnimation = {
  id: 'wall-sit',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 90, forearm: 90 },
  end: { thigh: 2, shin: 90, torso: -90, neck: -90, upperArm: 90, forearm: 90 },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads'],
  secondary: ['glutes', 'calves'],
  alt: 'Wall sit: slide your back down a wall until your thighs are level with the floor and your knees are over your ankles, then hold.',
};
