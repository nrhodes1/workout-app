import type { ExerciseAnimation } from '../types';

export const widePullUp: ExerciseAnimation = {
  id: 'wide-pullup',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 95, shin: 175, torso: -96, neck: -88, upperArm: -78, forearm: -78, foot: 30 },
  end: { thigh: 95, shin: 175, torso: -102, neck: -80, upperArm: -4, forearm: -145, foot: 30 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['lats', 'upperBack'],
  secondary: ['biceps', 'rearDelts', 'forearms'],
  alt: 'Wide-grip pull-up: hang with your hands well outside your shoulders, then pull your elbows down toward your back pockets.',
};
