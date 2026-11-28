import type { ExerciseAnimation } from '../types';

export const hangingLegRaise: ExerciseAnimation = {
  id: 'hanging-leg-raise',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 92, shin: 92, torso: -92, neck: -88, upperArm: -85, forearm: -85, foot: 60 },
  end: { thigh: 3, shin: 5, torso: -100, neck: -85, upperArm: -85, forearm: -85, foot: 0 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['abs'],
  secondary: ['forearms'],
  alt: 'Hanging leg raise: hang from the bar and lift your straight legs to hip height or higher, then lower slowly.',
};
