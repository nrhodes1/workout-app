import type { ExerciseAnimation } from '../types';

export const dbSumoDeadlift: ExerciseAnimation = {
  id: 'db-sumo-deadlift',
  pin: { joint: 'ankle' },
  start: { thigh: 40, shin: 105, torso: -40, neck: -55, upperArm: 98, forearm: 98 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 92, forearm: 92 },
  held: { kind: 'dumbbell' },
  primary: ['glutes', 'hamstrings'],
  secondary: ['quads', 'lowerBack'],
  alt: 'Sumo deadlift: with a wide stance and the dumbbell between your feet, push the floor away and stand tall.',
};
