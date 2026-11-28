import type { SideAnimation } from '../types';

// Face down with the toes tucked, arms reaching overhead in a Y: the arms lift off the floor and lower.
// From the side the lift reads; the Y opening does not.
export const dbProneY: SideAnimation = {
  id: 'db-prone-y',
  pin: { joint: 'hip', at: [210, 240] },
  face: 150,
  foot: 90,
  start: { thigh: -4, shin: -5, torso: 180, neck: 186, upperArm: 190, forearm: 190 },
  end: { thigh: -4, shin: -5, torso: 180, neck: 188, upperArm: 212, forearm: 212 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['rearDelts', 'upperBack'],
  secondary: ['lowerBack'],
  timing: [500, 1000, 700, 1400],
  view: { s: 1, tx: -4.4, ty: -82.9, ground: true, shadow: true },
  alt: 'Prone Y raise: lying face down with your arms overhead in a Y and thumbs up, lift your arms off the floor by squeezing your shoulder blades, then lower.',
};
