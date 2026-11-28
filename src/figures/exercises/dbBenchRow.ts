import type { SideAnimation } from '../types';
import { dbBentRow } from './dbBentRow';

// The far knee and far hand rest on the bench, back flat; the near foot stands on the floor and the near arm rows.
export const dbBenchRow: SideAnimation = {
  ...dbBentRow,
  id: 'db-bench-row',
  pin: { joint: 'ankle', at: [110, 244] },
  bench: { x0: 28, x1: 200, top: 189.5 },
  far: { start: { thigh: 92, shin: 180 }, end: { thigh: 92, shin: 180 }, foot: [180, 180] },
  farArm: { start: { upperArm: 116.2, forearm: 53.4 }, end: { upperArm: 116.2, forearm: 53.4 } },
  start: { thigh: 80, shin: 94, torso: 5, neck: -16, upperArm: 90, forearm: 90 },
  end: { thigh: 80, shin: 94, torso: 5, neck: -16, upperArm: 165, forearm: 96 },
  view: { s: 1, tx: 78.4, ty: -43.7, ground: true },
  alt: 'Bench-supported one-arm row: one knee and the same-side hand on the bench, back flat, row the dumbbell to your hip, then lower it with control.',
};
