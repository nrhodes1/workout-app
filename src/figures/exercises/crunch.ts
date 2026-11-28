import type { ExerciseAnimation } from '../types';

export const crunch: ExerciseAnimation = {
  id: 'crunch',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: -60, forearm: 85 },
  end: { thigh: 220, shin: 136, torso: -35, neck: -55, upperArm: -95, forearm: 50 },
  supine: true,
  primary: ['abs'],
  alt: 'Crunch: with your hands lightly behind your head, curl your ribs toward your pelvis, then lower back down.',
};
