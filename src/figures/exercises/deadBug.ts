import type { SideAnimation } from '../types';

// Lying on the back in a tabletop: arms straight up, knees over the hips. The near arm lowers overhead while
// the far leg straightens out, then both return.
export const deadBug: SideAnimation = {
  id: 'dead-bug',
  pin: { joint: 'hip', at: [150, 239.3] },
  face: -90,
  foot: -90,
  far: { start: { thigh: -90, shin: 0 }, end: { thigh: -9, shin: -9 }, foot: [-90, -99] },
  farArm: { start: { upperArm: -90, forearm: -90 }, end: { upperArm: -90, forearm: -90 } },
  start: { thigh: -90, shin: 0, torso: 180, neck: 180, upperArm: -90, forearm: -90 },
  end: { thigh: -90, shin: 0, torso: 180, neck: 180, upperArm: -172, forearm: -172 },
  primary: ['abs'],
  secondary: ['quads'],
  timing: [500, 1600, 500, 1400],
  view: { s: 1, tx: 49.8, ty: -66.7, ground: true, shadow: true },
  alt: 'Dead bug: lying on your back with your arms up and knees over your hips, slowly lower one arm overhead and the opposite leg toward the floor, keeping your lower back down, then return.',
};
