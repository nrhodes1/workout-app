import type { SideAnimation } from '../types';
import { gluteBridge } from './gluteBridge';

// The glute bridge with one dumbbell held across the hips; the arms turn with the torso to keep it there.
export const dbHipThrust: SideAnimation = {
  ...gluteBridge,
  id: 'db-hip-thrust',
  start: { ...gluteBridge.start, upperArm: -17.9, forearm: -5.6 },
  end: { ...gluteBridge.end, upperArm: -34.7, forearm: -22.4 },
  via: { ...gluteBridge.via!, upperArm: -25.7, forearm: -13.4 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['glutes'],
  secondary: ['hamstrings'],
  view: { s: 1, tx: 33.4, ty: -78.2, ground: true, shadow: true },
  alt: 'Floor hip thrust: lying on your back with a dumbbell on your hips, drive your hips up until your body is a straight line from knees to shoulders, squeeze, then lower.',
};
