import type { ExerciseAnimation } from '../types';

export const pullUp: ExerciseAnimation = {
  id: 'pullup',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 95, shin: 175, torso: -96, neck: -88, upperArm: -78, forearm: -78, foot: 30 },
  end: { thigh: 95, shin: 175, torso: -105, neck: -70, upperArm: 33, forearm: -107, foot: 30 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['lats'],
  secondary: ['biceps', 'upperBack', 'forearms'],
  alt: 'Pull-up: hang from the bar with straight arms, then pull your elbows down until your chin clears the bar.',
};
