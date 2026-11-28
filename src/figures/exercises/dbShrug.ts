import type { FrontAnimation } from '../types';

export const dbShrug: FrontAnimation = {
  id: 'db-shrug',
  view: 'rear',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 92, forearm: 92 }, armR: { upperArm: 88, forearm: 88 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, lift: 0 },
  end: { torso: -90, neck: -90, armL: { upperArm: 92, forearm: 92 }, armR: { upperArm: 88, forearm: 88 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, lift: 14 },
  held: { kind: 'dumbbell' },
  primary: ['upperBack'],
  secondary: ['forearms'],
  alt: 'Dumbbell shrug: hold the dumbbells at your sides and lift your shoulders straight up toward your ears, pause, then lower slowly.',
};
