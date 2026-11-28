import type { ExerciseAnimation } from '../types';

// Starts in the dip, so the loop drives from the legs into the press.
export const dbPushPress: ExerciseAnimation = {
  id: 'db-push-press',
  pin: { joint: 'ankle' },
  start: { thigh: 65, shin: 108, torso: -86, neck: -88, upperArm: 65, forearm: -80 },
  end: { thigh: 88, shin: 92, torso: -94, neck: -92, upperArm: -80, forearm: -90 },
  held: { kind: 'dumbbell' },
  primary: ['frontDelts', 'sideDelts', 'triceps'],
  secondary: ['quads', 'glutes'],
  alt: 'Dumbbell push press: dip your knees a quarter of the way, drive up through your legs, and press the dumbbells overhead in one motion.',
};
