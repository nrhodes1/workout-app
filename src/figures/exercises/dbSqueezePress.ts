import type { ExerciseAnimation } from '../types';

export const dbSqueezePress: ExerciseAnimation = {
  id: 'db-squeeze-press',
  pin: { joint: 'hip', at: [190, 243.5] },
  start: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 190, forearm: 283 },
  end: { thigh: 220, shin: 136, torso: 0, neck: -20, upperArm: 270, forearm: 270 },
  supine: true,
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['chest'],
  secondary: ['triceps', 'frontDelts'],
  alt: 'Squeeze press: lie on your back pressing the dumbbells together the whole time, and press straight up from your chest.',
};
