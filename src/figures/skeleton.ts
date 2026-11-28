/** Side-view solver: joints from absolute segment angles, pinned to a fixed anchor. Pure. */
import { R, step, twoLink } from './geometry';
import type { Angles, Pt, SideAnimation } from './types';

export const SEG = { thigh: 66, shin: 62, torso: 74, neck: 21, upperArm: 38, forearm: 34 };
export const CANVAS = { w: 380, h: 272 };
export const GROUND_Y = 250;
export const SAFE = { x0: 12, x1: 368, y0: 8, y1: 262 };

export type JointName = 'hip' | 'knee' | 'ankle' | 'shoulder' | 'head' | 'elbow' | 'hand';
export type Joints = Record<JointName, Pt>;

const ANGLE_KEYS = ['thigh', 'shin', 'torso', 'neck', 'upperArm', 'forearm'] as const;

export const lerp = (a: number, b: number, e: number) => a + (b - a) * e;

/** Each key interpolated at eased progress e, through the optional via pose at the midpoint. */
function through<K extends string>(keys: readonly K[], start: Record<K, number>, via: Record<K, number> | undefined, end: Record<K, number>, e: number) {
  const poses = via ? [start, via, end] : [start, end];
  const spans = poses.length - 1;
  const x = e * spans;
  const i = Math.max(0, Math.min(spans - 1, Math.floor(x)));
  const out = {} as Record<K, number>;
  for (const k of keys) out[k] = lerp(poses[i][k], poses[i + 1][k], x - i);
  return out;
}

export function lerpAngles(anim: Pick<SideAnimation, 'start' | 'end' | 'via'>, e: number): Angles {
  return through<keyof Angles>(ANGLE_KEYS, anim.start, anim.via, anim.end, e);
}

/** Joints with the hip at the origin. */
export function solveRaw(a: Angles): Joints {
  const hip: Pt = [0, 0];
  const knee = step(hip, SEG.thigh, a.thigh);
  const ankle = step(knee, SEG.shin, a.shin);
  const shoulder = step(hip, SEG.torso, a.torso);
  const head = step(shoulder, SEG.neck, a.neck);
  const elbow = step(shoulder, SEG.upperArm, a.upperArm);
  const hand = step(elbow, SEG.forearm, a.forearm);
  return { hip, knee, ankle, shoulder, head, elbow, hand };
}

const pair = (v: number | [number, number], e: number) => (Array.isArray(v) ? lerp(v[0], v[1], e) : v);

export interface SideFrame {
  joints: Joints;
  /** Resolved angles: the arm angles come from the IK solve when there is one. */
  angles: Angles;
  foot: number;
  /** Where the pin joint belongs this frame. */
  anchor: Pt;
  far: { knee: Pt; ankle: Pt; thigh: number; shin: number; foot: number } | null;
  farArm: { elbow: Pt; hand: Pt; upperArm: number; forearm: number } | null;
  /** Where the fist (and any held weight) is drawn, and the direction it points: the hand, bent at the wrist. */
  fist: Pt;
  fistDeg: number;
}

/** The wrist sits this far back from the hand point, along the forearm. */
export const WRIST_BACK = 9;

/** Joints in figure space (before the view transform) at eased progress e. */
export function solve(anim: SideAnimation, e: number): SideFrame {
  const angles = lerpAngles(anim, e);
  const raw = solveRaw(angles);
  const { pin } = anim;
  const anchor: Pt = pin.joint === 'ankle' && pin.to ? [lerp(pin.at[0], pin.to[0], e), lerp(pin.at[1], pin.to[1], e)] : pin.at;
  const dx = anchor[0] - raw[pin.joint][0];
  const dy = anchor[1] - raw[pin.joint][1];
  const joints = {} as Joints;
  for (const k of Object.keys(raw) as JointName[]) joints[k] = [raw[k][0] + dx, raw[k][1] + dy];

  if (anim.ik) {
    const arm = twoLink(joints.shoulder, anim.ik.hand, SEG.upperArm, SEG.forearm, anim.ik.side);
    joints.elbow = arm.joint;
    joints.hand = arm.tip;
    angles.upperArm = arm.first / R;
    angles.forearm = arm.second / R;
  }

  const foot = pair(anim.foot ?? 0, e);
  let far: SideFrame['far'] = null;
  if (anim.far) {
    const { thigh, shin } = through(['thigh', 'shin'] as const, anim.far.start, anim.far.via, anim.far.end, e);
    const knee = step(joints.hip, SEG.thigh, thigh);
    far = { knee, ankle: step(knee, SEG.shin, shin), thigh, shin, foot: anim.far.foot ? pair(anim.far.foot, e) : foot };
  }
  let farArm: SideFrame['farArm'] = null;
  if (anim.farArm) {
    const { upperArm, forearm } = through(['upperArm', 'forearm'] as const, anim.farArm.start, anim.farArm.via, anim.farArm.end, e);
    const elbow = step(joints.shoulder, SEG.upperArm, upperArm);
    farArm = { elbow, hand: step(elbow, SEG.forearm, forearm), upperArm, forearm };
  }
  const bend = pair(anim.wrist ?? 0, e);
  const fistDeg = angles.forearm + bend;
  const wristPt = step(joints.hand, -WRIST_BACK, angles.forearm);
  const fist = bend ? step(wristPt, WRIST_BACK, fistDeg) : joints.hand;
  return { joints, angles, foot, anchor, far, farArm, fist, fistDeg };
}
