import type { SideAnimation } from '../types';

// The crunch rig, curled up with the hands behind the head: the legs pedal, one knee in while the other extends.
export const bicycleCrunch: SideAnimation = {
  id: 'bicycle-crunch',
  pin: { joint: 'hip', at: [150, 239.3] },
  face: -60,
  foot: [-100, -110],
  far: { start: { thigh: -20, shin: -20 }, end: { thigh: -115, shin: -10 }, foot: [-110, -100] },
  start: { thigh: -115, shin: -10, torso: 205, neck: 215, upperArm: -104, forearm: 117.5 },
  end: { thigh: -20, shin: -20, torso: 205, neck: 215, upperArm: -104, forearm: 117.5 },
  primary: ['abs', 'obliques'],
  timing: [300, 900, 300, 900],
  view: { s: 1, tx: 23.2, ty: -59.8, ground: true, shadow: true },
  alt: 'Bicycle crunch: lying with your hands behind your head and shoulders curled up, bring one knee in as the other leg extends, rotating your ribcage toward the bent knee; switch sides slowly.',
};
