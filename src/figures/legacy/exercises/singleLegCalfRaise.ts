import type { ExerciseAnimation } from '../types';
import { dbCalfRaise } from './dbCalfRaise';

export const singleLegCalfRaise: ExerciseAnimation = {
  ...dbCalfRaise,
  id: 'single-leg-calf-raise',
  farLeg: { start: { thigh: 92, shin: 150 }, end: { thigh: 92, shin: 150 } },
  alt: 'Single-leg calf raise: balance on one foot with your other foot lifted, rise onto the ball of your foot, then lower your heel slowly.',
};
