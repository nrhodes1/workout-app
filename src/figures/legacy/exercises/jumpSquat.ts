import type { ExerciseAnimation } from '../types';

export const jumpSquat: ExerciseAnimation = {
  id: 'jump-squat',
  pin: { joint: 'toe' },
  start: { thigh: 12, shin: 105, torso: -50, neck: -65, upperArm: 140, forearm: 140, foot: 0 },
  via: { thigh: 60, shin: 98, torso: -75, neck: -80, upperArm: 20, forearm: 20, foot: 25 },
  end: { thigh: 90, shin: 95, torso: -95, neck: -92, upperArm: -80, forearm: -80, foot: 55 },
  primary: ['quads', 'glutes', 'calves'],
  secondary: ['hamstrings'],
  alt: 'Jump squat: squat down, then explode upward and reach overhead, landing softly through your whole foot.',
};
