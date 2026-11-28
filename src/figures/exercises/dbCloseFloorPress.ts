import type { SideAnimation } from '../types';
import { dbFloorPress } from './dbFloorPress';

// The floor press with the elbows tucked to the sides, pressing up over the lower chest.
export const dbCloseFloorPress: SideAnimation = {
  ...dbFloorPress,
  id: 'db-close-floor-press',
  end: { ...dbFloorPress.end, upperArm: -82, forearm: -96 },
  primary: ['chest', 'triceps'],
  secondary: ['frontDelts'],
  alt: 'Close-grip floor press: lying on your back with your palms facing in and the dumbbells touching, keep your elbows close to your sides and press straight up.',
};
