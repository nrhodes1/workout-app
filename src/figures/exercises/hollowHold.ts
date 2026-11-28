import type { ExerciseAnimation } from '../types';

export const hollowHold: ExerciseAnimation = {
  id: 'hollow-hold',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 180, shin: 180, torso: 0, neck: -20, upperArm: 0, forearm: 0 },
  end: { thigh: 190, shin: 190, torso: -15, neck: -35, upperArm: -15, forearm: -15 },
  supine: true,
  primary: ['abs'],
  secondary: ['quads'],
  alt: 'Hollow hold: press your low back into the floor, lift your shoulders and straight legs, and reach your arms overhead.',
};
