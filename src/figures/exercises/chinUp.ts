import type { ExerciseAnimation } from '../types';

export const chinUp: ExerciseAnimation = {
  id: 'chinup',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 95, shin: 175, torso: -96, neck: -88, upperArm: -78, forearm: -78, foot: 30 },
  end: { thigh: 95, shin: 175, torso: -100, neck: -60, upperArm: 18, forearm: -135, foot: 30 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['lats', 'biceps'],
  secondary: ['upperBack', 'forearms'],
  alt: 'Chin-up: hang from the bar with an underhand grip, then pull until your chin clears the bar and lower with control.',
};
