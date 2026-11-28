/** The spec's automated checks for illustrated figures, sampling 21 frames. Pure; run by `npm run check:figures`. */
import { EXERCISE_BY_ID } from '../data/exercises';
import { ANIMATIONS } from './exercises';
import { CX, MAT, frontFrame, frontJoints, heldHands, tiltPoint } from './frontScene';
import { flatten } from './nodes';
import { FAR_OFFSET, WALL_TOP, barPoints, shoePoints, sideFrame } from './sideScene';
import { GROUND_Y, SAFE, SEG, solve, solveRaw } from './skeleton';
import { ease } from './timeline';
import type { Angles, ExerciseAnimation, FrontAnimation, Pt, SideAnimation } from './types';

const SAMPLES = 21;
const IK_REACH = 71.9;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (a: Pt, b: Pt, tolerance = 0.5) => Math.abs(a[0] - b[0]) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance;
/** Sampled evenly in time, so the frames are the eased ones the animation actually shows. */
const samples = () => Array.from({ length: SAMPLES }, (_, i) => ease(i / (SAMPLES - 1)));

interface Disc {
  at: Pt;
  r: number;
}
const disc = (at: Pt, r = 0): Disc => ({ at, r });

/** Points on the drawn shoe. Its path mixes lines and curves, so control points are not on the outline. */
function shoeOutline(ankle: Pt, deg: number): Pt[] {
  const P = shoePoints(ankle, deg);
  const curve = (a: Pt, c: Pt, b: Pt): Pt[] =>
    [0, 0.25, 0.5, 0.75, 1].map((t) => [
      (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
      (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
    ]);
  return [...curve(P[1], P[2], P[3]), P[4], ...curve(P[5], P[6], P[7]), ...curve(P[7], P[8], P[9]), ...curve(P[10], P[11], P[12]), P[0]];
}

/** Body and held-weight extents of one frame, in figure space (before the fit transform). */
export function extents(anim: ExerciseAnimation, e: number): Disc[] {
  if (anim.front) {
    const j = frontJoints(anim, e);
    const out = [
      disc(j.hip, 22), disc(j.shoulder, 6), disc(j.head, 12), disc(j.shoulderL, 8), disc(j.shoulderR, 8),
      disc(j.elbowL, 5), disc(j.elbowR, 5), disc(j.handL, 5.4), disc(j.handR, 5.4),
    ];
    if (!anim.headEnd) {
      out.push(disc(j.kneeL, 6), disc(j.kneeR, 6));
      // Shoes: the rounded rectangles under the ankles.
      for (const [a, x] of [[j.ankleL, -10], [j.ankleR, -5]] as const) {
        const top = a[1] - 1;
        const bottom = top + 9 + j.pose.lift;
        out.push(disc([a[0] + x, top]), disc([a[0] + x + 15, bottom]), disc([a[0] + x, bottom]), disc([a[0] + x + 15, top]));
      }
    }
    if (anim.frame !== undefined) out.push(disc([anim.frame, 250], 0));
    if (anim.mat) out.push(disc([MAT.x0, MAT.y0], 1), disc([MAT.x1, MAT.y1], 1));
    if (anim.headEnd?.bench !== undefined) out.push(disc([CX - 32, anim.headEnd.bench]), disc([CX + 32, anim.headEnd.bench]));
    for (const hand of heldHands(anim, j)) out.push(disc(hand, 13));
    if (anim.held === 'vert') {
      const c: Pt = [(j.handL[0] + j.handR[0]) / 2, (j.handL[1] + j.handR[1]) / 2];
      out.push(disc([c[0] - 10, c[1] - 10]), disc([c[0] + 10, c[1] + 22]));
    }
    if (anim.grip !== undefined) {
      const y = anim.barY ?? 0;
      out.push(disc([CX - anim.grip - 34, y], 2.5), disc([CX + anim.grip + 34, y], 2.5));
    }
    return anim.tilt ? out.map((d) => disc(tiltPoint(anim, e, d.at), d.r)) : out;
  }

  const s = solve(anim, e);
  const P = s.joints;
  const out = [
    disc(P.hip, 9), disc(P.knee, 6), disc(P.ankle, 4), disc(P.shoulder, 7), disc(P.head, 10.4),
    disc(P.elbow, 4), disc(s.fist, anim.hand === 'flat' ? 3.4 : 4.7),
    ...shoeOutline(P.ankle, s.foot).map((p) => disc(p)),
  ];
  if (s.far) {
    // Far-side limbs are drawn offset up and back.
    const drawn = (p: Pt): Pt => [p[0] + FAR_OFFSET[0], p[1] + FAR_OFFSET[1]];
    out.push(disc(drawn(s.far.knee), 6), disc(drawn(s.far.ankle), 4), ...shoeOutline(s.far.ankle, s.far.foot).map((p) => disc(drawn(p))));
  }
  if (s.farArm) {
    const drawn = (p: Pt): Pt => [p[0] + FAR_OFFSET[0], p[1] + FAR_OFFSET[1]];
    out.push(disc(drawn(s.farArm.elbow), 4), disc(drawn(s.farArm.hand), anim.farHeld && anim.held?.type === 'plate' ? anim.held.r : 4.7));
  }
  if (anim.wall !== undefined) out.push(disc([anim.wall, WALL_TOP], 2), disc([anim.wall, GROUND_Y]));
  if (anim.bench) {
    const b = anim.bench;
    out.push(disc([b.x0 - 1.5, b.top - 1.5]), disc([b.x1 + 1.5, b.top - 1.5]), disc([b.x0 + 12, GROUND_Y]), disc([b.x1 - 12, GROUND_Y]));
  }
  if (anim.held?.type === 'plate') {
    const { r, off } = anim.held;
    out.push(disc(s.fist, r), disc([s.fist[0] - off[0], s.fist[1] - off[1]], r));
  }
  if (anim.held?.type === 'vert') {
    const x = P.hand[0] + 2;
    out.push(disc([x - 10, P.hand[1] - 8]), disc([x + 10, P.hand[1] + 33]));
  }
  if (anim.props?.includes('pullUpBar')) {
    const bar = barPoints(anim.pin.at);
    out.push(disc(bar.near, 2.25), disc(bar.far, 2.25));
  }
  return out;
}

/** The tree shape, which must not change between frames or attribute patching would hit the wrong elements. */
function shape(anim: ExerciseAnimation, e: number): string {
  const nodes = anim.front ? frontFrame(anim, e, 'check') : sideFrame(anim, e, 'check');
  return flatten(nodes).map((n) => n.tag).join(',');
}

function checkLengths(anim: ExerciseAnimation, e: number): string[] {
  const pairs: [string, Pt, Pt, number][] = [];
  if (anim.front) {
    const j = frontJoints(anim, e);
    for (const [side, hip, knee, ankle, shoulder, elbow, hand] of [
      ['L', j.hipL, j.kneeL, j.ankleL, j.shoulderL, j.elbowL, j.handL],
      ['R', j.hipR, j.kneeR, j.ankleR, j.shoulderR, j.elbowR, j.handR],
    ] as const) {
      pairs.push(
        [`thigh${side}`, hip, knee, SEG.thigh],
        [`shin${side}`, knee, ankle, SEG.shin],
        [`upperArm${side}`, shoulder, elbow, SEG.upperArm],
        [`forearm${side}`, elbow, hand, SEG.forearm],
      );
    }
    // The front-view torso is foreshortened on purpose (`scale`), so it is held to that length.
    pairs.push(['torso', j.hip, j.shoulder, SEG.torso * Math.abs(j.pose.scale)]);
  } else {
    const solved = solve(anim, e);
    const P = solved.joints;
    if (solved.farArm) {
      pairs.push(['far upperArm', P.shoulder, solved.farArm.elbow, SEG.upperArm], ['far forearm', solved.farArm.elbow, solved.farArm.hand, SEG.forearm]);
    }
    pairs.push(
      ['thigh', P.hip, P.knee, SEG.thigh],
      ['shin', P.knee, P.ankle, SEG.shin],
      ['torso', P.hip, P.shoulder, SEG.torso],
      ['neck', P.shoulder, P.head, SEG.neck],
      ['upperArm', P.shoulder, P.elbow, SEG.upperArm],
      ['forearm', P.elbow, P.hand, SEG.forearm],
    );
  }
  return pairs.filter(([, a, b, want]) => Math.abs(dist(a, b) - want) > 0.01).map(([name]) => `${name} length changed`);
}

/** Pins, planted feet, bar grips and floor contact. */
function checkContacts(anim: ExerciseAnimation, e: number): string[] {
  const errors: string[] = [];
  if (anim.front) {
    const j = frontJoints(anim, e);
    if (anim.hang === undefined && !anim.headEnd) {
      if (!near(j.ankleL, j.feet[0]) || !near(j.ankleR, j.feet[1])) errors.push('a planted foot left its spot (leg out of reach)');
    }
    if (j.grips && (!near(j.handL, j.grips[0]) || !near(j.handR, j.grips[1]))) errors.push('a hand left the bar');
    return errors;
  }
  const s = solve(anim, e);
  if (!near(s.joints[anim.pin.joint], s.anchor) && !(anim.ik && anim.pin.joint === 'hand')) errors.push(`pinned ${anim.pin.joint} drifted`);
  if (anim.ik) {
    // The IK reach clamp never engages.
    if (dist(s.joints.shoulder, anim.ik.hand) >= IK_REACH) errors.push('shoulder is out of the arm’s reach');
  }
  if (anim.ik && anim.hand === 'flat') {
    // Floor exercises (push-up): toe and hands stay on the floor.
    const toe = Math.max(...shoePoints(s.joints.ankle, s.foot).map((p) => p[1]));
    const hand = s.joints.hand[1] + 3.4;
    if (Math.abs(toe - GROUND_Y) > 1.5) errors.push(`toe is ${(toe - GROUND_Y).toFixed(1)} off the ground`);
    if (Math.abs(hand - GROUND_Y) > 1.5) errors.push(`hand is ${(hand - GROUND_Y).toFixed(1)} off the ground`);
  }
  return errors;
}

/** Near weights draw over the fist; the goblet dumbbell draws under the arm. */
function checkLayers(anim: ExerciseAnimation): string[] {
  const nodes = flatten(anim.front ? frontFrame(anim, 0, 'check') : sideFrame(anim, 0, 'check'));
  const first = (part: string) => nodes.findIndex((n) => n.part === part);
  const last = (part: string) => nodes.map((n) => n.part).lastIndexOf(part);
  const errors: string[] = [];
  if (anim.held && anim.held !== 'vert' && !(typeof anim.held === 'object' && anim.held.type === 'vert')) {
    if (first('plate') < 0 || first('plate') < Math.max(last('fist'), last('finger'))) errors.push('the near weight must draw over the fist');
  }
  const goblet = anim.held === 'vert' || (typeof anim.held === 'object' && anim.held.type === 'vert');
  if (goblet && (first('vert') < 0 || last('vert') > first('arm'))) errors.push('the goblet dumbbell must draw under the arm');
  return errors;
}

const ANGLE_KEYS: (keyof Angles)[] = ['thigh', 'shin', 'torso', 'neck', 'upperArm', 'forearm'];

/** Angles interpolate as plain numbers, so no step may cross 180°. */
function checkSwings(anim: SideAnimation | FrontAnimation): string[] {
  const swings: [string, number][] = [];
  if (anim.front) {
    const poses = anim.via ? [anim.start, anim.via, anim.end] : [anim.start, anim.end];
    for (let i = 1; i < poses.length; i++) {
      const [a, b] = [poses[i - 1], poses[i]];
      swings.push(['lean', b.lean - a.lean], ['upper arm', b.arm[0] - a.arm[0]], ['forearm', b.arm[1] - a.arm[1]]);
      if (a.armL || b.armL) {
        const [la, lb] = [a.armL ?? a.arm, b.armL ?? b.arm];
        swings.push(['left upper arm', lb[0] - la[0]], ['left forearm', lb[1] - la[1]]);
      }
    }
  } else {
    const poses = anim.via ? [anim.start, anim.via, anim.end] : [anim.start, anim.end];
    for (let i = 1; i < poses.length; i++) for (const k of ANGLE_KEYS) swings.push([k, poses[i][k] - poses[i - 1][k]]);
    // Independently posed far limbs interpolate the same way.
    const chain = <T extends object>(limb: { start: T; via?: T; end: T } | undefined, keys: (keyof T & string)[], label: string) => {
      if (!limb) return;
      const ps = limb.via ? [limb.start, limb.via, limb.end] : [limb.start, limb.end];
      for (let i = 1; i < ps.length; i++) for (const k of keys) swings.push([`${label} ${k}`, Number(ps[i][k]) - Number(ps[i - 1][k])]);
    };
    chain(anim.far, ['thigh', 'shin'], 'far');
    chain(anim.farArm, ['upperArm', 'forearm'], 'far');
  }
  return swings.filter(([, d]) => Math.abs(d) >= 180).map(([k, d]) => `${k} swings ${Math.abs(d).toFixed(0)}° (add a via pose)`);
}

export function checkAnimation(anim: ExerciseAnimation, plannerIds: Set<string>): string[] {
  const errors = new Set<string>();
  const baseShape = shape(anim, 0);
  const { s, tx, ty, ground } = anim.view;

  for (const e of samples()) {
    for (const msg of [...checkLengths(anim, e), ...checkContacts(anim, e)]) errors.add(msg);
    if (shape(anim, e) !== baseShape) errors.add('the element tree changes shape between frames');
    for (const { at, r } of extents(anim, e)) {
      const x = tx + at[0] * s;
      const y = ty + at[1] * s;
      const rr = r * s;
      if (x - rr < SAFE.x0 || x + rr > SAFE.x1 || y - rr < SAFE.y0 || y + rr > SAFE.y1) {
        errors.add(`outside the safe area near (${x.toFixed(0)}, ${y.toFixed(0)}) after the fit transform`);
      }
      // The ground line lives inside the fit group, so it is checked in figure space. Hanging figures have none.
      if (ground && at[1] + r > GROUND_Y + 0.5) errors.add(`goes below the ground line (bottom ${(at[1] + r).toFixed(1)})`);
    }
  }

  for (const msg of [...checkLayers(anim), ...checkSwings(anim)]) errors.add(msg);
  if (!anim.alt.trim()) errors.add('empty alt text');
  if (anim.primary.length < 1) errors.add('no primary muscle region');
  if (!plannerIds.has(anim.id)) errors.add('id is not in the planner exercise list');
  return [...errors].map((msg) => `${anim.id}: ${msg}`);
}

/** The approved deadlift prototype locks the solver math. */
export function checkGolden(): string[] {
  const poses: [string, Angles, Pt, Pt][] = [
    ['start', { thigh: 16.3, shin: 106.1, torso: -6.3, neck: -33.7, upperArm: 99.5, forearm: 99.5 }, [41.7, 165.9], [103.5, 228.8]],
    ['end', { thigh: 89.1, shin: 92.8, torso: -93.05, neck: -84.3, upperArm: 80.3, forearm: 80.3 }, [90.0, 116.1], [98.3, 113.2]],
  ];
  return poses.flatMap(([label, angles, wantHip, wantHand]) => {
    const raw = solveRaw(angles);
    const shift = (p: Pt): Pt => [p[0] + 88 - raw.ankle[0], p[1] + 244 - raw.ankle[1]];
    const out: string[] = [];
    if (!near(shift(raw.hip), wantHip)) out.push(`golden ${label} hip: got ${shift(raw.hip)}`);
    if (!near(shift(raw.hand), wantHand)) out.push(`golden ${label} hand: got ${shift(raw.hand)}`);
    return out;
  });
}

export function checkAll(): string[] {
  const ids = new Set(Object.keys(EXERCISE_BY_ID));
  const seen = new Set<string>();
  const errors = checkGolden();
  for (const anim of ANIMATIONS) {
    if (seen.has(anim.id)) errors.push(`${anim.id}: duplicate figure`);
    seen.add(anim.id);
    errors.push(...checkAnimation(anim, ids));
  }
  return errors;
}
