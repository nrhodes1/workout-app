import type { FrontAnimation } from '../types';

export const dbReverseFly: FrontAnimation = {
  id: 'db-reverse-fly',
  view: 'rear',
  pin: { joint: 'ankleL' },
  start: { torso: -90, neck: -90, armL: { upperArm: 95, forearm: 95 }, armR: { upperArm: 85, forearm: 85 }, legL: { thigh: 92, shin: 92 }, legR: { thigh: 88, shin: 88 }, torsoLen: 0.55 },
  end: { torso: -90, neck: -90, armL: { upperArm: 172, forearm: 180 }, armR: { upperArm: 8, forearm: 0 }, legL: { thigh: 92, shin: 92 }, legR: { thigh: 88, shin: 88 }, torsoLen: 0.55 },
  held: { kind: 'dumbbell' },
  primary: ['rearDelts'],
  secondary: ['upperBack'],
  alt: 'Bent-over reverse fly: hinge forward with a flat back, then open your arms out to the sides, squeezing your shoulder blades together.',
};
