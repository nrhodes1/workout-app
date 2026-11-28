import type { ExerciseAnimation } from '../types';

// Plank on the dumbbells, pinned at the toe. The far arm stays planted while the near arm rows. The body angle is solved so the weight rests on the floor at the start.
export const dbRenegadeRow: ExerciseAnimation = {
  id: 'db-renegade-row',
  pin: { joint: 'toe' },
  start: { thigh: 162.7, shin: 162.7, torso: -17.3, neck: -9.3, upperArm: 92, forearm: 90, foot: 60 },
  end: { thigh: 162.7, shin: 162.7, torso: -17.3, neck: -9.3, upperArm: 178, forearm: 100, foot: 60 },
  armInFront: true,
  // Planted arm on the other dumbbell, offset a little so it reads behind the working arm.
  farArm: { upperArm: 92, forearm: 90, dx: 12 },
  held: { kind: 'dumbbell', view: 'side' },
  primary: ['lats', 'upperBack'],
  secondary: ['abs', 'biceps', 'rearDelts'],
  alt: 'Renegade row: hold a plank with your hands on the dumbbells, row one dumbbell to your ribs without twisting your hips, then lower it.',
};
