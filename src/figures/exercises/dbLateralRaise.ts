import type { FrontAnimation } from '../types';

export const dbLateralRaise: FrontAnimation = {
  id: 'db-lateral-raise',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 95, forearm: 95 }, armR: { upperArm: 85, forearm: 85 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  end: { torso: -90, neck: -90, armL: { upperArm: 172, forearm: 177 }, armR: { upperArm: 8, forearm: 3 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  held: { kind: 'dumbbell' },
  primary: ['sideDelts'],
  secondary: ['frontDelts'],
  alt: 'Dumbbell lateral raise: with soft elbows, lift the dumbbells out to your sides to shoulder height, then lower slowly.',
};
