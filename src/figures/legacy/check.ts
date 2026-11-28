import { EXERCISE_BY_ID } from '../../data/exercises';
import { ANIMATIONS } from './exercises';
import {
  GROUND_Y,
  HAND_R,
  SAFE,
  SEG,
  frameAt,
  framePoints,
  getLayout,
  pinTarget,
  propPoints,
  sampleFrames,
  solve,
  viaAngles,
} from './skeleton';
import {
  FRONT,
  frontPinTarget,
  frontPoints,
  frontPropPoints,
  getFrontLayout,
  sampleFrontFrames,
  viaList,
} from './frontSkeleton';
import { isFront, type Angles, type AnyAnimation, type ExerciseAnimation, type FrontAnimation, type FrontPose, type Pt, type Region } from './types';

const SAMPLES = 21;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Spec §Validation for one exercise, either kind of figure. Returns human-readable failures. */
export function checkAnimation(anim: AnyAnimation, plannerIds: Set<string>): string[] {
  return isFront(anim) ? checkFront(anim, plannerIds) : checkSide(anim, plannerIds);
}

/** Regions that read correctly only from the front, or only from behind. Both views show deltoids' sides, calves and forearms. */
const FRONT_ONLY: Region[] = ['chest', 'abs', 'quads', 'biceps', 'frontDelts'];
const REAR_ONLY: Region[] = ['glutes', 'hamstrings', 'lowerBack', 'rearDelts', 'lats', 'triceps', 'upperBack'];

function flatten(p: FrontPose): Record<string, number> {
  return {
    torso: p.torso,
    neck: p.neck,
    'armL.upperArm': p.armL.upperArm,
    'armL.forearm': p.armL.forearm,
    'armR.upperArm': p.armR.upperArm,
    'armR.forearm': p.armR.forearm,
    'legL.thigh': p.legL.thigh,
    'legL.shin': p.legL.shin,
    'legR.thigh': p.legR.thigh,
    'legR.shin': p.legR.shin,
  };
}

function checkFront(anim: FrontAnimation, plannerIds: Set<string>): string[] {
  const errors: string[] = [];
  const fail = (msg: string) => errors.push(`${anim.id}: ${msg}`);
  const { scale } = getFrontLayout(anim);
  const frames = sampleFrontFrames(anim, SAMPLES);

  if (scale < 0.7) fail(`fit scale ${scale} is too small: a pose or in-between frame leaves the canvas or the floor`);

  // 1. Segment lengths stay constant (at the exercise's fit scale).
  const want = (len: number) => len * scale;
  frames.forEach((f, i) => {
    const p = f.pts;
    const checks: [string, Pt, Pt, number][] = [
      ['thighL', p.hipL, p.kneeL, want(SEG.thigh)],
      ['thighR', p.hipR, p.kneeR, want(SEG.thigh)],
      ['shinL', p.kneeL, p.ankleL, want(SEG.shin)],
      ['shinR', p.kneeR, p.ankleR, want(SEG.shin)],
      ['upperArmL', p.shoulderL, p.elbowL, want(SEG.upperArm)],
      ['upperArmR', p.shoulderR, p.elbowR, want(SEG.upperArm)],
      ['forearmL', p.elbowL, p.handL, want(SEG.forearm)],
      ['forearmR', p.elbowR, p.handR, want(SEG.forearm)],
      ['shoulders', p.shoulderL, p.shoulderR, want(FRONT.shoulderHalf * 2)],
      ['hips', p.hipL, p.hipR, want(FRONT.hipHalf * 2)],
    ];
    for (const [name, a, b, w] of checks) {
      const d = Math.abs(dist(a, b) - w);
      if (d > 0.01) fail(`${name} length off by ${d.toFixed(3)} at frame ${i}`);
    }
  });

  // 2 + 3. Inside the safe area, nothing below the ground line.
  const flagged = new Set<string>();
  frames.forEach((f, i) => {
    for (const q of frontPoints(anim, f)) {
      if (q.x - q.r < SAFE.x0 || q.x + q.r > SAFE.x1 || q.y - q.r < SAFE.y0 || q.y + q.r > SAFE.y1) {
        if (!flagged.has('safe')) fail(`outside safe area at frame ${i} (${q.x.toFixed(1)}, ${q.y.toFixed(1)}, r${q.r})`);
        flagged.add('safe');
      }
      if (q.y + q.r > GROUND_Y + 0.5) {
        if (!flagged.has('ground')) fail(`below the ground line at frame ${i} (bottom ${(q.y + q.r).toFixed(1)})`);
        flagged.add('ground');
      }
    }
  });
  for (const prop of frontPropPoints(anim)) {
    const [top] = prop.pts;
    if (top[0] < SAFE.x0 || top[0] > SAFE.x1) fail(`${prop.kind} outside safe area`);
  }
  const target = frontPinTarget(anim);
  frames.forEach((f, i) => {
    const p = f.pts[target.joint];
    if (Math.abs(p[0] - target.at[0]) > 0.5 || Math.abs(p[1] - target.at[1]) > 0.5) fail(`pinned ${target.joint} drifted at frame ${i}`);
  });

  // 5. Interpolation never needs to cross 180°.
  const poses = [anim.start, ...viaList(anim), anim.end];
  for (let k = 0; k + 1 < poses.length; k++) {
    const a = flatten(poses[k]);
    const b = flatten(poses[k + 1]);
    for (const key of Object.keys(a)) {
      const d = Math.abs(b[key] - a[key]);
      if (d >= 180) fail(`${key} swings ${d.toFixed(0)}° (add a via pose)`);
    }
  }

  // 6. Muscle tints sit on the side of the body this view shows.
  const wrong = anim.view === 'front' ? REAR_ONLY : FRONT_ONLY;
  for (const r of [...anim.primary, ...(anim.secondary ?? [])]) {
    if (wrong.includes(r)) fail(`${r} is not visible from the ${anim.view}`);
  }

  // 7. Metadata.
  if (!anim.alt.trim()) fail('empty alt text');
  if (anim.primary.length < 1) fail('no primary muscle region');
  if (!plannerIds.has(anim.id)) fail('id is not in the planner exercise list');
  return errors;
}

/** Spec §Validation, checks 1–5 and 7 for one side-view exercise. */
function checkSide(anim: ExerciseAnimation, plannerIds: Set<string>): string[] {
  const errors: string[] = [];
  const fail = (msg: string) => errors.push(`${anim.id}: ${msg}`);
  const { scale } = getLayout(anim);
  const frames = sampleFrames(anim, SAMPLES);

  // Auto-fit is for tall poses (about 0.8x). A much smaller scale means a pose that dips below the floor or off the canvas.
  if (scale < 0.7) fail(`fit scale ${scale} is too small: a pose or in-between frame leaves the canvas or the floor`);

  // 1. Segment lengths stay constant (at the exercise's fit scale).
  const lengths: [string, (f: (typeof frames)[number]) => number, number][] = [
    ['thigh', (f) => dist(f.pts.hip, f.pts.knee), SEG.thigh],
    ['shin', (f) => dist(f.pts.knee, f.pts.ankle), SEG.shin],
    ['torso', (f) => dist(f.pts.hip, f.pts.shoulder), SEG.torso],
    ['neck', (f) => dist(f.pts.shoulder, f.pts.head), SEG.neck],
    ['upperArm', (f) => dist(f.pts.shoulder, f.pts.elbow), SEG.upperArm],
    ['forearm', (f) => dist(f.pts.elbow, f.pts.hand), SEG.forearm],
    ['foot', (f) => dist(f.pts.heel, f.pts.toe), SEG.halfFoot * 2],
  ];
  frames.forEach((f, i) => {
    for (const [name, len, base] of lengths) {
      const d = Math.abs(len(f) - base * scale);
      if (d > 0.01) fail(`${name} length off by ${d.toFixed(3)} at frame ${i}`);
    }
  });

  // 2 + 3. Inside the safe area, nothing below the ground line.
  const flagged = new Set<string>();
  frames.forEach((f, i) => {
    for (const q of framePoints(anim, f, scale)) {
      if (q.x - q.r < SAFE.x0 || q.x + q.r > SAFE.x1 || q.y - q.r < SAFE.y0 || q.y + q.r > SAFE.y1) {
        if (!flagged.has('safe')) fail(`outside safe area at frame ${i} (${q.x.toFixed(1)}, ${q.y.toFixed(1)}, r${q.r})`);
        flagged.add('safe');
      }
      if (q.y + q.r > GROUND_Y + 0.5) {
        if (!flagged.has('ground')) fail(`below the ground line at frame ${i} (bottom ${(q.y + q.r).toFixed(1)})`);
        flagged.add('ground');
      }
    }
  });
  for (const prop of propPoints(anim)) {
    for (const [x, y] of prop.pts) {
      if (x < SAFE.x0 || x > SAFE.x1 || y < SAFE.y0 || y > SAFE.y1) fail(`${prop.kind} outside safe area`);
    }
  }
  const target = pinTarget(anim);
  frames.forEach((f, i) => {
    const p = f.pts[target.joint];
    if (Math.abs(p[0] - target.at[0]) > 0.5 || Math.abs(p[1] - target.at[1]) > 0.5) fail(`pinned ${target.joint} drifted at frame ${i}`);
  });

  // 4. Floor exercises: hands and toes both on the ground at the start and end poses.
  if (anim.pin.joint === 'hand' && anim.pin.at[1] > 200) {
    for (const [label, f] of [['start', frameAt(anim, 0)], ['end', frameAt(anim, 1)]] as const) {
      const handBottom = f.pts.hand[1] + HAND_R;
      const toeBottom = f.pts.toe[1] + 4;
      if (Math.abs(handBottom - GROUND_Y) > 1.5) fail(`hand ${(handBottom - GROUND_Y).toFixed(1)} off the ground at ${label}`);
      if (!anim.freeFoot && Math.abs(toeBottom - GROUND_Y) > 1.5) fail(`toe ${(toeBottom - GROUND_Y).toFixed(1)} off the ground at ${label}`);
    }
  }

  // 5. Interpolation never needs to cross 180°.
  const keys = ['thigh', 'shin', 'torso', 'neck', 'upperArm', 'forearm'] as const;
  const chain = [anim.start, ...viaAngles(anim), anim.end];
  const legs: [Angles, Angles][] = chain.slice(1).map((p, i) => [chain[i], p]);
  for (const [a, b] of legs) {
    for (const k of [...keys, 'foot'] as const) {
      const d = Math.abs((b[k] ?? 0) - (a[k] ?? 0));
      if (d >= 180) fail(`${k} swings ${d.toFixed(0)}° (add a via pose)`);
    }
  }

  // 7. Metadata.
  if (!anim.alt.trim()) fail('empty alt text');
  if (anim.primary.length < 1) fail('no primary muscle region');
  if (!plannerIds.has(anim.id)) fail('id is not in the planner exercise list');
  return errors;
}

/** Spec §Animation data format: the approved deadlift prototype locks the solver math. */
export const DEADLIFT_GOLDEN: { start: Angles; end: Angles } = {
  start: { thigh: 16.3, shin: 106.1, torso: -6.3, neck: -33.7, upperArm: 99.5, forearm: 99.5 },
  end: { thigh: 89.1, shin: 92.8, torso: -93.05, neck: -84.3, upperArm: 80.3, forearm: 80.3 },
};

export function checkGolden(): string[] {
  const errors: string[] = [];
  const pinAt = (a: Angles): Record<'hip' | 'hand', Pt> => {
    const s = solve(a);
    const dx = 88 - s.ankle[0];
    const dy = 244 - s.ankle[1];
    return { hip: [s.hip[0] + dx, s.hip[1] + dy], hand: [s.hand[0] + dx, s.hand[1] + dy] };
  };
  const expect = (label: string, got: Pt, want: Pt) => {
    if (Math.abs(got[0] - want[0]) > 0.5 || Math.abs(got[1] - want[1]) > 0.5) {
      errors.push(`golden ${label}: got (${got[0].toFixed(1)}, ${got[1].toFixed(1)}), want (${want[0]}, ${want[1]})`);
    }
  };
  const s = pinAt(DEADLIFT_GOLDEN.start);
  const e = pinAt(DEADLIFT_GOLDEN.end);
  expect('start hip', s.hip, [41.7, 165.9]);
  expect('start hand', s.hand, [103.5, 228.8]);
  expect('end hip', e.hip, [90.0, 116.1]);
  expect('end hand', e.hand, [98.3, 113.2]);
  return errors;
}

export function checkAll(): string[] {
  const ids = new Set(Object.keys(EXERCISE_BY_ID));
  const seen = new Set<string>();
  const errors = [...checkGolden()];
  for (const anim of ANIMATIONS) {
    if (seen.has(anim.id)) errors.push(`${anim.id}: duplicate animation entry`);
    seen.add(anim.id);
    errors.push(...checkAnimation(anim, ids));
  }
  return errors;
}
