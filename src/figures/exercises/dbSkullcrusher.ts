import type { SideAnimation } from '../types';
import { dbFloorPress } from './dbFloorPress';

// The floor press rig with the upper arm held still: only the elbow bends, lowering the dumbbell beside the head.
export const dbSkullcrusher: SideAnimation = {
  ...dbFloorPress,
  id: 'db-skullcrusher',
  start: { ...dbFloorPress.start, upperArm: -98, forearm: -202 },
  end: { ...dbFloorPress.start, upperArm: -98, forearm: -98 },
  primary: ['triceps'],
  secondary: ['forearms'],
  timing: [500, 1100, 500, 1600],
  view: { s: 1, tx: 61.6, ty: -71.6, ground: true, shadow: true },
  alt: 'Floor skull crusher: lie on your back with your upper arms vertical, bend only your elbows to lower the dumbbells beside your head, then straighten your arms.',
};
