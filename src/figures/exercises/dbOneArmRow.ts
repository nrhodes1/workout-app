import type { SideAnimation } from '../types';
import { dbBentRow } from './dbBentRow';

// The bent-over row in a staggered stance, braced lower. The far arm still mirrors the near one, since the
// side view can't pose it on its own yet.
export const dbOneArmRow: SideAnimation = {
  ...dbBentRow,
  id: 'db-one-arm-row',
  far: { start: { thigh: 112, shin: 102 }, end: { thigh: 112, shin: 102 } },
  start: { thigh: 66, shin: 96, torso: -20, neck: -36, upperArm: 92, forearm: 92 },
  end: { thigh: 66, shin: 96, torso: -20, neck: -36, upperArm: 162, forearm: 96 },
  view: { s: 1, tx: 101.3, ty: -27, ground: true },
  alt: 'One-arm dumbbell row: brace your free hand on your knee, back flat, and row the dumbbell toward your hip, then lower it with control.',
};
