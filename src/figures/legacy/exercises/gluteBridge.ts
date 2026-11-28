import type { ExerciseAnimation } from '../types';

export const gluteBridge: ExerciseAnimation = {
  id: 'glute-bridge',
  pin: { joint: 'ankle' },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 180, forearm: 180 },
  via: { thigh: 214, shin: 120.5, torso: 12.5, neck: -20, upperArm: 180, forearm: 180 },
  end: { thigh: 207, shin: 90, torso: 25, neck: -20, upperArm: 180, forearm: 180 },
  supine: true,
  primary: ['glutes'],
  secondary: ['hamstrings'],
  alt: 'Glute bridge: lie on your back with your heels close to your hips, lift your hips until your body is a straight line, and squeeze.',
};
