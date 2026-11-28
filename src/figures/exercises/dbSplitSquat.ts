import type { SideAnimation } from '../types';
import { dbReverseLunge } from './dbReverseLunge';

// The reverse lunge's bottom position, but the feet stay put: from a tall staggered stance, drop straight down.
// The back leg's start angles are solved so its foot sits exactly where the lunge puts it.
export const dbSplitSquat: SideAnimation = {
  ...dbReverseLunge,
  id: 'db-split-squat',
  far: { start: { thigh: 99.2, shin: 150.5 }, end: { thigh: 100, shin: 190 }, foot: [60, 60] },
  start: { thigh: 55, shin: 64, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  via: undefined,
  timing: [600, 1500, 400, 1100],
  view: { s: 1, tx: 169.8, ty: -4.4, ground: true },
  alt: 'Dumbbell split squat: in a staggered stance, drop straight down until your back knee nears the floor, keeping your front shin near vertical, then drive up.',
};
