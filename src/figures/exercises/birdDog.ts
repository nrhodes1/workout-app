import type { SideAnimation } from '../types';

// On hands and knees: the near arm reaches forward while the far leg extends back, both level with the torso.
export const birdDog: SideAnimation = {
  id: 'bird-dog',
  pin: { joint: 'hip', at: [130, 178] },
  foot: 180,
  far: { start: { thigh: 90, shin: 180 }, end: { thigh: 178, shin: 178 }, foot: [180, 88] },
  farArm: { start: { upperArm: 90, forearm: 90 }, end: { upperArm: 90, forearm: 90 } },
  start: { thigh: 90, shin: 180, torso: -4, neck: -2, upperArm: 90, forearm: 90 },
  end: { thigh: 90, shin: 180, torso: -4, neck: -6, upperArm: -6, forearm: -6 },
  primary: ['lowerBack', 'abs'],
  secondary: ['glutes', 'frontDelts'],
  timing: [500, 1400, 900, 1300],
  view: { s: 1, tx: 54.1, ty: -70.1, ground: true, shadow: true },
  alt: 'Bird dog: on your hands and knees, reach one arm forward and the opposite leg back until both are level with your body, pause without rotating your hips, then return.',
};
