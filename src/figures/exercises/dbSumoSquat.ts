import type { ExerciseAnimation } from '../types';

export const dbSumoSquat: ExerciseAnimation = {
  id: 'db-sumo-squat',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 75, forearm: 75 },
  end: { thigh: 15, shin: 100, torso: -65, neck: -75, upperArm: 85, forearm: 85 },
  held: { kind: 'dumbbell' },
  timing: { holdStart: 500, toEnd: 1900, holdEnd: 600, toStart: 1500 },
  primary: ['quads', 'glutes'],
  secondary: ['hamstrings', 'forearms'],
  alt: 'Sumo squat: hold one dumbbell hanging between your legs, sit down with your chest up, then stand tall.',
};
