import { REGIONS, frontDir, regionShape } from './regions';
import { HAND_R, HEAD_R, STROKE, farArmPoints, farLegPoints, getLayout, propPoints } from './skeleton';
import type { ExerciseAnimation, Frame, Held, JointName, Pt, Region } from './types';

/**
 * Pure description of what to draw. The React layer renders each primitive once and
 * the ticker rewrites its numbers every frame; nothing here touches the DOM.
 */
export interface PrimStyle {
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  fillOpacity?: number;
  opacity?: number;
}

export interface Prim {
  key: string;
  kind: 'line' | 'circle' | 'text';
  style: PrimStyle;
  /** Circle radius (constant). */
  r?: number;
  /** False for ground and static equipment: written once, never updated. */
  moves: boolean;
  /** line: [x1, y1, x2, y2]; circle: [cx, cy]; text: [x, y]. */
  get: (f: any) => number[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  label?: (f: any) => string; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export const BODY = 'var(--fig-body)';
export const ACCENT = 'var(--fig-accent)';
export const SOFT = 'var(--fig-accent-soft)';
export const SURFACE = 'var(--fig-surface)';
export const PROP = 'var(--fig-prop)';

export const line = (key: string, style: PrimStyle, get: Prim['get'], moves = true): Prim => ({ key, kind: 'line', style, moves, get });
export const circle = (key: string, r: number, style: PrimStyle, get: Prim['get'], moves = true): Prim => ({
  key,
  kind: 'circle',
  r,
  style,
  moves,
  get,
});

/** The held weight at a hand. `handOf` / `forearmOf` let the same drawing serve the near and far arm. */
export function heldPrims<F>(
  held: Held | undefined,
  prefix: string,
  handOf: (f: F) => Pt,
  forearmOf: (f: F) => number,
): Prim[] {
  if (!held) return [];
  const hand = (f: F) => [...handOf(f)];

  if (held.kind === 'barbell' || held.view !== 'side') {
    const [outer, inner, hub, sw] = held.kind === 'barbell' ? [20, 8, 3, 4] : [13, 5, 2.5, 4];
    return [
      circle(`${prefix}-outer`, outer, { stroke: ACCENT, strokeWidth: sw, fill: ACCENT, fillOpacity: 0.18 }, hand),
      circle(`${prefix}-inner`, inner, { stroke: ACCENT, strokeWidth: 1.5, fill: 'none' }, hand),
      circle(`${prefix}-hub`, hub, { fill: ACCENT, stroke: 'none' }, hand),
    ];
  }

  // Dumbbell seen from the side: axis perpendicular to the forearm.
  const unit = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  const head = (sign: 1 | -1) => (f: F) => {
    const h = handOf(f);
    const [ax, ay] = unit(forearmOf(f) + 90);
    const [lx, ly] = unit(forearmOf(f));
    const cx = h[0] + ax * 13 * sign;
    const cy = h[1] + ay * 13 * sign;
    // 8 wide × 16 long head: a round-capped line of length 8 plus the 4 cap on each end.
    return [cx - lx * 4, cy - ly * 4, cx + lx * 4, cy + ly * 4];
  };
  return [
    line(`${prefix}-handle`, { stroke: ACCENT, strokeWidth: 4 }, (f: F) => {
      const h = handOf(f);
      const [ax, ay] = unit(forearmOf(f) + 90);
      return [h[0] - ax * 13, h[1] - ay * 13, h[0] + ax * 13, h[1] + ay * 13];
    }),
    line(`${prefix}-head-a`, { stroke: ACCENT, strokeWidth: 8 }, head(1)),
    line(`${prefix}-head-b`, { stroke: ACCENT, strokeWidth: 8 }, head(-1)),
  ];
}

/** Static supporting arm on the far side: drawn first, in a lighter body tone, with its own weight. */
function farArmPrims(anim: ExerciseAnimation): Prim[] {
  if (!anim.farArm) return [];
  const { scale } = getLayout(anim);
  const pts = (f: Frame) => farArmPoints(anim, f.pts.shoulder, scale)!;
  const far = { stroke: BODY, opacity: 0.5 };
  return [
    line('far-upperArm', { ...far, strokeWidth: STROKE.upperArm }, (f) => [...pts(f).shoulder, ...pts(f).elbow]),
    line('far-forearm', { ...far, strokeWidth: STROKE.forearm }, (f) => [...pts(f).elbow, ...pts(f).hand]),
    ...heldPrims<Frame>(anim.held, 'far-held', (f) => pts(f).hand, () => anim.farArm!.forearm),
    circle('far-hand', HAND_R, { stroke: BODY, strokeWidth: STROKE.hand, fill: SURFACE, opacity: 0.5 }, (f) => [...pts(f).hand]),
  ];
}

/** Far-side leg: drawn first, in a lighter body tone. */
function farLegPrims(anim: ExerciseAnimation): Prim[] {
  if (!anim.farLeg) return [];
  const { scale } = getLayout(anim);
  const pts = (f: Frame) => farLegPoints(anim, f.pts.hip, f.t, scale)!;
  const far = { stroke: BODY, opacity: 0.5 };
  return [
    line('far-foot', { ...far, strokeWidth: STROKE.foot }, (f) => [...pts(f).heel, ...pts(f).toe]),
    line('far-shin', { ...far, strokeWidth: STROKE.shin }, (f) => [...pts(f).knee, ...pts(f).ankle]),
    line('far-thigh', { ...far, strokeWidth: STROKE.thigh }, (f) => [...f.pts.hip, ...pts(f).knee]),
  ];
}

function propPrims(anim: ExerciseAnimation): Prim[] {
  const out: Prim[] = [];
  propPoints(anim).forEach((p, i) => {
    const [a, b] = p.pts;
    if (p.kind === 'pullUpBar') {
      out.push(line(`prop-${i}-bar`, { stroke: PROP, strokeWidth: 5 }, () => [a[0], a[1], b[0], b[1]], false));
      out.push(line(`prop-${i}-l`, { stroke: PROP, strokeWidth: 5 }, () => [a[0], a[1], a[0], 0], false));
      out.push(line(`prop-${i}-r`, { stroke: PROP, strokeWidth: 5 }, () => [b[0], b[1], b[0], 0], false));
    } else {
      // Bar is 150 long with round caps of 5, so the drawn line is 140 between cap centers.
      const k = 70 / 75;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      const ax = mx + (a[0] - mx) * k;
      const ay = my + (a[1] - my) * k;
      const bx = mx + (b[0] - mx) * k;
      const by = my + (b[1] - my) * k;
      out.push(line(`prop-${i}-top`, { stroke: PROP, strokeWidth: 10 }, () => [ax, ay, bx, by], false));
      out.push(line(`prop-${i}-leg-a`, { stroke: PROP, strokeWidth: 5 }, () => [ax, ay, ax, 250], false));
      out.push(line(`prop-${i}-leg-b`, { stroke: PROP, strokeWidth: 5 }, () => [bx, by, bx, 250], false));
    }
  });
  return out;
}

function regionPrim(region: Region, secondary: boolean, flip: boolean): Prim {
  const def = REGIONS[region];
  const opacity = secondary ? 0.45 : 1;
  const key = `${secondary ? 'sec' : 'pri'}-${region}`;
  if (def.shape === 'circle') {
    return circle(key, def.r, { fill: SOFT, stroke: 'none', opacity }, (f) => {
      const s = regionShape(region, f, flip);
      return s.kind === 'circle' ? [s.cx, s.cy] : [];
    });
  }
  return line(key, { stroke: SOFT, strokeWidth: def.width, opacity }, (f) => {
    const s = regionShape(region, f, flip);
    return s.kind === 'line' ? [s.x1, s.y1, s.x2, s.y2] : [];
  });
}

function muscles(anim: ExerciseAnimation): Prim[] {
  const primary = anim.primary.map((r) => regionPrim(r, false, !!anim.supine));
  const secondary = (anim.secondary ?? []).filter((r) => !anim.primary.includes(r)).map((r) => regionPrim(r, true, !!anim.supine));
  return [...secondary, ...primary];
}

/** Everything to draw, in the spec's draw order (see `armInFront` for the one exception). */
export function buildScene(anim: ExerciseAnimation): Prim[] {
  const seg = (a: JointName, b: JointName) => (f: Frame) => [...f.pts[a], ...f.pts[b]];
  const handOf = (f: Frame) => f.pts.hand;
  const forearmOf = (f: Frame) => f.angles.forearm;

  const foot = line('foot', { stroke: BODY, strokeWidth: STROKE.foot }, seg('heel', 'toe'));
  const shin = line('shin', { stroke: BODY, strokeWidth: STROKE.shin }, seg('knee', 'ankle'));
  const thigh = line('thigh', { stroke: BODY, strokeWidth: STROKE.thigh }, seg('hip', 'knee'));
  const torso = line('torso', { stroke: BODY, strokeWidth: STROKE.torso }, seg('hip', 'shoulder'));
  const upperArm = line('upperArm', { stroke: BODY, strokeWidth: STROKE.upperArm }, seg('shoulder', 'elbow'));
  const forearm = line('forearm', { stroke: BODY, strokeWidth: STROKE.forearm }, seg('elbow', 'hand'));
  const neck = line('neck', { stroke: BODY, strokeWidth: STROKE.neck }, seg('shoulder', 'head'));
  const head = circle('head', HEAD_R, { stroke: BODY, strokeWidth: STROKE.head, fill: SURFACE }, (f) => [...f.pts.head]);
  const hand = circle('hand', HAND_R, { stroke: BODY, strokeWidth: STROKE.hand, fill: SURFACE }, (f) => [...f.pts.hand]);
  // Facing cue: a small nub on the face side of the head. The figure always faces right, so the
  // direction blends the head's own front with "right" and never points backward.
  const nose = circle('nose', 3, { fill: BODY, stroke: 'none' }, (f) => {
    const [fx, fy] = frontDir('neck', f.angles.neck, anim.supine);
    const dx = 0.6 * fx + 0.4;
    const dy = 0.6 * fy;
    const n = Math.hypot(dx, dy) || 1;
    return [f.pts.head[0] + (dx / n) * (HEAD_R + 0.5), f.pts.head[1] + (dy / n) * (HEAD_R + 0.5)];
  });
  const held = heldPrims<Frame>(anim.held, 'held', handOf, forearmOf);
  const all = muscles(anim);
  const onArm = (p: Prim) => /-(biceps|triceps|forearms)$/.test(p.key);
  const armMuscles = all.filter(onArm);
  const bodyMuscles = all.filter((p) => !onArm(p));

  const base = [
    line('ground', { stroke: 'var(--fig-ground)', strokeWidth: 1.5 }, () => [60, 250, 320, 250], false),
    ...propPrims(anim),
    ...farLegPrims(anim),
    ...farArmPrims(anim),
  ];
  if (anim.armInFront) {
    return [...base, foot, shin, thigh, torso, neck, nose, head, ...bodyMuscles, ...held, upperArm, forearm, ...armMuscles, hand];
  }
  return [...base, ...held, foot, shin, thigh, torso, upperArm, forearm, neck, nose, head, ...all, hand];
}

const JOINTS: JointName[] = ['hip', 'knee', 'ankle', 'toe', 'shoulder', 'head', 'elbow', 'hand'];

/** Gallery overlay: joint dots and angle readouts. */
export function buildDebug(): Prim[] {
  const dots = JOINTS.map((name) =>
    circle(`dbg-${name}`, 2.6, { fill: 'var(--fig-debug)', stroke: 'none' }, (f) => [...f.pts[name]]),
  );
  const keys = ['thigh', 'shin', 'torso', 'neck', 'upperArm', 'forearm', 'foot'] as const;
  const text: Prim[] = keys.map((k, i) => ({
    key: `dbg-angle-${k}`,
    kind: 'text',
    style: { fill: 'var(--fig-debug)' },
    moves: true,
    get: () => [14, 20 + i * 12],
    label: (f) => `${k} ${f.angles[k].toFixed(0)}°`,
  }));
  return [...dots, ...text];
}
