import type { SideAnimation } from '../types';
import { dbBentRow } from './dbBentRow';

// The bent-over row in a staggered stance: the free (far) hand braces on the front thigh near the knee, back flat,
// while the near arm rows. The braced arm and the back leg are solved so the hand stays on the thigh and the back
// foot on the floor.
export const dbOneArmRow: SideAnimation = {
  ...dbBentRow,
  id: 'db-one-arm-row',
  far: { start: { thigh: 85.5, shin: 131.9 }, end: { thigh: 85.5, shin: 131.9 } },
  farArm: { start: { upperArm: 99.7, forearm: 155 }, end: { upperArm: 99.7, forearm: 155 } },
  start: { thigh: 50, shin: 98, torso: -16, neck: -32, upperArm: 92, forearm: 92 },
  end: { thigh: 50, shin: 98, torso: -16, neck: -32, upperArm: 162, forearm: 96 },
  view: { s: 1, tx: 112.8, ty: -35.1, ground: true },
  alt: 'One-arm dumbbell row: brace your free hand on your knee, back flat, and row the dumbbell toward your hip, then lower it with control.',
};
