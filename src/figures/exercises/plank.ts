import type { SideAnimation } from '../types';

// The push-up's toe pin with the forearms on the floor: elbows under the shoulders, body in one line. The body
// angle is solved so the forearm lies on the floor. A very small rise and fall keeps the hold alive.
export const plank: SideAnimation = {
  id: 'plank',
  pin: { joint: 'ankle', at: [60, 230.2] },
  foot: 62,
  start: { thigh: 173.6, shin: 173.6, torso: -6.4, neck: -4, upperArm: 90, forearm: 0 },
  end: { thigh: 173.2, shin: 173.2, torso: -6.8, neck: -4, upperArm: 92, forearm: 0 },
  primary: ['abs'],
  secondary: ['frontDelts', 'glutes'],
  timing: [1500, 1500, 1500, 1500],
  view: { s: 1, tx: 15.9, ty: -87.4, ground: true, shadow: true },
  alt: 'Plank: forearms on the floor with your elbows under your shoulders, body in one straight line from head to heels; brace and hold.',
};
