import type { ExerciseAnimation } from '../types';

// Body is a rigid line pivoting on the toes; the incline at each pose is solved so toes and hands
// both touch the ground line (see the floor-exercise check).
export const pushUp: ExerciseAnimation = {
  id: 'pushup',
  pin: { joint: 'hand', at: [190, 244] },
  start: { thigh: 172.8, shin: 172.8, torso: -7.2, neck: 0.8, upperArm: 172, forearm: 90, foot: 60 },
  via: { thigh: 166.1, shin: 166.1, torso: -13.9, neck: -5.9, upperArm: 132, forearm: 90, foot: 60 },
  end: { thigh: 163.3, shin: 163.3, torso: -16.7, neck: -8.7, upperArm: 92, forearm: 90, foot: 60 },
  primary: ['chest', 'triceps'],
  secondary: ['frontDelts', 'abs'],
  alt: 'Push-up: body in one straight line, lower your chest toward the floor with elbows tucked, then press back up.',
};
