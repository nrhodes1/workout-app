import type { ExerciseAnimation } from '../types';

export const dbBenchRow: ExerciseAnimation = {
  id: 'db-bench-row',
  pin: { joint: 'hip', at: [190, 129] },
  start: { thigh: 90, shin: 180, torso: -8, neck: -30, upperArm: 98, forearm: 98 },
  end: { thigh: 90, shin: 180, torso: -8, neck: -30, upperArm: 190, forearm: 95 },
  held: { kind: 'dumbbell', view: 'side' },
  props: [{ kind: 'bench', at: [195, 206] }],
  farLeg: { start: { thigh: 96.6, shin: 127.1, foot: 0 }, end: { thigh: 96.6, shin: 127.1, foot: 0 } },
  farArm: { upperArm: 92, forearm: 90 },
  armInFront: true,
  primary: ['lats', 'upperBack'],
  secondary: ['biceps', 'rearDelts'],
  alt: 'Bench-supported one-arm row: with one knee and the same-side hand on the bench and a flat back, row the dumbbell to your hip, then lower it with control.',
};
