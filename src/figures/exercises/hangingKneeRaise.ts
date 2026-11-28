import type { ExerciseAnimation } from '../types';

export const hangingKneeRaise: ExerciseAnimation = {
  id: 'hanging-knee-raise',
  pin: { joint: 'hand', at: [190, 28] },
  start: { thigh: 92, shin: 95, torso: -92, neck: -88, upperArm: -85, forearm: -85, foot: 60 },
  end: { thigh: 10, shin: 105, torso: -100, neck: -85, upperArm: -85, forearm: -85, foot: 40 },
  props: [{ kind: 'pullUpBar', at: [190, 28] }],
  primary: ['abs'],
  secondary: ['forearms'],
  alt: 'Hanging knee raise: hang from the bar and raise your knees toward your chest without swinging, then lower slowly.',
};
