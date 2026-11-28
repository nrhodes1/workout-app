import type { SideAnimation } from '../types';
import { dbBenchPress } from './dbBenchPress';

// The bench press setup with the upper arm held still: only the elbow bends, lowering the dumbbell beside the head.
export const dbBenchSkullcrusher: SideAnimation = {
  ...dbBenchPress,
  id: 'db-bench-skullcrusher',
  start: { ...dbBenchPress.start, upperArm: -98, forearm: -202 },
  end: { ...dbBenchPress.start, upperArm: -98, forearm: -98 },
  primary: ['triceps'],
  secondary: ['forearms'],
  timing: [500, 1100, 500, 1600],
  view: { s: 1, tx: 19.3, ty: -35, ground: true },
  alt: 'Bench skull crusher: lying on the bench with your upper arms vertical, bend only your elbows to lower the dumbbells beside your head, then straighten your arms.',
};
