/** Gallery overlay: joint dots and angle readouts. */
import { frontJoints } from './frontScene';
import { el, type FigNode } from './nodes';
import { solve } from './skeleton';
import type { ExerciseAnimation, Pt } from './types';

export function debugNodes(anim: ExerciseAnimation, e: number): FigNode[] {
  let joints: Pt[];
  let rows: [string, number][];
  if (anim.front) {
    const j = frontJoints(anim, e);
    joints = [j.hip, j.kneeL, j.kneeR, j.ankleL, j.ankleR, j.shoulderL, j.shoulderR, j.head, j.elbowL, j.elbowR, j.handL, j.handR];
    rows = [['lean', j.pose.lean], ['upper arm', j.pose.arm[0]], ['forearm', j.pose.arm[1]], ['shrug', j.pose.shrug]];
  } else {
    const s = solve(anim, e);
    joints = [...Object.values(s.joints), ...(s.far ? [s.far.knee, s.far.ankle] : []), ...(s.farArm ? [s.farArm.elbow, s.farArm.hand] : [])];
    rows = Object.entries(s.angles);
  }
  const { tx, ty, s } = anim.view;
  const fill = 'var(--fig-debug)';
  return [
    ...joints.map((p) => el('circle', { cx: tx + p[0] * s, cy: ty + p[1] * s, r: 2.6, fill })),
    ...rows.map(([label, value], i): FigNode => ({ tag: 'text', attrs: { x: 14, y: 20 + i * 12, fill, 'font-size': 10 }, text: `${label} ${value.toFixed(0)}` })),
  ];
}
