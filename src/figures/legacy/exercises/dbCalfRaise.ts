import type { ExerciseAnimation } from '../types';

// Pinned on the toe so the ball of the foot stays on the ground while the heel rises.
export const dbCalfRaise: ExerciseAnimation = {
  id: 'db-calf-raise',
  pin: { joint: 'toe' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 90, forearm: 90, foot: 0 },
  end: { thigh: 94, shin: 106, torso: -92, neck: -90, upperArm: 90, forearm: 90, foot: 50 },
  held: { kind: 'dumbbell' },
  primary: ['calves'],
  secondary: ['forearms'],
  alt: 'Standing calf raise: rise onto the balls of your feet, pause at the top, then lower your heels below the starting point.',
};
