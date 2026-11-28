import type { FrontAnimation } from '../types';

export const dbCrossBodyCurl: FrontAnimation = {
  id: 'db-cross-body-curl',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 92, forearm: 92 }, armR: { upperArm: 88, forearm: 88 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  end: { torso: -90, neck: -90, armL: { upperArm: 92, forearm: 92 }, armR: { upperArm: 88, forearm: 220 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  held: { kind: 'dumbbell', view: 'side' },
  heldHands: 'R',
  activeSide: 'R',
  primary: ['biceps'],
  secondary: ['forearms'],
  alt: 'Cross-body hammer curl: keep your elbow at your side and curl the dumbbell across your body toward the opposite shoulder, then lower slowly.',
};
