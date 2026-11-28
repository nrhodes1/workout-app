import type { ExerciseAnimation } from '../types';

export const plank: ExerciseAnimation = {
  id: 'plank',
  pin: { joint: 'toe' },
  start: { thigh: 163, shin: 163, torso: -17, neck: -9, upperArm: 92, forearm: 90, foot: 60 },
  via: { thigh: 164.4, shin: 164.4, torso: -15.6, neck: -7.6, upperArm: 91, forearm: 45, foot: 60 },
  end: { thigh: 172.6, shin: 172.6, torso: -7.4, neck: 0.6, upperArm: 90, forearm: 0, foot: 60 },
  primary: ['abs'],
  secondary: ['frontDelts', 'glutes'],
  alt: 'Plank: lower from your hands to your forearms and hold your body in one straight line, with your abs and glutes tight.',
};
