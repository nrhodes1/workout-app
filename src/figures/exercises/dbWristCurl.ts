import type { SideAnimation } from '../types';

// Kneeling, sitting back on the heels and leaning forward, forearms resting along the thighs with the hands just
// past the knees. Only the wrist moves: palms up, the dumbbell curls from hanging to pointing up.
export const dbWristCurl: SideAnimation = {
  id: 'db-wrist-curl',
  pin: { joint: 'ankle', at: [120, 244] },
  foot: 180,
  wrist: [60, -60],
  start: { thigh: 7, shin: 180, torso: -30, neck: -45, upperArm: 139.2, forearm: 7 },
  end: { thigh: 7, shin: 180, torso: -30, neck: -45, upperArm: 139.2, forearm: 7 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['forearms'],
  timing: [400, 800, 500, 1100],
  view: { s: 1, tx: 36.3, ty: -76.9, ground: true, shadow: true },
  alt: 'Dumbbell wrist curl: with your forearms resting on your thighs and palms up, curl the dumbbells using only your wrists, then lower.',
};
