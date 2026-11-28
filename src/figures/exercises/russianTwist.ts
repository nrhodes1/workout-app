import type { SideAnimation } from '../types';

// Seated in a V, leaning back with the feet up. From the side the twist shows as the dumbbell travelling from
// in front of the chest down to the floor beside the near hip.
export const russianTwist: SideAnimation = {
  id: 'russian-twist',
  pin: { joint: 'hip', at: [170, 236.5] },
  foot: -20,
  start: { thigh: -38, shin: 12, torso: -118, neck: -104, upperArm: 44, forearm: -40 },
  end: { thigh: -38, shin: 12, torso: -112, neck: -100, upperArm: 84, forearm: 58 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['obliques'],
  secondary: ['abs'],
  timing: [300, 700, 300, 700],
  view: { s: 1, tx: -20.6, ty: -58.4, ground: true, shadow: true },
  alt: 'Russian twist: sitting with a long spine, lean back and lift your feet if you can, then rotate the dumbbell from side to side.',
};
