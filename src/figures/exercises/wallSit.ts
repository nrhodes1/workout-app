import type { SideAnimation } from '../types';

// Back flat against the wall, thighs level, knees over the ankles. The hold sinks a little and rises again.
export const wallSit: SideAnimation = {
  id: 'wall-sit',
  pin: { joint: 'ankle', at: [230, 244] },
  wall: 154.5,
  start: { thigh: -5, shin: 92, torso: -90, neck: -88, upperArm: 88, forearm: 86 },
  end: { thigh: 0, shin: 90, torso: -90, neck: -88, upperArm: 88, forearm: 86 },
  primary: ['quads'],
  secondary: ['glutes'],
  timing: [1500, 1500, 1500, 1500],
  view: { s: 1, tx: -10.5, ty: -9, ground: true },
  alt: 'Wall sit: with your back flat against the wall, slide down until your thighs are level and your knees are over your ankles; hold.',
};
