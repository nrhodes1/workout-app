import type { SideAnimation } from '../types';

// The reference's side-view calf raise, standing on the near leg with the far foot tucked up behind.
export const singleLegCalfRaise: SideAnimation = {
  id: 'single-leg-calf-raise',
  pin: { joint: 'ankle', at: [88, 244], to: [88, 231.6] },
  foot: [0, 50],
  far: { start: { thigh: 98, shin: 150 }, end: { thigh: 98, shin: 150 }, foot: [40, 40] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  end: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  held: { type: 'plate', r: 13, off: [5, 3] },
  primary: ['calves'],
  timing: [500, 900, 900, 1500],
  view: { s: 1, tx: 133, ty: 10.7, ground: true },
  alt: 'Single-leg calf raise: standing on one foot, rise as high as you can onto the ball of the foot, pause, then lower your heel slowly.',
};
