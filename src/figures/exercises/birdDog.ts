import type { ExerciseAnimation } from '../types';

export const birdDog: ExerciseAnimation = {
  id: 'bird-dog',
  pin: { joint: 'ankle' },
  start: { thigh: 75, shin: 175, torso: -2, neck: -22, upperArm: 92, forearm: 90 },
  end: { thigh: 75, shin: 175, torso: -2, neck: -22, upperArm: -8, forearm: -8 },
  farLeg: { start: { thigh: 75, shin: 175 }, via: { thigh: 110, shin: 200 }, end: { thigh: 175, shin: 175 } },
  primary: ['lowerBack', 'glutes'],
  secondary: ['abs', 'frontDelts'],
  alt: 'Bird dog: on hands and knees, reach one arm forward and the opposite leg back until they are level with your back, then return.',
};
