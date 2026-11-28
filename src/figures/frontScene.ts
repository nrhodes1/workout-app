import { BODY, PROP, SOFT, SURFACE, circle, heldPrims, line, type Prim } from './scene';
import { FRONT, frontHeldHands, frontPropPoints } from './frontSkeleton';
import { HAND_R, HEAD_R, SEG, STROKE } from './skeleton';
import type { FrontAnimation, FrontFrame, FrontJoint, Pt, Region } from './types';


const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
type Side = 'L' | 'R';
const SIDES: Side[] = ['L', 'R'];

const joint = (name: string, side: Side) => `${name}${side}` as FrontJoint;
const seg = (a: FrontJoint, b: FrontJoint) => (f: FrontFrame) => [...f.pts[a], ...f.pts[b]];

/** Unit vectors along the torso (hip → shoulders) and across it (toward the figure's screen-right). */
function axes(f: FrontFrame): { t: Pt; p: Pt; len: number } {
  const t = dir(f.pose.torso);
  return { t, p: [-t[1], t[0]], len: SEG.torso * f.pose.torsoLen };
}

function onSide(anim: FrontAnimation, side: Side): boolean {
  return (anim.activeSide ?? 'both') === 'both' || anim.activeSide === side;
}

/**
 * Muscle tint shapes in the frontal plane. There is no depth offset here; which regions make sense
 * depends on the view, and the checks reject a front-only region on a rear view and the reverse.
 */
function regionPrims(region: Region, secondary: boolean, anim: FrontAnimation): Prim[] {
  const opacity = secondary ? 0.45 : 1;
  const k = (s: string) => `${secondary ? 'sec' : 'pri'}-${region}${s}`;
  const style = (w: number) => ({ stroke: SOFT, strokeWidth: w, opacity });
  const disc = () => ({ fill: SOFT, stroke: 'none', opacity });
  const out: Prim[] = [];
  const band = (key: string, at: number, half: number, w: number) =>
    line(key, style(w), (f: FrontFrame) => {
      const { t, p } = axes(f);
      const c: Pt = [f.pts.shoulder[0] - t[0] * at, f.pts.shoulder[1] - t[1] * at];
      return [c[0] - p[0] * half, c[1] - p[1] * half, c[0] + p[0] * half, c[1] + p[1] * half];
    });
  const spine = (key: string, from: number, to: number, w: number) =>
    line(key, style(w), (f: FrontFrame) => {
      const { t, len } = axes(f);
      return [t[0] * len * from, t[1] * len * from, t[0] * len * to, t[1] * len * to].map((v, i) => v + f.pts.hip[i % 2]);
    });
  const along = (key: string, a: FrontJoint, b: FrontJoint, from: number, to: number, w: number) =>
    line(key, style(w), (f: FrontFrame) => {
      const p0 = f.pts[a];
      const p1 = f.pts[b];
      return [p0[0] + (p1[0] - p0[0]) * from, p0[1] + (p1[1] - p0[1]) * from, p0[0] + (p1[0] - p0[0]) * to, p0[1] + (p1[1] - p0[1]) * to];
    });

  switch (region) {
    case 'sideDelts':
    case 'frontDelts':
    case 'rearDelts':
      for (const s of SIDES) if (onSide(anim, s)) out.push(circle(k(s), 8, disc(), (f: FrontFrame) => [...f.pts[joint('shoulder', s)]]));
      break;
    case 'chest':
      out.push(band(k(''), anim.partial ? 0 : 11, 16, 14));
      break;
    case 'upperBack':
      out.push(band(k(''), anim.partial ? 0 : 9, 18, 14));
      break;
    case 'lats':
      for (const sign of [-1, 1]) {
        out.push(
          line(k(sign < 0 ? 'L' : 'R'), style(9), (f: FrontFrame) => {
            const { t, p, len } = axes(f);
            const o: Pt = [p[0] * 13 * sign, p[1] * 13 * sign];
            return [
              f.pts.hip[0] + t[0] * len * 0.3 + o[0],
              f.pts.hip[1] + t[1] * len * 0.3 + o[1],
              f.pts.hip[0] + t[0] * len * 0.8 + o[0],
              f.pts.hip[1] + t[1] * len * 0.8 + o[1],
            ];
          }),
        );
      }
      break;
    case 'lowerBack':
      out.push(spine(k(''), 0, 0.45, 13));
      break;
    case 'abs':
      out.push(spine(k(''), 0.05, 0.5, 16));
      break;
    case 'glutes':
      for (const s of SIDES) out.push(circle(k(s), 9, disc(), (f: FrontFrame) => [...f.pts[joint('hip', s)]]));
      break;
    case 'quads':
      for (const s of SIDES) out.push(along(k(s), joint('hip', s), joint('knee', s), 0.1, 0.9, 12));
      break;
    case 'hamstrings':
      for (const s of SIDES) out.push(along(k(s), joint('hip', s), joint('knee', s), 0, 0.88, 12));
      break;
    case 'calves':
      for (const s of SIDES) out.push(along(k(s), joint('knee', s), joint('ankle', s), 0.1, 0.7, 12));
      break;
    case 'biceps':
    case 'triceps':
      for (const s of SIDES) if (onSide(anim, s)) out.push(along(k(s), joint('shoulder', s), joint('elbow', s), 0.15, 0.85, 9));
      break;
    case 'forearms':
      for (const s of SIDES) if (onSide(anim, s)) out.push(along(k(s), joint('elbow', s), joint('hand', s), 0.1, 0.9, 9));
      break;
  }
  return out;
}

/** Facing cue: two eyes from the front; a hair line across the top of the head from behind. */
function faceCue(anim: FrontAnimation): Prim[] {
  const frame = (f: FrontFrame) => {
    const n = dir(f.pose.neck);
    return { n, q: [-n[1], n[0]] as Pt, h: f.pts.head };
  };
  if (anim.view === 'front') {
    return [-1, 1].map((sign) =>
      circle(`eye${sign < 0 ? 'L' : 'R'}`, 1.5, { fill: BODY, stroke: 'none' }, (f: FrontFrame) => {
        const { n, q, h } = frame(f);
        return [h[0] + q[0] * 4.3 * sign + n[0] * 0.5, h[1] + q[1] * 4.3 * sign + n[1] * 0.5];
      }),
    );
  }
  return [
    line('hair', { stroke: BODY, strokeWidth: 4.5 }, (f: FrontFrame) => {
      const { n, q, h } = frame(f);
      const top: Pt = [h[0] + n[0] * 7.2, h[1] + n[1] * 7.2];
      return [top[0] - q[0] * 6.5, top[1] - q[1] * 6.5, top[0] + q[0] * 6.5, top[1] + q[1] * 6.5];
    }),
  ];
}

export function buildFrontScene(anim: FrontAnimation): Prim[] {
  const props: Prim[] = frontPropPoints(anim).flatMap((p, i) => {
    const [a, b] = p.pts;
    if (p.kind === 'bench') {
      // Seen end-on: a short seat with two legs.
      const mid = (a[0] + b[0]) / 2;
      return [
        line(`prop-${i}-seat`, { stroke: PROP, strokeWidth: 10 }, () => [a[0], a[1], b[0], b[1]], false),
        line(`prop-${i}-leg-a`, { stroke: PROP, strokeWidth: 5 }, () => [mid - 22, a[1], mid - 22, 250], false),
        line(`prop-${i}-leg-b`, { stroke: PROP, strokeWidth: 5 }, () => [mid + 22, a[1], mid + 22, 250], false),
      ];
    }
    return [line(`prop-${i}`, { stroke: PROP, strokeWidth: 5 }, () => [a[0], a[1], b[0], b[1]], false)];
  });
  const held = frontHeldHands(anim).flatMap((s) =>
    heldPrims<FrontFrame>(anim.held, `held-${s}`, (f) => f.pts[joint('hand', s)], (f) => (s === 'L' ? f.pose.armL.forearm : f.pose.armR.forearm)),
  );

  const legs: Prim[] = anim.partial
    ? []
    : SIDES.flatMap((s) => [
        line(`foot${s}`, { stroke: BODY, strokeWidth: STROKE.foot }, (f: FrontFrame) => {
          const a = f.pts[joint('ankle', s)];
          return [a[0] - FRONT.footHalf, a[1] + 2, a[0] + FRONT.footHalf, a[1] + 2];
        }),
        line(`shin${s}`, { stroke: BODY, strokeWidth: STROKE.shin }, seg(joint('knee', s), joint('ankle', s))),
        line(`thigh${s}`, { stroke: BODY, strokeWidth: STROKE.thigh }, seg(joint('hip', s), joint('knee', s))),
      ]);
  const trunk: Prim[] = anim.partial
    ? []
    : [
        line('hipBar', { stroke: BODY, strokeWidth: 11 }, seg('hipL', 'hipR')),
        line('spine', { stroke: BODY, strokeWidth: STROKE.torso }, seg('hip', 'shoulder')),
      ];
  const arms: Prim[] = SIDES.flatMap((s) => [
    line(`upperArm${s}`, { stroke: BODY, strokeWidth: STROKE.upperArm }, seg(joint('shoulder', s), joint('elbow', s))),
    line(`forearm${s}`, { stroke: BODY, strokeWidth: STROKE.forearm }, seg(joint('elbow', s), joint('hand', s))),
  ]);
  const muscles = [
    ...(anim.secondary ?? []).filter((r) => !anim.primary.includes(r)).flatMap((r) => regionPrims(r, true, anim)),
    ...anim.primary.flatMap((r) => regionPrims(r, false, anim)),
  ];

  return [
    line('ground', { stroke: 'var(--fig-ground)', strokeWidth: 1.5 }, () => [60, 250, 320, 250], false),
    ...props,
    ...held,
    ...legs,
    ...trunk,
    line('shoulderBar', { stroke: BODY, strokeWidth: 11 }, seg('shoulderL', 'shoulderR')),
    ...arms,
    line('neck', { stroke: BODY, strokeWidth: STROKE.neck }, seg('shoulder', 'head')),
    circle('head', HEAD_R, { stroke: BODY, strokeWidth: STROKE.head, fill: SURFACE }, (f: FrontFrame) => [...f.pts.head]),
    ...faceCue(anim),
    ...muscles,
    ...SIDES.map((s) => circle(`hand${s}`, HAND_R, { stroke: BODY, strokeWidth: STROKE.hand, fill: SURFACE }, (f: FrontFrame) => [...f.pts[joint('hand', s)]])),
  ];
}

const DEBUG_JOINTS: FrontJoint[] = ['hip', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'shoulderL', 'shoulderR', 'head', 'elbowL', 'elbowR', 'handL', 'handR'];

export function buildFrontDebug(): Prim[] {
  const dots = DEBUG_JOINTS.map((name) =>
    circle(`dbg-${name}`, 2.6, { fill: 'var(--fig-debug)', stroke: 'none' }, (f: FrontFrame) => [...f.pts[name]]),
  );
  const rows: [string, (f: FrontFrame) => number][] = [
    ['torso', (f) => f.pose.torso],
    ['neck', (f) => f.pose.neck],
    ['armL up', (f) => f.pose.armL.upperArm],
    ['armL fore', (f) => f.pose.armL.forearm],
    ['armR up', (f) => f.pose.armR.upperArm],
    ['armR fore', (f) => f.pose.armR.forearm],
  ];
  const text: Prim[] = rows.map(([label, get], i) => ({
    key: `dbg-angle-${i}`,
    kind: 'text',
    style: { fill: 'var(--fig-debug)' },
    moves: true,
    get: () => [14, 20 + i * 12],
    label: (f: FrontFrame) => `${label} ${get(f).toFixed(0)}°`,
  }));
  return [...dots, ...text];
}
