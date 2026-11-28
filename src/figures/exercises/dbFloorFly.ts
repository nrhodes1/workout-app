import type { FrontAnimation } from '../types';

export const dbFloorFly: FrontAnimation = {
  id: 'db-floor-fly',
  view: 'front',
  pin: { joint: 'shoulder', at: [190, 243.5] },
  start: { torso: -90, neck: -90, armL: { upperArm: -92, forearm: -92 }, armR: { upperArm: -88, forearm: -88 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, neckLen: 9 },
  end: { torso: -90, neck: -90, armL: { upperArm: -172, forearm: -172 }, armR: { upperArm: -8, forearm: -8 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 }, neckLen: 9 },
  held: { kind: 'dumbbell' },
  partial: true,
  primary: ['chest'],
  secondary: ['frontDelts'],
  alt: 'Dumbbell floor fly: lie on your back with the dumbbells above your chest, open your arms in a wide arc until your triceps touch the floor, then hug them back up.',
};
