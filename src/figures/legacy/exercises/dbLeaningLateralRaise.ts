import type { FrontAnimation } from '../types';

export const dbLeaningLateralRaise: FrontAnimation = {
  id: 'db-leaning-lateral-raise',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -80, neck: -82, armL: { upperArm: 95, forearm: 95 }, armR: { upperArm: -10, forearm: -10 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 76, shin: 102.7 } },
  end: { torso: -80, neck: -82, armL: { upperArm: 190, forearm: 195 }, armR: { upperArm: -10, forearm: -10 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 76, shin: 102.7 } },
  held: { kind: 'dumbbell' },
  heldHands: 'L',
  props: [{ kind: 'post', at: [305.3, 20.2] }],
  activeSide: 'L',
  primary: ['sideDelts'],
  secondary: ['frontDelts'],
  alt: 'Leaning lateral raise: hold a doorframe with one hand and lean away, then raise the free arm out to the side and lower it slowly.',
};
