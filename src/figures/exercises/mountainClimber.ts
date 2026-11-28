import type { SideAnimation } from '../types';
import { pushUp } from './pushUp';

// The top of the push-up while the far knee drives toward the chest and back.
export const mountainClimber: SideAnimation = {
  ...pushUp,
  id: 'mountain-climber',
  end: pushUp.start,
  // The hips rise mid-stride so the knee can pass under the body without touching the floor.
  via: { thigh: 152, shin: 152, torso: 4, neck: 2, upperArm: 90, forearm: 90 },
  far: { start: { thigh: 164.1, shin: 164.1 }, via: { thigh: 90, shin: 205 }, end: { thigh: 22, shin: 170 }, foot: [62, 70] },
  primary: ['abs'],
  secondary: ['quads', 'frontDelts', 'chest'],
  timing: [150, 400, 150, 400],
  thumbPose: 1,
  view: { s: 1, tx: 25, ty: -69.7, ground: true, shadow: true },
  alt: 'Mountain climber: from the top of a push-up, drive one knee toward your chest, then switch legs quickly, keeping your hips level.',
};
