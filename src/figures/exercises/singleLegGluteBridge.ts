import type { SideAnimation } from '../types';
import { gluteBridge } from './gluteBridge';

// The glute bridge on one leg: the far leg stays straight, in line with the near thigh.
export const singleLegGluteBridge: SideAnimation = {
  ...gluteBridge,
  id: 'single-leg-glute-bridge',
  far: {
    start: { thigh: -55, shin: -55 },
    via: { thigh: -43.8, shin: -43.8 },
    end: { thigh: -32.6, shin: -32.6 },
    foot: [-145, -122],
  },
  primary: ['glutes', 'hamstrings'],
  view: { s: 1, tx: 15.5, ty: -49.7, ground: true, shadow: true },
  alt: 'Single-leg glute bridge: lying on your back with one leg straight, drive through the planted heel to lift your hips level, then lower.',
};
