import type { ExerciseAnimation } from '../types';

export const legRaise: ExerciseAnimation = {
  id: 'leg-raise',
  pin: { joint: 'hip', at: [190,243.5] },
  start: { thigh: 190, shin: 190, torso: 0, neck: -20, upperArm: 180, forearm: 180, foot: -80 },
  end: { thigh: 270, shin: 270, torso: 0, neck: -20, upperArm: 180, forearm: 180, foot: 0 },
  supine: true,
  primary: ['abs'],
  alt: 'Lying leg raise: press your low back down, raise your straight legs to vertical, then lower them without touching the floor.',
};
