import { ANKLE_Y, CENTER_X, GROUND_Y, HAND_R, HEAD_R, SAFE, SEG, heldRadius, type Disc } from './skeleton';
import type { FrontAnimation, FrontFrame, FrontJoint, FrontPose, Pt } from './types';

/** Half-widths of the shoulder and hip bars, and half the length of the foot stub. */
export const FRONT = { shoulderHalf: 22, hipHalf: 10, footHalf: 8 };

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const add = (p: Pt, v: Pt, k: number): Pt => [p[0] + v[0] * k, p[1] + v[1] * k];

type Resolved = FrontFrame['pose'];

function resolve(p: FrontPose): Resolved {
  return { ...p, lift: p.lift ?? 0, torsoLen: p.torsoLen ?? 1, neckLen: p.neckLen ?? SEG.neck };
}

/** Solves the pose with the hip center at the origin. */
export function solveFront(pose: Resolved): Record<FrontJoint, Pt> {
  const hip: Pt = [0, 0];
  const t = dir(pose.torso);
  const p: Pt = [-t[1], t[0]]; // points to the figure's screen-right when upright
  const shoulderC = add(hip, t, SEG.torso * pose.torsoLen);
  const neckBase = add(shoulderC, t, pose.lift);
  const shoulderL = add(neckBase, p, -FRONT.shoulderHalf);
  const shoulderR = add(neckBase, p, FRONT.shoulderHalf);
  const hipL = add(hip, p, -FRONT.hipHalf);
  const hipR = add(hip, p, FRONT.hipHalf);
  const kneeL = add(hipL, dir(pose.legL.thigh), SEG.thigh);
  const kneeR = add(hipR, dir(pose.legR.thigh), SEG.thigh);
  const ankleL = add(kneeL, dir(pose.legL.shin), SEG.shin);
  const ankleR = add(kneeR, dir(pose.legR.shin), SEG.shin);
  const elbowL = add(shoulderL, dir(pose.armL.upperArm), SEG.upperArm);
  const elbowR = add(shoulderR, dir(pose.armR.upperArm), SEG.upperArm);
  return {
    hip,
    hipL,
    hipR,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
    shoulder: neckBase,
    shoulderL,
    shoulderR,
    head: add(shoulderC, dir(pose.neck), pose.neckLen),
    elbowL,
    elbowR,
    handL: add(elbowL, dir(pose.armL.forearm), SEG.forearm),
    handR: add(elbowR, dir(pose.armR.forearm), SEG.forearm),
  };
}

type Num = number | { [k: string]: Num };

function mixDeep<T extends Num>(a: T, b: T, u: number): T {
  if (typeof a === 'number' && typeof b === 'number') return (a + (b - a) * u) as T;
  const out: Record<string, Num> = {};
  for (const k of Object.keys(a as object)) out[k] = mixDeep((a as Record<string, Num>)[k], (b as Record<string, Num>)[k], u);
  return out as T;
}

export function viaList(anim: Pick<FrontAnimation, 'via'>): FrontPose[] {
  return anim.via ? (Array.isArray(anim.via) ? anim.via : [anim.via]) : [];
}

export function lerpPose(anim: Pick<FrontAnimation, 'start' | 'end' | 'via'>, f: number): Resolved {
  const poses = [anim.start, ...viaList(anim), anim.end].map(resolve);
  const spans = poses.length - 1;
  const x = Math.min(Math.max(f, 0), 1) * spans;
  const i = Math.min(spans - 1, Math.floor(x));
  return mixDeep(poses[i] as never, poses[i + 1] as never, x - i);
}

export interface FrontLayout {
  scale: number;
  anchor: Pt;
  dx: number;
}

const SAMPLES = 21;

function pinOf(anim: FrontAnimation): { joint: FrontJoint; anchor: Pt } {
  const pin = anim.pin;
  const map: Record<string, FrontJoint> = {
    ankleL: 'ankleL',
    ankleR: 'ankleR',
    handL: 'handL',
    handR: 'handR',
    hip: 'hip',
    shoulder: 'shoulder',
  };
  if (pin.joint === 'ankleL' || pin.joint === 'ankleR') return { joint: map[pin.joint], anchor: pin.at ?? [CENTER_X, ANKLE_Y] };
  return { joint: map[pin.joint], anchor: (pin as { at: Pt }).at };
}

function heldHands(anim: FrontAnimation): ('L' | 'R')[] {
  if (!anim.held) return [];
  return anim.heldHands === 'L' ? ['L'] : anim.heldHands === 'R' ? ['R'] : ['L', 'R'];
}

/** Joint discs for bounds. Partial (upper-body-only) figures leave out the legs and hips. */
export function frontPoints(anim: FrontAnimation, f: FrontFrame): Disc[] {
  const p = f.pts;
  const d = (pt: Pt, r = 0): Disc => ({ x: pt[0], y: pt[1], r });
  const out: Disc[] = [d(p.shoulderL), d(p.shoulderR), d(p.shoulder), d(p.head, HEAD_R), d(p.elbowL), d(p.elbowR)];
  const held = heldHands(anim);
  out.push(d(p.handL, held.includes('L') ? heldRadius(anim.held) : HAND_R), d(p.handR, held.includes('R') ? heldRadius(anim.held) : HAND_R));
  if (!anim.partial) {
    out.push(d(p.hip), d(p.hipL), d(p.hipR), d(p.kneeL), d(p.kneeR), d(p.ankleL), d(p.ankleR));
    for (const a of [p.ankleL, p.ankleR]) {
      out.push(d([a[0] - FRONT.footHalf, a[1] + 2], 4), d([a[0] + FRONT.footHalf, a[1] + 2], 4));
    }
  }
  return out;
}

const layouts = new WeakMap<FrontAnimation, FrontLayout>();

function rawFrame(anim: FrontAnimation, f: number): FrontFrame {
  const pose = lerpPose(anim, f);
  return { t: f, pts: solveFront(pose), pose };
}

export function getFrontLayout(anim: FrontAnimation): FrontLayout {
  const cached = layouts.get(anim);
  if (cached) return cached;
  const { joint, anchor } = pinOf(anim);
  const rel: Disc[][] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const fr = rawFrame(anim, i / (SAMPLES - 1));
    const pin = fr.pts[joint];
    rel.push(frontPoints(anim, fr).map((q) => ({ x: q.x - pin[0], y: q.y - pin[1], r: q.r })));
  }

  let scale = 1;
  const limit = (room: number, extent: number) => {
    if (extent > 0 && room > 0) scale = Math.min(scale, Math.max(0.2, room / extent));
  };
  let minX = Infinity;
  let maxX = -Infinity;
  for (const frame of rel) {
    for (const q of frame) {
      limit(anchor[1] - q.r - SAFE.y0, -q.y);
      // Floor-pinned figures sit on the ground by design; only hanging ones can be pushed through it.
      if (anchor[1] < GROUND_Y - 20) limit(GROUND_Y + 0.5 - q.r - anchor[1], q.y);
      minX = Math.min(minX, q.x - q.r);
      maxX = Math.max(maxX, q.x + q.r);
    }
  }
  limit(SAFE.x1 - SAFE.x0, maxX - minX);
  scale = Math.floor(scale * 1000) / 1000;

  let lo = Infinity;
  let hi = -Infinity;
  for (const frame of rel) {
    for (const q of frame) {
      lo = Math.min(lo, anchor[0] + q.x * scale - q.r);
      hi = Math.max(hi, anchor[0] + q.x * scale + q.r);
    }
  }
  for (const p of anim.props ?? []) {
    const half = p.kind === 'bench' ? 30 : 3;
    lo = Math.min(lo, p.at[0] - half);
    hi = Math.max(hi, p.at[0] + half);
  }
  const layout: FrontLayout = { scale, anchor, dx: CENTER_X - (lo + hi) / 2 };
  layouts.set(anim, layout);
  return layout;
}

export function frontFrameAt(anim: FrontAnimation, f: number): FrontFrame {
  const { scale, anchor, dx } = getFrontLayout(anim);
  const raw = rawFrame(anim, f);
  const pin = raw.pts[pinOf(anim).joint];
  const pts = {} as Record<FrontJoint, Pt>;
  for (const k of Object.keys(raw.pts) as FrontJoint[]) {
    const p = raw.pts[k];
    pts[k] = [anchor[0] + dx + (p[0] - pin[0]) * scale, anchor[1] + (p[1] - pin[1]) * scale];
  }
  return { t: f, pts, pose: raw.pose };
}

export function sampleFrontFrames(anim: FrontAnimation, n = SAMPLES): FrontFrame[] {
  return Array.from({ length: n }, (_, i) => frontFrameAt(anim, i / (n - 1)));
}

export function frontPinTarget(anim: FrontAnimation): { joint: FrontJoint; at: Pt } {
  const { joint } = pinOf(anim);
  const { anchor, dx } = getFrontLayout(anim);
  return { joint, at: [anchor[0] + dx, anchor[1]] };
}

export function frontHeldHands(anim: FrontAnimation): ('L' | 'R')[] {
  return heldHands(anim);
}

export function frontPropPoints(anim: FrontAnimation): { kind: string; pts: Pt[] }[] {
  const { dx } = getFrontLayout(anim);
  return (anim.props ?? []).map((p) => {
    const x = p.at[0] + dx;
    return p.kind === 'bench'
      ? { kind: p.kind, pts: [[x - 30, p.at[1]] as Pt, [x + 30, p.at[1]] as Pt] }
      : { kind: p.kind, pts: [[x, p.at[1]] as Pt, [x, GROUND_Y] as Pt] };
  });
}
