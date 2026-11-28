import type { FrontAnimation } from '../types';

export const dbWoodchop: FrontAnimation = {
  id: 'db-woodchop',
  view: 'front',
  pin: { joint: 'ankleL' },
  start: { torso: -100, neck: -98, armL: { upperArm: -137.7, forearm: -48.3 }, armR: { upperArm: -114.9, forearm: -165 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 88.3, shin: 89.7 } },
  via: [
    { torso: -97.5, neck: -94.75, armL: { upperArm: -143, forearm: -26.8 }, armR: { upperArm: -105.1, forearm: -187.1 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 88.4, shin: 89.8 }, torsoLen: 1 },
    { torso: -95, neck: -91.5, armL: { upperArm: -138.5, forearm: -0.8 }, armR: { upperArm: -102.1, forearm: -206.9 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 88.4, shin: 89.8 }, torsoLen: 0.9 },
    { torso: -92.5, neck: -88.25, armL: { upperArm: -113.1, forearm: 39.8 }, armR: { upperArm: -105.4, forearm: -228.2 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 88.4, shin: 89.8 }, torsoLen: 0.9 },
    { torso: -90, neck: -85, armL: { upperArm: -66.5, forearm: 86.9 }, armR: { upperArm: -117.8, forearm: -254.2 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 88.4, shin: 89.8 }, torsoLen: 0.9 },
    { torso: -87.5, neck: -81.75, armL: { upperArm: 87.2, forearm: -51.7 }, armR: { upperArm: -266.1, forearm: -122.9 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 82.7, shin: 95.9 }, torsoLen: 0.9 },
    { torso: -85, neck: -78.5, armL: { upperArm: 92.6, forearm: -25.5 }, armR: { upperArm: -294.1, forearm: -153.5 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 79.9, shin: 98.8 }, torsoLen: 0.9 },
    { torso: -82.5, neck: -75.25, armL: { upperArm: 88.2, forearm: -4.6 }, armR: { upperArm: -312, forearm: -182.2 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 77.8, shin: 100.9 }, torsoLen: 0.8 },
  ],
  end: { torso: -80, neck: -72, armL: { upperArm: 76.4, forearm: 17.4 }, armR: { upperArm: -319.2, forearm: -205.5 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 76, shin: 102.7 }, torsoLen: 0.8 },
  held: { kind: 'dumbbell' },
  primary: ['abs'],
  secondary: ['frontDelts', 'quads'],
  alt: 'Dumbbell woodchop: start with the dumbbell high over one shoulder, then chop diagonally down across your body, pivoting your back foot.',
};
