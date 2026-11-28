import type { ExerciseAnimation } from '../types';

export const dbHammerCurl: ExerciseAnimation = {
  id: 'db-hammer-curl',
  pin: { joint: 'ankle' },
  start: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 86, forearm: 90 },
  end: { thigh: 88, shin: 92, torso: -92, neck: -90, upperArm: 86, forearm: -75 },
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['biceps', 'forearms'],
  alt: 'Hammer curl: palms face each other the whole time; curl the dumbbells up with your elbows at your sides, then lower slowly.',
};
