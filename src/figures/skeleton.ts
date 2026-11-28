import type { Angles, ExerciseAnimation, Frame, Held, JointName, LegPose, Pt } from './types';

export const SEG = { thigh: 66, shin: 62, torso: 74, neck: 21, upperArm: 38, forearm: 34, halfFoot: 16 };
export const STROKE = { thigh: 11, shin: 11, foot: 8, torso: 13, neck: 6, upperArm: 8, forearm: 8, head: 3, hand: 3 };
export const HEAD_R = 12;
export const HAND_R = 6;

export const CANVAS = { w: 380, h: 272 };
export const GROUND_Y = 250;
export const CENTER_X = 190;
export const SAFE = { x0: 12, x1: 368, y0: 8, y1: 262 };
/** Default ground anchors: the bottom of the foot lands on the ground line. */
export const ANKLE_Y = 244;
export const TOE_Y = 246;

const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: Pt, len: number, deg: number): Pt => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];

/** Solves the pose with the hip at the origin. */
export function solve(a: Angles): Record<JointName, Pt> {
  const hip: Pt = [0, 0];
  const knee = step(hip, SEG.thigh, a.thigh);
  const ankle = step(knee, SEG.shin, a.shin);
  const shoulder = step(hip, SEG.torso, a.torso);
  const head = step(shoulder, SEG.neck, a.neck);
  const elbow = step(shoulder, SEG.upperArm, a.upperArm);
  const hand = step(elbow, SEG.forearm, a.forearm);
  const mid: Pt = [ankle[0], ankle[1] + 2];
  const heel = step(mid, -SEG.halfFoot, a.foot ?? 0);
  const toe = step(mid, SEG.halfFoot, a.foot ?? 0);
  return { hip, knee, ankle, heel, toe, shoulder, head, elbow, hand };
}

const ANGLE_KEYS = ['thigh', 'shin', 'torso', 'neck', 'upperArm', 'forearm', 'foot'] as const;

function resolve(a: Angles): Required<Angles> {
  return { ...a, foot: a.foot ?? 0 };
}

export function viaAngles(anim: Pick<ExerciseAnimation, 'via'>): Angles[] {
  return anim.via ? (Array.isArray(anim.via) ? anim.via : [anim.via]) : [];
}

/** Linear interpolation of every angle through start, any via poses (evenly spaced), then end. */
export function lerpAngles(anim: Pick<ExerciseAnimation, 'start' | 'end' | 'via'>, f: number): Required<Angles> {
  const poses = [anim.start, ...viaAngles(anim), anim.end].map(resolve);
  const spans = poses.length - 1;
  const x = Math.min(Math.max(f, 0), 1) * spans;
  const i = Math.min(spans - 1, Math.floor(x));
  const out = {} as Required<Angles>;
  for (const k of ANGLE_KEYS) out[k] = poses[i][k] + (poses[i + 1][k] - poses[i][k]) * (x - i);
  return out;
}

export interface Layout {
  /** Uniform scale applied about the pin joint; 1 unless the figure would not fit the canvas. */
  scale: number;
  /** Anchor the pin joint lands on, before the centering offset. */
  anchor: Pt;
  /** Constant horizontal offset that centers the bounding box of all frames at x = 190. */
  dx: number;
}

export interface Disc {
  x: number;
  y: number;
  r: number;
}

const SAMPLES = 21;

function pinJoint(anim: ExerciseAnimation): { joint: JointName; anchor: Pt } {
  const pin = anim.pin;
  if (pin.joint === 'ankle' || pin.joint === 'toe') {
    const anchor: Pt = pin.at ?? (pin.joint === 'ankle' ? [CENTER_X, ANKLE_Y] : [CENTER_X, TOE_Y]);
    return { joint: pin.joint, anchor };
  }
  return { joint: pin.joint, anchor: (pin as { at: Pt }).at };
}

export function heldRadius(held: Held | undefined): number {
  if (!held) return HAND_R;
  if (held.kind === 'barbell') return 20;
  return held.view === 'side' ? HAND_R : 13;
}

/** Far-side arm joints for an animation with a `farArm`, hung from the (scaled) near shoulder. */
export function farArmPoints(anim: ExerciseAnimation, shoulder: Pt, scale = 1): { shoulder: Pt; elbow: Pt; hand: Pt } | null {
  const fa = anim.farArm;
  if (!fa) return null;
  const root: Pt = [shoulder[0] + (fa.dx ?? 0) * scale, shoulder[1]];
  const elbow = step(root, SEG.upperArm * scale, fa.upperArm);
  const hand = step(elbow, SEG.forearm * scale, fa.forearm);
  return { shoulder: root, elbow, hand };
}

/** Far-side leg joints at a frame, hung from the (scaled) near hip. */
export function farLegPoints(
  anim: ExerciseAnimation,
  hip: Pt,
  t: number,
  scale = 1,
): { knee: Pt; ankle: Pt; heel: Pt; toe: Pt } | null {
  const fl = anim.farLeg;
  if (!fl) return null;
  const mix = (a: LegPose, b: LegPose, u: number): Required<LegPose> => ({
    thigh: a.thigh + (b.thigh - a.thigh) * u,
    shin: a.shin + (b.shin - a.shin) * u,
    foot: (a.foot ?? 0) + ((b.foot ?? 0) - (a.foot ?? 0)) * u,
  });
  const via = fl.via ? (Array.isArray(fl.via) ? fl.via : [fl.via]) : [];
  const chain = [fl.start, ...via, fl.end];
  const spans = chain.length - 1;
  const x = Math.min(Math.max(t, 0), 1) * spans;
  const i = Math.min(spans - 1, Math.floor(x));
  const pose = mix(chain[i], chain[i + 1], x - i);
  const knee = step(hip, SEG.thigh * scale, pose.thigh);
  const ankle = step(knee, SEG.shin * scale, pose.shin);
  const mid: Pt = [ankle[0], ankle[1] + 2 * scale];
  return {
    knee,
    ankle,
    heel: step(mid, -SEG.halfFoot * scale, pose.foot),
    toe: step(mid, SEG.halfFoot * scale, pose.foot),
  };
}

/** Bounds of a held weight at a hand. A side-view dumbbell is a handle with two 8 × 16 heads, one disc per head. */
function handDiscs(anim: ExerciseAnimation, hand: Pt, forearmDeg: number): Disc[] {
  const out: Disc[] = [{ x: hand[0], y: hand[1], r: heldRadius(anim.held) }];
  if (anim.held?.kind === 'dumbbell' && anim.held.view === 'side') {
    const a = ((forearmDeg + 90) * Math.PI) / 180;
    for (const sign of [1, -1]) out.push({ x: hand[0] + Math.cos(a) * 13 * sign, y: hand[1] + Math.sin(a) * 13 * sign, r: 8 });
  }
  return out;
}

/** Joint discs of a frame, for bounds. Radii are geometric (stroke widths excluded). `scale` is the layout scale of a canvas-space frame. */
export function framePoints(anim: ExerciseAnimation, f: Frame, scale = 1): Disc[] {
  const p = f.pts;
  const d = (pt: Pt, r = 0): Disc => ({ x: pt[0], y: pt[1], r });
  const out: Disc[] = [
    d(p.hip),
    d(p.knee),
    d(p.ankle),
    d(p.heel, 4),
    d(p.toe, 4),
    d(p.shoulder),
    d(p.head, HEAD_R),
    d(p.elbow),
    ...handDiscs(anim, p.hand, f.angles.forearm),
  ];
  const far = farArmPoints(anim, p.shoulder, scale);
  if (far) out.push(d(far.elbow), ...handDiscs(anim, far.hand, anim.farArm!.forearm));
  const leg = farLegPoints(anim, p.hip, f.t, scale);
  if (leg) out.push(d(leg.knee), d(leg.ankle), d(leg.heel, 4), d(leg.toe, 4));
  return out;
}

const layouts = new WeakMap<ExerciseAnimation, Layout>();

/** Raw (unpinned, unscaled) frame at interpolation fraction f. */
function rawFrame(anim: ExerciseAnimation, f: number): Frame {
  const angles = lerpAngles(anim, f);
  return { t: f, pts: solve(angles), angles };
}

export function getLayout(anim: ExerciseAnimation): Layout {
  const cached = layouts.get(anim);
  if (cached) return cached;

  const { joint, anchor } = pinJoint(anim);
  const rel: Disc[][] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const fr = rawFrame(anim, i / (SAMPLES - 1));
    const pin = fr.pts[joint];
    rel.push(framePoints(anim, fr).map((q) => ({ x: q.x - pin[0], y: q.y - pin[1], r: q.r })));
  }

  // Only figures that do not fit are scaled, uniformly about the pin so feet or hands stay put.
  let scale = 1;
  const limit = (room: number, extent: number) => {
    // A negative room cannot be fixed by scaling (a pose already touching the edge); the checks report it instead.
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

  // Horizontal extent after scaling, then one constant offset for the whole animation.
  let lo = Infinity;
  let hi = -Infinity;
  for (const frame of rel) {
    for (const q of frame) {
      lo = Math.min(lo, anchor[0] + q.x * scale - q.r);
      hi = Math.max(hi, anchor[0] + q.x * scale + q.r);
    }
  }
  // Equipment is part of what has to fit and be centered, so a long bench cannot be pushed off the canvas.
  for (const p of anim.props ?? []) {
    const half = p.kind === 'pullUpBar' ? 60 : 75 * Math.abs(Math.cos(rad(p.angle ?? 0)));
    lo = Math.min(lo, p.at[0] - half);
    hi = Math.max(hi, p.at[0] + half);
  }
  const layout: Layout = { scale, anchor, dx: CENTER_X - (lo + hi) / 2 };
  layouts.set(anim, layout);
  return layout;
}

/** Canvas-space frame at interpolation fraction f (0 = start pose, 1 = end pose, 0.5 = via). */
export function frameAt(anim: ExerciseAnimation, f: number): Frame {
  const { scale, anchor, dx } = getLayout(anim);
  const raw = rawFrame(anim, f);
  const pin = raw.pts[pinJoint(anim).joint];
  const pts = {} as Record<JointName, Pt>;
  for (const k of Object.keys(raw.pts) as JointName[]) {
    const p = raw.pts[k];
    pts[k] = [anchor[0] + dx + (p[0] - pin[0]) * scale, anchor[1] + (p[1] - pin[1]) * scale];
  }
  return { t: f, pts, angles: raw.angles };
}

export function sampleFrames(anim: ExerciseAnimation, n = SAMPLES): Frame[] {
  return Array.from({ length: n }, (_, i) => frameAt(anim, i / (n - 1)));
}

/** Where the pinned joint lands in canvas space (anchor plus the centering offset). */
export function pinTarget(anim: ExerciseAnimation): { joint: JointName; at: Pt } {
  const { joint } = pinJoint(anim);
  const { anchor, dx } = getLayout(anim);
  return { joint, at: [anchor[0] + dx, anchor[1]] };
}

/** Static equipment end points after the same centering offset, for drawing and checks. */
export function propPoints(anim: ExerciseAnimation): { kind: string; pts: Pt[] }[] {
  const { dx } = getLayout(anim);
  return (anim.props ?? []).map((p) => {
    const x = p.at[0] + dx;
    const y = p.at[1];
    if (p.kind === 'pullUpBar') return { kind: p.kind, pts: [[x - 60, y], [x + 60, y]] as Pt[] };
    const a = rad(p.kind === 'bench' ? (p.angle ?? 0) : 0);
    const c = Math.cos(a) * 75;
    const s = Math.sin(a) * 75;
    return { kind: p.kind, pts: [[x - c, y - s], [x + c, y + s]] as Pt[] };
  });
}
