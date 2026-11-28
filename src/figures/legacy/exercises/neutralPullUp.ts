import type { ExerciseAnimation } from '../types';

export const neutralPullUp: ExerciseAnimation = {
  id: 'neutral-pullup',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 95, shin: 175, torso: -96, neck: -88, upperArm: -78, forearm: -78, foot: 30 },
  end: { thigh: 95, shin: 175, torso: -101, neck: -65, upperArm: 25, forearm: -120, foot: 30 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['lats', 'biceps'],
  secondary: ['upperBack', 'forearms'],
  alt: 'Close-grip pull-up: hang with your hands close together, then pull up until your chin clears the bar and lower to a full hang.',
};
