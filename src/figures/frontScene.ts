/**
 * Front and back views (`shapesF` and `frameF` in SPECS/today-view.html, which has the newest engine:
 * the body map's shoulder drop, short neck and mitten hands, and the trap fix).
 */
import { R, add, cap, circ, ell, f, limb, rrect, spline, twoLink, type Profile } from './geometry';
import { el, type FigNode } from './nodes';
import { BODY, PROP, SURFACE, clip, dot, groundLine, groundShadow, line, overlay, pulseAt, silhouette, weightBlock, weightFace, type Muscle } from './paint';
import { FRONT_PROFILES } from './regions';
import { SEG, lerp } from './skeleton';
import type { FrontAnimation, FrontPose, Pt, Region } from './types';

export const CX = 190;
/** The exercise mat behind a figure seen from above. */
export const MAT = { x0: CX - 78, x1: CX + 78, y0: -44, y1: 258 };
export const ANKLE = 242;
const HIP0 = ANKLE - (SEG.thigh + SEG.shin);

/** Pose at eased progress e, through the optional via pose at the midpoint. */
export function lerpPose(anim: Pick<FrontAnimation, 'start' | 'end' | 'via'>, e: number): Required<FrontPose> {
  const [a, b, t] = anim.via ? (e < 0.5 ? [anim.start, anim.via, e * 2] : [anim.via, anim.end, e * 2 - 1]) : [anim.start, anim.end, e];
  const pt = (p: Pt, q: Pt): Pt => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  return {
    lean: lerp(a.lean, b.lean, t),
    scale: lerp(a.scale, b.scale, t),
    shrug: lerp(a.shrug, b.shrug, t),
    pelvis: pt(a.pelvis, b.pelvis),
    feet: pt(a.feet, b.feet),
    arm: pt(a.arm, b.arm),
    lift: lerp(a.lift ?? 0, b.lift ?? 0, t),
    armL: pt(a.armL ?? a.arm, b.armL ?? b.arm),
    hands: a.hands && b.hands ? pt(a.hands, b.hands) : (undefined as unknown as Pt),
  };
}

/** Rotation of the whole figure about the tilt pivot, in degrees, at eased progress e. */
export function tiltAt(anim: FrontAnimation, e: number): number {
  const d = anim.tilt?.deg ?? 0;
  return Array.isArray(d) ? lerp(d[0], d[1], e) : d;
}

/** A point of the untilted figure, where it lands once the figure is tilted. */
export function tiltPoint(anim: FrontAnimation, e: number, p: Pt): Pt {
  if (!anim.tilt) return p;
  const a = tiltAt(anim, e) * R;
  const [cx, cy] = anim.tilt.at;
  const dx = p[0] - cx;
  const dy = p[1] - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** A limb whose front vector is just the perpendicular, for the symmetric front-view profiles. */
function symLimb(p: Pt, q: Pt, prof: Profile, caps: [number, number]): string {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const l = Math.hypot(dx, dy) || 1;
  return limb(p, q, [-dy / l, dx / l], prof, caps);
}

const strip = (p: Pt, q: Pt, w: number) => symLimb(p, q, [[0, w, w], [1, w, w]], [2, 2]);

/** Of the two IK solutions, the one that bends outward. */
function outwardIK(root: Pt, target: Pt, right: boolean, l1: number, l2: number): [Pt, Pt] {
  const a = twoLink(root, target, l1, l2, 1);
  const b = twoLink(root, target, l1, l2, -1);
  const pick = (right ? a.joint[0] > b.joint[0] : a.joint[0] < b.joint[0]) ? a : b;
  return [pick.joint, pick.tip];
}

/** Angle from straight down in the screen plane, positive = outward. */
const outward = (deg: number, right: boolean): Pt => [(right ? 1 : -1) * Math.sin(deg * R), Math.cos(deg * R)];

export function frontJoints(anim: FrontAnimation, e: number) {
  const pose = lerpPose(anim, e);
  const { lean, scale, shrug, pelvis, feet, arm, lift, armL, hands } = pose;
  const u: Pt = [Math.sin(lean * R), -Math.cos(lean * R)]; // up the spine
  const v: Pt = [Math.cos(lean * R), Math.sin(lean * R)]; // across it
  const hip: Pt = [CX + pelvis[0], HIP0 + pelvis[1]];
  const hipL: Pt = [hip[0] - 10, hip[1]];
  const hipR: Pt = [hip[0] + 10, hip[1]];
  const shoulder = add(hip, u, SEG.torso * scale);
  const drop = anim.sdrop ?? 0;
  const shoulderL = add(add(shoulder, v, -25), [0, -1], shrug - drop);
  const shoulderR = add(add(shoulder, v, 25), [0, -1], shrug - drop);
  const head: Pt = anim.head
    ? [shoulder[0] + anim.head[0], shoulder[1] + anim.head[1] - shrug]
    : add(add(shoulder, u, 24), [0, -1], shrug * 0.4);

  const footTarget = (x: number): Pt => (anim.hang !== undefined ? [hip[0] + x, hip[1] + anim.hang] : [CX + x, ANKLE - lift]);
  const targetL = footTarget(feet[0]);
  const targetR = footTarget(feet[1]);
  const [kneeL, ankleL] = outwardIK(hipL, targetL, false, SEG.thigh, SEG.shin);
  const [kneeR, ankleR] = outwardIK(hipR, targetR, true, SEG.thigh, SEG.shin);

  let elbowR = add(shoulderR, outward(arm[0], true), SEG.upperArm);
  let handR = add(elbowR, outward(arm[1], true), SEG.forearm);
  let elbowL = add(shoulderL, outward(armL[0], false), SEG.upperArm);
  let handL = add(elbowL, outward(armL[1], false), SEG.forearm);
  if (hands) {
    [elbowL, handL] = outwardIK(shoulderL, hands, false, SEG.upperArm, SEG.forearm);
    [elbowR, handR] = outwardIK(shoulderR, hands, true, SEG.upperArm, SEG.forearm);
  }
  if (anim.gripL) [elbowL, handL] = outwardIK(shoulderL, anim.gripL, false, SEG.upperArm, SEG.forearm);
  let grips: [Pt, Pt] | null = null;
  if (anim.grip !== undefined) {
    const barY = anim.barY ?? 0;
    grips = [
      [CX - anim.grip, barY],
      [CX + anim.grip, barY],
    ];
    [elbowL, handL] = outwardIK(shoulderL, grips[0], false, SEG.upperArm, SEG.forearm);
    [elbowR, handR] = outwardIK(shoulderR, grips[1], true, SEG.upperArm, SEG.forearm);
  }

  return {
    pose, u, v, hip, hipL, hipR, shoulder, shoulderL, shoulderR, head,
    kneeL, kneeR, ankleL, ankleR, elbowL, elbowR, handL, handR,
    feet: [targetL, targetR] as [Pt, Pt],
    grips,
  };
}

export type FrontJoints = ReturnType<typeof frontJoints>;

export function heldHands(anim: FrontAnimation, j: FrontJoints): Pt[] {
  if (anim.held === 'both') return [j.handL, j.handR];
  if (anim.held === 'R') return [j.handR];
  if (anim.held === 'L') return [j.handL];
  return [];
}

export function frontShapes(anim: FrontAnimation, e: number) {
  const j = frontJoints(anim, e);
  const { pose, u, v, hip, hipL, hipR, shoulder, shoulderL, shoulderR, head, kneeL, kneeR, ankleL, ankleR, elbowL, elbowR, handL, handR } = j;
  const { scale, shrug, lift } = pose;
  const sym = FRONT_PROFILES;

  const foot = (a: Pt, right: boolean) => rrect(a[0] + (right ? -5 : -10), a[1] - 1, 15, 9 + lift, 4);
  // Seen from the head end the legs are hidden behind the body.
  const legs = anim.headEnd
    ? []
    : [symLimb(hipL, kneeL, sym.thigh, [6, 4]), symLimb(kneeL, ankleL, sym.shin, [4, 3]), symLimb(hipR, kneeR, sym.thigh, [6, 4]), symLimb(kneeR, ankleR, sym.shin, [4, 3])];
  const body = [
    ...legs,
    symLimb(hip, shoulder, sym.torso, [11, 5]),
    cap(add(shoulder, u, 4), head, 7, 6.2),
    ell(head, 10.4, 12),
    ...(anim.headEnd ? [] : [foot(ankleL, false), foot(ankleR, true)]),
  ];

  const arms = [
    circ(shoulderL, 8),
    symLimb(shoulderL, elbowL, sym.upperArm, [4, 3]),
    symLimb(elbowL, handL, sym.forearm, [3, 2]),
    circ(shoulderR, 8),
    symLimb(shoulderR, elbowR, sym.upperArm, [4, 3]),
    symLimb(elbowR, handR, sym.forearm, [3, 2]),
  ];

  // A mitten: one rounded palm with a thumb angling off the inner side.
  const mitten = (wrist: Pt, elbow: Pt, right: boolean): string[] => {
    const dx = wrist[0] - elbow[0];
    const dy = wrist[1] - elbow[1];
    const l = Math.hypot(dx, dy) || 1;
    const d: Pt = [dx / l, dy / l];
    const n: Pt = [-d[1], d[0]];
    const inner = right ? -1 : 1;
    const thumb = add(add(wrist, d, 2.5), n, -inner * 4);
    return [cap(add(wrist, d, -1), add(wrist, d, 10), 4.9, 4.1), cap(thumb, add(add(thumb, d, 4.5), n, -inner * 3.8), 1.8, 1.5)];
  };
  const hands = anim.detailHands
    ? [...mitten(handL, elbowL, false), ...mitten(handR, elbowR, true)]
    : [circ(handL, 5.4), circ(handR, 5.4)];

  const muscles: { body: Muscle[]; arm: Muscle[]; cap: Muscle[] } = { body: [], arm: [], cap: [] };
  const both = (list: Muscle[], op: number, left: string, right: string) => list.push({ d: left, op }, { d: right, op });
  const thigh = (from: Pt, to: Pt) => symLimb(from, to, [[0.06, 7, 7], [0.5, 10, 10], [0.94, 5.4, 5.4]], [2, 2]);
  /** Point `across` units along the shoulder line and `up` units up the (foreshortened) spine. */
  const torsoPoint = (across: number, up: number): Pt => add(add(shoulder, v, across), u, up);

  const addMuscle = (name: Region, op: number) => {
    switch (name) {
      case 'sideDelts':
      case 'rearDelts':
      case 'frontDelts':
        for (const s of [shoulderL, shoulderR]) {
          muscles.arm.push({ d: circ(s, 10), op });
          muscles.cap.push({ d: circ(s, 10), op }); // again over the joint cap, so deltoids have no white hole
        }
        return;
      case 'traps': {
        const low = anim.sdrop !== undefined; // the body map pulls the trap tint down off the face
        const shape: Pt[] = [
          [-28, -3], [-15, low ? 3 : 8], [-7, low ? 5 : 13], [7, low ? 5 : 13], [15, low ? 3 : 8],
          [28, -3], [17, low ? -3 : -14], [0, low ? -4 : -19], [-17, low ? -3 : -14],
        ];
        muscles.body.push({
          d: spline(shape.map((p): Pt => [shoulder[0] + v[0] * p[0] + u[0] * p[1] * scale, shoulder[1] + v[1] * p[0] + u[1] * p[1] * scale - shrug * 0.6])),
          op,
        });
        return;
      }
      case 'chest':
        for (const o of [-12.5, 12.5]) muscles.body.push({ d: circ(torsoPoint(o, -16 * scale), 10.5), op });
        return;
      case 'obliques':
      case 'lats':
        for (const o of [-1, 1]) {
          muscles.body.push({ d: strip(add(add(hip, u, 22), v, 17 * o), add(add(shoulder, u, -14), v, 20 * o), anim.back ? 8 : 5.4), op });
        }
        return;
      case 'abs':
        muscles.body.push({ d: strip(add(hip, u, 14), add(shoulder, u, -18), 8), op });
        return;
      case 'quads':
      case 'hamstrings':
        both(muscles.body, op, thigh(hipL, kneeL), thigh(hipR, kneeR));
        return;
      case 'adductors':
        both(
          muscles.body,
          op,
          symLimb(hipL, kneeL, [[0.04, -2, 11], [0.5, -2, 11.5], [0.9, -1, 7.5]], [2, 2]),
          symLimb(hipR, kneeR, [[0.04, 11, -2], [0.5, 11.5, -2], [0.9, 7.5, -1]], [2, 2]),
        );
        return;
      case 'glutes':
        for (const o of [-10.5, 10.5]) muscles.body.push({ d: circ([hip[0] + o, hip[1] + 9], 11.5), op });
        return;
      case 'upperBack': {
        const shape: Pt[] = [[-13, -4], [0, -1], [13, -4], [15, -22], [0, -31], [-15, -22]];
        muscles.body.push({ d: spline(shape.map((p) => torsoPoint(p[0], p[1] * scale))), op });
        return;
      }
      case 'lowerBack':
        for (const o of [-1, 1]) muscles.body.push({ d: strip(add(add(hip, u, 6), v, 7 * o), add(add(hip, u, 34), v, 8 * o), 4.6), op });
        return;
      case 'calves': {
        const calf: Profile = [[0.08, 5, 5], [0.32, 8.2, 8.2], [0.7, 4.8, 4.8]];
        both(muscles.body, op, symLimb(kneeL, ankleL, calf, [2, 2]), symLimb(kneeR, ankleR, calf, [2, 2]));
        return;
      }
      case 'triceps':
      case 'biceps': {
        const upper: Profile = [[0.1, 7, 7], [0.5, 8, 8], [0.9, 5.4, 5.4]];
        both(muscles.arm, op, symLimb(shoulderL, elbowL, upper, [2, 2]), symLimb(shoulderR, elbowR, upper, [2, 2]));
        return;
      }
      case 'forearms': {
        const lower: Profile = [[0.08, 11, 11], [0.9, 11, 11]];
        both(muscles.arm, op, symLimb(elbowL, handL, lower, [2, 1]), symLimb(elbowR, handR, lower, [2, 1]));
        return;
      }
    }
  };
  anim.primary.forEach((r) => addMuscle(r, 1));
  (anim.secondary ?? []).forEach((r) => addMuscle(r, 0.45));

  const [hx, hy] = head;
  return {
    joints: j,
    body,
    arms,
    hands,
    muscles,
    capClip: [circ(shoulderL, 8), circ(shoulderR, 8)],
    armClip: [arms[1], arms[2], arms[4], arms[5], circ(shoulderL, 9), circ(shoulderR, 9)],
    // From behind the head shows hair only.
    hairBack: `M${f([hx - 10.4, hy])}A10.4 12 0 1 1 ${f([hx + 10.4, hy])}A10.4 12 0 1 1 ${f([hx - 10.4, hy])}Z`,
    hairFront: `M${f([hx - 10.4, hy - 2])}A10.4 12 0 0 1 ${f([hx + 10.4, hy - 2])}Q${f([hx, hy - 8.5])} ${f([hx - 10.4, hy - 2])}Z`,
    eyes: [[hx - 3.8, hy + 1.5], [hx + 3.8, hy + 1.5]] as Pt[],
    mouth: [[hx - 2.6, hy + 7], [hx + 2.6, hy + 7]] as [Pt, Pt],
  };
}

export function frontFrame(anim: FrontAnimation, e: number, uid: string): FigNode[] {
  const s = frontShapes(anim, e);
  const view = anim.view;
  const out: FigNode[] = [];

  if (view.ground) {
    out.push(groundLine(view), groundShadow(CX + (s.joints.hip[0] - CX) * 0.5, 46));
  }
  // Everything else may be tilted as one piece (side plank); the ground stays level.
  const fig: FigNode[] = [];
  const outer = out;
  if (anim.mat) {
    fig.push(el('path', { d: rrect(MAT.x0, MAT.y0, MAT.x1 - MAT.x0, MAT.y1 - MAT.y0, 8), fill: 'none', stroke: PROP, 'stroke-width': 2 }, undefined, 'mat'));
  }
  if (anim.frame !== undefined) fig.push(line([anim.frame, -80], [anim.frame, 250], 5, PROP, 'frame'));
  const bench = anim.headEnd?.bench;
  if (bench !== undefined) {
    const floor = anim.headEnd!.floor;
    fig.push(
      line([CX - 20, bench + 6], [CX - 20, floor], 4, PROP, 'bench'),
      line([CX + 20, bench + 6], [CX + 20, floor], 4, PROP, 'bench'),
      el('path', { d: rrect(CX - 32, bench, 64, 9, 3.5), fill: SURFACE, stroke: PROP, 'stroke-width': 3, 'stroke-linejoin': 'round' }, undefined, 'bench'),
    );
  }
  if (anim.grip !== undefined) {
    const x0 = CX - anim.grip - 34;
    const x1 = CX + anim.grip + 34;
    const y = anim.barY ?? 0;
    fig.push(line([x0, y], [x1, y], 5, PROP, 'bar'), line([x0, y], [x0, -80], 4, PROP, 'post'), line([x1, y], [x1, -80], 4, PROP, 'post'));
  }

  fig.push(...silhouette(s.body, BODY, 5, SURFACE, 'body'));
  const bodyClip = `fb${uid}`;
  const capClip = `fc${uid}`;
  const armClip = `fa${uid}`;
  fig.push(el('defs', {}, [clip(bodyClip, s.body), clip(capClip, s.capClip), clip(armClip, s.armClip)]));
  const pulse = anim.still ? 1 : pulseAt(e);
  fig.push(overlay(bodyClip, s.muscles.body, pulse));

  if (anim.back) {
    fig.push(el('path', { d: s.hairBack, fill: BODY }));
  } else {
    fig.push(el('path', { d: s.hairFront, fill: BODY }));
    fig.push(...s.eyes.map((p) => dot(p, 1.2, { fill: BODY })));
    fig.push(line(s.mouth[0], s.mouth[1], 1.2, BODY));
  }

  if (anim.held === 'vert') {
    const { handL, handR } = s.joints;
    const c: Pt = [(handL[0] + handR[0]) / 2, (handL[1] + handR[1]) / 2];
    fig.push(...weightBlock(c[0] - 10, c[1] - 10));
    fig.push(line([c[0], c[1] + 1], [c[0], c[1] + 12], 5, BODY, 'vert'));
    fig.push(...weightBlock(c[0] - 10, c[1] + 11));
  }

  fig.push(...silhouette(s.arms, BODY, 3.6, SURFACE, 'arm'));
  fig.push(overlay(armClip, s.muscles.arm, pulse));
  fig.push(...silhouette(s.hands, BODY, anim.detailHands ? 3 : 3.6, SURFACE, 'fist'));
  fig.push(overlay(capClip, s.muscles.cap, pulse));
  for (const hand of heldHands(anim, s.joints)) fig.push(...weightFace(hand, 13, 5.2));

  const deg = tiltAt(anim, e);
  if (anim.tilt) outer.push(el('g', { transform: `rotate(${deg.toFixed(2)} ${anim.tilt.at[0]} ${anim.tilt.at[1]})` }, fig, 'tilt'));
  else outer.push(...fig);

  return [el('g', { transform: `translate(${view.tx},${view.ty}) scale(${view.s})` }, out)];
}
