import type { SideAnimation } from '../types';
import { dbReverseLunge } from './dbReverseLunge';

// A forward stride: the back foot stays planted and the front foot steps out into the lunge, so the
// whole body travels forward. The near ankle's anchor moves with the step.
export const dbWalkingLunge: SideAnimation = {
  ...dbReverseLunge,
  id: 'db-walking-lunge',
  pin: { joint: 'ankle', at: [-56.2, 244], to: [88, 244] },
  far: { start: { thigh: 88, shin: 92 }, via: { thigh: 74.8, shin: 140.8 }, end: { thigh: 100, shin: 190 }, foot: [0, 60] },
  start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
  via: { thigh: 50, shin: 96, torso: -90, neck: -87, upperArm: 90, forearm: 90 },
  timing: [500, 1300, 500, 1300],
  view: { s: 1, tx: 174.6, ty: 4.5, ground: true },
  alt: 'Walking lunge: take a long stride forward and lower your back knee toward the floor with your torso tall, then step through into the next stride.',
};
