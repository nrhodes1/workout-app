import type { FrontAnimation } from '../types';

export const dbCossackSquat: FrontAnimation = {
  id: 'db-cossack-squat',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 130.2, shin: 101.5 }, legR: { thigh: 49.8, shin: 78.5 } },
  via: [
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 134.1, shin: 103.3 }, legR: { thigh: 43.9, shin: 87.9 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 137.4, shin: 105.7 }, legR: { thigh: 40.2, shin: 95.4 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 140.2, shin: 108.7 }, legR: { thigh: 37.6, shin: 102 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 142.5, shin: 112.2 }, legR: { thigh: 35.8, shin: 108.1 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 144.2, shin: 116.3 }, legR: { thigh: 34.7, shin: 114 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 145.2, shin: 121.1 }, legR: { thigh: 34.1, shin: 119.8 } },
    { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 144.9, shin: 127.1 }, legR: { thigh: 34.1, shin: 125.6 } },
  ],
  end: { torso: -90, neck: -90, armL: { upperArm: 70, forearm: 75 }, armR: { upperArm: 110, forearm: 105 }, legL: { thigh: 139.7, shin: 138.2 }, legR: { thigh: 34.6, shin: 131.3 } },
  held: { kind: 'dumbbell' },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads'],
  secondary: ['calves'],
  alt: 'Cossack squat: with a wide stance, shift onto one leg and squat deep while the other leg stays straight, then drive back up.',
};
