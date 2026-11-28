import type { FrontAnimation } from '../types';

export const dbProneY: FrontAnimation = {
  id: 'db-prone-y',
  view: 'rear',
  pin: { joint: 'shoulder', at: [190, 243.5] },
  start: { torso: -90, neck: -90, armL: { upperArm: 190, forearm: 190 }, armR: { upperArm: -10, forearm: -10 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, neckLen: 9 },
  end: { torso: -90, neck: -90, armL: { upperArm: 232, forearm: 232 }, armR: { upperArm: -52, forearm: -52 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, neckLen: 9 },
  held: { kind: 'dumbbell' },
  partial: true,
  primary: ['rearDelts', 'upperBack'],
  alt: 'Prone Y raise: lie face down with your arms reaching out in a Y, then lift them off the floor with your thumbs up and squeeze your shoulder blades.',
};
