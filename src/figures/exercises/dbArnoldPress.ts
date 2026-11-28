import type { ExerciseAnimation } from '../types';

// Palms face you at the bottom and rotate away as you press; in side view that is the elbows rising and opening.
export const dbArnoldPress: ExerciseAnimation = {
  id: 'db-arnold-press',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 45, forearm: -105 },
  end: { thigh: 88, shin: 92, torso: -94, neck: -92, upperArm: -80, forearm: -90 },
  held: { kind: 'dumbbell' },
  primary: ['frontDelts', 'sideDelts', 'triceps'],
  secondary: ['upperBack', 'abs'],
  alt: 'Arnold press: start with the dumbbells in front of your chin, palms facing you, then rotate your palms away as you press overhead.',
};
