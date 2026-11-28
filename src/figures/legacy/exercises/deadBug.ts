import type { ExerciseAnimation } from '../types';

export const deadBug: ExerciseAnimation = {
  id: 'dead-bug',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 270, shin: 180, torso: 0, neck: -20, upperArm: -90, forearm: -90 },
  end: { thigh: 270, shin: 180, torso: 0, neck: -20, upperArm: -12, forearm: -12 },
  farLeg: { start: { thigh: 270, shin: 180 }, end: { thigh: 195, shin: 195 } },
  supine: true,
  primary: ['abs'],
  alt: 'Dead bug: with your low back glued to the floor, lower one arm overhead and the opposite leg out straight, then return and switch sides.',
};
