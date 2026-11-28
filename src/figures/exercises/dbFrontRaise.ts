import type { ExerciseAnimation } from '../types';

export const dbFrontRaise: ExerciseAnimation = {
  id: 'db-front-raise',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 90, forearm: 90 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 4, forearm: -2 },
  held: { kind: 'dumbbell' },
  primary: ['frontDelts'],
  secondary: ['chest', 'sideDelts'],
  alt: 'Dumbbell front raise: with straight arms, raise the dumbbells in front of you to eye level, then lower slowly.',
};
