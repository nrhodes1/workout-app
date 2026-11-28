import type { SideAnimation } from '../types';
import { pushUp } from './pushUp';

// The push-up with the hands together under the chest, so they sit further back and the elbows brush the ribs.
export const diamondPushup: SideAnimation = {
  ...pushUp,
  id: 'diamond-pushup',
  ik: { hand: [242.4, 246.4], side: 1 },
  // A slightly lower top than the push-up: with the hands further back, the shoulder would be out of reach.
  start: { thigh: 166.5, shin: 166.5, torso: -13.5, neck: -12, upperArm: 90, forearm: 90 },
  primary: ['triceps', 'chest'],
  secondary: ['frontDelts', 'abs'],
  alt: 'Diamond push-up: thumbs and index fingers touching under your chest; lower with your elbows brushing your ribs, then press back up.',
};
