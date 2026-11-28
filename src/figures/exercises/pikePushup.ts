import type { ExerciseAnimation } from '../types';

export const pikePushup: ExerciseAnimation = {
  id: 'pike-pushup',
  pin: { joint: 'hand', at: [190, 244] },
  start: { thigh: 143, shin: 143, torso: 45, neck: 65, upperArm: 170, forearm: 70, foot: 60 },
  end: { thigh: 116.6, shin: 116.6, torso: 55, neck: 60, upperArm: 70, forearm: 70, foot: 60 },
  primary: ['frontDelts', 'sideDelts', 'triceps'],
  secondary: ['upperBack', 'abs'],
  alt: 'Pike push-up: hips high in an upside-down V, bend your elbows to lower the top of your head between your hands, then press back up.',
};
