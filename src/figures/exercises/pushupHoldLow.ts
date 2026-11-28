import type { ExerciseAnimation } from '../types';
import { pushUp } from './pushUp';

export const pushupHoldLow: ExerciseAnimation = {
  ...pushUp,
  start: pushUp.end,
  end: pushUp.start,
  id: 'pushup-hold-low',
  thumbPose: 1,
  alt: 'Low push-up hold: lower into the bottom of a push-up with your elbows tucked and hover just above the floor, keeping your body in one line.',
  primary: ['chest'],
  secondary: ['triceps', 'frontDelts', 'abs'],
};
