import type { ExerciseAnimation } from '../types';

export const mountainClimber: ExerciseAnimation = {
  id: 'mountain-climber',
  pin: { joint: 'hand', at: [190, 244] },
  start: { thigh: 156.2, shin: 156.2, torso: -5, neck: 3, upperArm: 92, forearm: 90, foot: 60 },
  via: { thigh: 112, shin: 196, torso: -5, neck: 3, upperArm: 92, forearm: 90, foot: 20 },
  end: { thigh: 40, shin: 175, torso: -5, neck: 3, upperArm: 92, forearm: 90, foot: 0 },
  farLeg: { start: { thigh: 40, shin: 175, foot: 0 }, via: { thigh: 112, shin: 196, foot: 20 }, end: { thigh: 156.2, shin: 156.2, foot: 60 } },
  freeFoot: true,
  primary: ['abs'],
  secondary: ['quads', 'frontDelts'],
  alt: 'Mountain climber: hold a high plank and drive your knees toward your chest one after the other, keeping your back flat.',
};
