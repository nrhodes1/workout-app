import type { SideAnimation } from '../types';
import { dbBenchPress } from './dbBenchPress';

// The floor pullover on a bench: with the head at the end of the pad, the dumbbell can arc below the bench.
export const dbBenchPullover: SideAnimation = {
  ...dbBenchPress,
  id: 'db-bench-pullover',
  bench: { x0: 112, x1: 215, top: 186.5 },
  start: { ...dbBenchPress.start, upperArm: 158, forearm: 168 },
  end: { ...dbBenchPress.start, upperArm: 270, forearm: 265 },
  primary: ['lats', 'chest'],
  secondary: ['triceps'],
  timing: [600, 1500, 500, 1700],
  view: { s: 1, tx: 35.6, ty: -34.8, ground: true },
  alt: 'Bench dumbbell pullover: lying on the bench, hold one dumbbell over your chest and arc it back behind your head until you feel a stretch, then pull it back over.',
};
