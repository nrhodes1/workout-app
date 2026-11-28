import type { SideAnimation } from '../types';
import { dbOverheadPress } from './dbOverheadPress';

// The overhead press with a quarter-squat dip first: down into the knees with the dumbbells racked, then drive
// through the legs and press.
export const dbPushPress: SideAnimation = {
  ...dbOverheadPress,
  id: 'db-push-press',
  via: { thigh: 66, shin: 104, torso: -91, neck: -86, upperArm: 76, forearm: -86 },
  primary: ['frontDelts', 'triceps'],
  secondary: ['quads', 'chest'],
  timing: [400, 1100, 500, 1500],
  view: { s: 0.857, tx: 104.6, ty: 47.4, ground: true },
  alt: 'Dumbbell push press: dip into a quarter squat with the dumbbells at your shoulders, drive up through your legs, and finish by pressing overhead.',
};
