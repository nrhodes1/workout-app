import type { ExerciseAnimation } from '../types';
import { gluteBridge } from './gluteBridge';

export const singleLegGluteBridge: ExerciseAnimation = {
  ...gluteBridge,
  id: 'single-leg-glute-bridge',
  farLeg: { start: { thigh: 207, shin: 207 }, end: { thigh: 207, shin: 207 } },
  alt: 'Single-leg glute bridge: lift one leg straight out, then drive through the planted foot to raise your hips and keep them level.',
};
