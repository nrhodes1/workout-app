import type { SideAnimation } from '../types';

// A high plank with both hands on dumbbells: the far arm stays planted while the near arm rows, hips level.
// The body is a touch higher than the push-up so the straight arms reach the dumbbell handles.
export const dbRenegadeRow: SideAnimation = {
  id: 'db-renegade-row',
  pin: { joint: 'ankle', at: [60, 230.2] },
  foot: 62,
  farArm: { start: { upperArm: 97.4, forearm: 77.7 }, end: { upperArm: 97.4, forearm: 77.7 } },
  farHeld: true,
  start: { thigh: 161.5, shin: 161.5, torso: -18.5, neck: -16, upperArm: 97.4, forearm: 77.7 },
  end: { thigh: 161.5, shin: 161.5, torso: -18.5, neck: -16, upperArm: 198, forearm: 96 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['lats', 'abs'],
  secondary: ['biceps', 'frontDelts'],
  timing: [500, 1000, 400, 1300],
  view: { s: 1, tx: 24.5, ty: -65, ground: true, shadow: true },
  alt: 'Renegade row: in a high plank with your hands on the dumbbells and feet wide, row one dumbbell to your ribs while keeping your hips level, then set it down.',
};
