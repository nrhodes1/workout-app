import type { SideAnimation } from '../types';

// Hands on the bench behind, legs straight out with the heels on the floor. The arms are solved to the bench
// edge, so lowering the hips bends the elbows straight back.
export const benchDip: SideAnimation = {
  id: 'bench-dip',
  pin: { joint: 'ankle', at: [280, 235.9] },
  bench: { x0: 58, x1: 148, top: 184 },
  ik: { hand: [142, 180], side: 1 },
  foot: [-68, -77],
  start: { thigh: 22, shin: 22, torso: -95, neck: -92, upperArm: 90, forearm: 90 },
  end: { thigh: 13, shin: 13, torso: -95, neck: -92, upperArm: 90, forearm: 90 },
  primary: ['triceps'],
  secondary: ['chest', 'frontDelts'],
  timing: [400, 1300, 300, 1100],
  view: { s: 1, tx: 15.9, ty: -31.4, ground: true },
  thumbPose: 0,
  alt: 'Bench dip: hands on the bench behind you and legs out in front, lower until your elbows reach 90 degrees, then press back up.',
};
