import type { SideAnimation } from '../types';
import { dbFloorPress } from './dbFloorPress';

// The floor press with a steady tempo and a squeeze at the top; pressing the dumbbells together doesn't show from the side.
export const dbSqueezePress: SideAnimation = {
  ...dbFloorPress,
  id: 'db-squeeze-press',
  primary: ['chest'],
  secondary: ['triceps', 'frontDelts'],
  timing: [500, 1400, 800, 1800],
  alt: 'Squeeze press: lying on your back, crush the dumbbells together and keep squeezing as you press them up and lower them.',
};
