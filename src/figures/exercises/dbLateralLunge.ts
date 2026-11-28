import type { FrontAnimation } from '../types';

export const dbLateralLunge: FrontAnimation = {
  id: 'db-lateral-lunge',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 90.7, shin: 89.3 }, legR: { thigh: 89.3, shin: 90.7 } },
  via: [
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 105.3, shin: 82.4 }, legR: { thigh: 62.2, shin: 113.7 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 113.1, shin: 83 }, legR: { thigh: 49.6, shin: 120.1 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 119.3, shin: 85.5 }, legR: { thigh: 40.3, shin: 121.9 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 124.3, shin: 89.4 }, legR: { thigh: 34.1, shin: 120.3 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 128.3, shin: 94.5 }, legR: { thigh: 31, shin: 116.2 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 130.9, shin: 100.8 }, legR: { thigh: 31.2, shin: 110.2 } },
    { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 131.8, shin: 108.9 }, legR: { thigh: 34.5, shin: 102.5 } },
  ],
  end: { torso: -90, neck: -90, armL: { upperArm: 90, forearm: 90 }, armR: { upperArm: 90, forearm: 90 }, legL: { thigh: 125.6, shin: 124.1 }, legR: { thigh: 40.8, shin: 93 } },
  held: { kind: 'dumbbell' },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads'],
  secondary: ['calves'],
  alt: 'Lateral lunge: step wide to the side, sit back into that hip with the other leg straight, then push off to come back to standing.',
};
