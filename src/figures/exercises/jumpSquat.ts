import type { SideAnimation } from '../types';

// From the bottom of a squat, jump: the legs and hips extend, the arms swing up and the toes point as the
// ankle anchor rises off the floor. Then land softly back into the squat.
export const jumpSquat: SideAnimation = {
  id: 'jump-squat',
  pin: { joint: 'ankle', at: [88, 244], to: [88, 216] },
  foot: [0, 48],
  start: { thigh: 10, shin: 105, torso: -48, neck: -70, upperArm: 120, forearm: 116 },
  end: { thigh: 92, shin: 94, torso: -93, neck: -88, upperArm: -32, forearm: -38 },
  primary: ['quads', 'glutes'],
  secondary: ['calves', 'hamstrings'],
  timing: [400, 450, 120, 900],
  view: { s: 0.902, tx: 103.2, ty: 36.4, ground: true },
  thumbPose: 0,
  alt: 'Jump squat: from a squat, swing your arms and explode straight up, then land softly through your whole foot and sink back into the squat.',
};
