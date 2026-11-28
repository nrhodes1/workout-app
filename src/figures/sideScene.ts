/** The illustrated side view (`shapes` and `frame` in SPECS/figures-reference.html). Pure. */
import { R, add, cap, circ, f, limb, rotPts, rrect } from './geometry';
import { el, type FigNode } from './nodes';
import { ACCENT, BODY, FAR, PROP, SURFACE, clip, dot, groundLine, groundShadow, line, overlay, pulseAt, silhouette, weightBlock, weightFace, type Muscle } from './paint';
import { PROFILES, REGIONS, type SegmentName } from './regions';
import { GROUND_Y, solve } from './skeleton';
import type { Bench, Pt, SideAnimation, SideRegion } from './types';

const SHOE: Pt[] = [[-7, -4], [-12, 1], [-13.5, 3], [-13, 5.5], [-12.5, 6], [15, 6], [19, 6], [18.5, 3], [18, 0], [13, -1], [5, -3], [0, -4.5], [-7, -4]];
const SOLE: Pt[] = [[-13, 4], [18.6, 4], [18.2, 6.4], [-12.8, 6.4]];

/** Far-side limbs are a copy drawn slightly up and back. */
export const FAR_OFFSET: Pt = [-4, -1];

export const shoePoints = (ankle: Pt, deg: number) => rotPts(ankle, deg, SHOE);

function shoeD(ankle: Pt, deg: number): string {
  const P = shoePoints(ankle, deg).map(f);
  return `M${P[0]}L${P[1]}Q${P[2]} ${P[3]}L${P[4]}L${P[5]}Q${P[6]} ${P[7]}Q${P[8]} ${P[9]}L${P[10]}Q${P[11]} ${P[12]}Z`;
}

function soleD(ankle: Pt, deg: number): string {
  const P = rotPts(ankle, deg, SOLE).map(f);
  return `M${P[0]}L${P[1]}L${P[2]}L${P[3]}Z`;
}

/** Front vector for segments that hang in a neutral stance (limbs). */
const hangFront = (deg: number): Pt => [Math.sin(deg * R), -Math.cos(deg * R)];
/** Front vector for segments that rise (torso, neck). */
const riseFront = (deg: number): Pt => [-Math.sin(deg * R), Math.cos(deg * R)];

export function sideShapes(anim: SideAnimation, e: number) {
  const solved = solve(anim, e);
  const { joints: P, angles: a, foot } = solved;
  const fThigh = hangFront(a.thigh);
  const fShin = hangFront(a.shin);
  const fTorso = riseFront(a.torso);
  const fUpper = hangFront(a.upperArm);
  const fFore = hangFront(a.forearm);
  // The fist follows the wrist bend; the forearm itself still ends at the hand joint.
  const F = solved.fist;
  const alongFore: Pt = [Math.cos(solved.fistDeg * R), Math.sin(solved.fistDeg * R)];
  const fFist = hangFront(solved.fistDeg);

  // Glute: behind the hip, away from the thigh and torso fronts.
  let gd: Pt = [-fThigh[0] - fTorso[0], -fThigh[1] - fTorso[1]];
  const gl = Math.hypot(gd[0], gd[1]) || 1;
  gd = [gd[0] / gl, gd[1] / gl];
  const glute = add(P.hip, gd, 3.5);

  // The face leans with the neck unless a lying exercise overrides it.
  const facing = (anim.face ?? (a.neck + 90) * 0.7) * R;
  const dir: Pt = [Math.cos(facing), Math.sin(facing)];

  const body = [
    limb(P.hip, P.knee, fThigh, PROFILES.thigh, [7, 5.4]),
    limb(P.knee, P.ankle, fShin, PROFILES.shin, [5, 3.8]),
    limb(P.hip, P.shoulder, fTorso, PROFILES.torso, [8, 6]),
    circ(glute, 8.5),
    cap(P.shoulder, P.head, 4.8, 4.2),
    circ(P.head, 10.4),
    circ(add(P.head, dir, 10.6), 2.5),
    shoeD(P.ankle, foot),
  ];
  const flat = anim.hand === 'flat';
  const arm = [
    circ(P.shoulder, 6.2),
    limb(P.shoulder, P.elbow, fUpper, PROFILES.upperArm, [4, 3]),
    limb(P.elbow, P.hand, fFore, PROFILES.forearm, [3, 2]),
  ];
  const hand = flat
    ? cap(add(F, [1, 0], -5), add(F, [1, 0], 6), 3.4, 3.4)
    : cap(add(F, alongFore, -5), add(F, alongFore, 2.5), 3.8, 4.7);
  const fingers = flat
    ? []
    : [-3.6, -0.3, 3.0].map((o) => {
        const c = add(F, alongFore, o);
        return cap(add(c, fFist, 4.4), add(c, fFist, 0.6), 1.6, 1.6);
      });

  const hr = 10.6;
  const a0 = facing + 115 * R;
  const a1 = facing + 265 * R;
  const h = P.head;
  const h0: Pt = [h[0] + hr * Math.cos(a0), h[1] + hr * Math.sin(a0)];
  const h1: Pt = [h[0] + hr * Math.cos(a1), h[1] + hr * Math.sin(a1)];
  const hair = `M${f(h0)}A${hr} ${hr} 0 0 1 ${f(h1)}Q${f(add(h, dir, -0.55 * hr))} ${f(h0)}Z`;
  const eye: Pt = [h[0] + 6.4 * Math.cos(facing - 0.3), h[1] + 6.4 * Math.sin(facing - 0.3)];

  const segments: Record<SegmentName, [Pt, Pt, Pt]> = {
    thigh: [P.hip, P.knee, fThigh],
    shin: [P.knee, P.ankle, fShin],
    torso: [P.hip, P.shoulder, fTorso],
    upperArm: [P.shoulder, P.elbow, fUpper],
    forearm: [P.elbow, P.hand, fFore],
  };
  const muscles: { body: Muscle[]; arm: Muscle[] } = { body: [], arm: [] };
  const addMuscle = (name: SideRegion, op: number) => {
    if (name === 'glutes') {
      muscles.body.push({ d: circ(glute, 9.8), op });
    } else if (name === 'frontDelts' || name === 'sideDelts' || name === 'rearDelts') {
      const k = name === 'frontDelts' ? 3 : name === 'rearDelts' ? -3 : 0;
      muscles.arm.push({ d: circ(add(P.shoulder, fTorso, k), 5.8), op });
    } else {
      const region = REGIONS[name];
      const [from, to, front] = segments[region.seg];
      muscles[region.layer].push({ d: limb(from, to, front, region.profile, region.caps), op });
    }
  };
  anim.primary.forEach((r) => addMuscle(r, 1));
  (anim.secondary ?? []).forEach((r) => addMuscle(r, 0.45));

  // Far-side limbs: a copy of the near ones unless the far leg is posed on its own.
  const farLeg = solved.far
    ? [
        limb(P.hip, solved.far.knee, hangFront(solved.far.thigh), PROFILES.thigh, [7, 5.4]),
        limb(solved.far.knee, solved.far.ankle, hangFront(solved.far.shin), PROFILES.shin, [5, 3.8]),
        shoeD(solved.far.ankle, solved.far.foot),
      ]
    : [body[0], body[1], body[7]];

  // The far arm likewise, as a plain fist (it is behind the body, so no finger bars).
  const fa = solved.farArm;
  const farArm = fa
    ? [
        limb(P.shoulder, fa.elbow, hangFront(fa.upperArm), PROFILES.upperArm, [4, 3]),
        limb(fa.elbow, fa.hand, hangFront(fa.forearm), PROFILES.forearm, [3, 2]),
        flat
          ? cap(add(fa.hand, [1, 0], -5), add(fa.hand, [1, 0], 6), 3.4, 3.4)
          : cap(add(fa.hand, [Math.cos(fa.forearm * R), Math.sin(fa.forearm * R)], -5), add(fa.hand, [Math.cos(fa.forearm * R), Math.sin(fa.forearm * R)], 2.5), 3.8, 4.7),
      ]
    : [arm[1], arm[2], hand];

  return {
    solved,
    body,
    arm,
    hand,
    fingers,
    far: [...farLeg, ...farArm],
    hair,
    eye,
    sole: soleD(P.ankle, foot),
    muscles,
  };
}

/** One frame in the spec's draw order. `uid` keeps clip-path ids unique per figure on screen. */
export function sideFrame(anim: SideAnimation, e: number, uid: string): FigNode[] {
  const s = sideShapes(anim, e);
  const P = s.solved.joints;
  const F = s.solved.fist;
  const view = anim.view;
  const out: FigNode[] = [];

  if (view.ground) {
    out.push(groundLine(view));
    const cx = view.shadow ? (P.ankle[0] + P.shoulder[0]) / 2 : anim.pin.at[0] + 4;
    const rx = view.shadow ? Math.abs(P.shoulder[0] - P.ankle[0]) / 2 + 16 : 32;
    out.push(groundShadow(cx, rx));
  }

  // Wall: a plain vertical surface behind the figure.
  if (anim.wall !== undefined) out.push(line([anim.wall, WALL_TOP], [anim.wall, GROUND_Y], 4, PROP, 'wall'));

  // Bench: neutral equipment behind the body, a padded top on two legs.
  if (anim.bench) out.push(...benchNodes(anim.bench));

  // Pull-up bar: a 3/4-view rod with a far post rising off the canvas.
  const bar = anim.props?.includes('pullUpBar') ? barPoints(anim.pin.at) : null;
  if (bar) {
    out.push(line(bar.far, [bar.far[0], -260], 4, PROP, 'far-post'), line(anim.pin.at, bar.far, 4.5, PROP, 'far-rod'));
  }

  const held = anim.held;
  if (held?.type === 'plate') {
    const o = held.off;
    out.push(line(add(F, o, 1.2), add(F, o, -2.6), 3.5, PROP, 'far-plate'));
    out.push(
      el(
        'path',
        {
          d: cap([F[0] - o[0], F[1] - o[1]], F, held.r, held.r),
          fill: ACCENT,
          'fill-opacity': 0.1,
          stroke: ACCENT,
          'stroke-opacity': 0.5,
          'stroke-width': 3,
          'stroke-linejoin': 'round',
        },
        undefined,
        'far-plate',
      ),
    );
  }

  const farWeight = anim.farHeld && s.solved.farArm && held?.type === 'plate' ? weightFace(s.solved.farArm.hand, held.r, held.r * 0.4).map((n) => ({ ...n, part: 'far-plate' })) : [];
  out.push(el('g', { transform: `translate(${FAR_OFFSET[0]},${FAR_OFFSET[1]})` }, [...silhouette(s.far, PROP, 3.2, FAR), ...farWeight], 'far-limbs'));
  out.push(...silhouette(s.body, BODY, 5, SURFACE, 'body'));

  const bodyClip = `fb${uid}`;
  const armClip = `fa${uid}`;
  out.push(el('defs', {}, [clip(bodyClip, s.body.slice(0, 5)), clip(armClip, s.arm)]));
  const pulse = pulseAt(e);
  out.push(overlay(bodyClip, s.muscles.body, pulse));
  out.push(el('path', { d: s.sole, fill: BODY }), el('path', { d: s.hair, fill: BODY }), dot(s.eye, 1.2, { fill: BODY }));

  if (held?.type === 'vert') {
    const h = P.hand;
    const x = h[0] + 2;
    out.push(line([x, h[1] + 10], [x, h[1] + 24], 5, BODY, 'vert'));
    out.push(...weightBlock(x - 10, h[1] + 22), ...weightBlock(x - 10, h[1] - 8));
  }

  out.push(...silhouette(s.arm, BODY, 3.6, SURFACE, 'arm'));
  out.push(overlay(armClip, s.muscles.arm, pulse));
  out.push(...silhouette([s.hand], BODY, 3.6, SURFACE, 'fist'));
  out.push(
    ...s.fingers.map((d) => el('path', { d, fill: SURFACE, stroke: BODY, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, undefined, 'finger')),
  );

  // A real weight is gripped from behind, so it covers the hand.
  if (held?.type === 'plate') out.push(...weightFace(F, held.r, held.r * 0.4));
  if (bar) out.push(line(anim.pin.at, bar.near, 4.5, PROP, 'near-rod'));

  return [el('g', { transform: `translate(${view.tx},${view.ty}) scale(${view.s})` }, out)];
}

export const BENCH_PAD = 9;
export const WALL_TOP = 40;

function benchNodes(b: Bench): FigNode[] {
  const w = b.x1 - b.x0;
  return [
    line([b.x0 + 12, b.top + BENCH_PAD], [b.x0 + 12, GROUND_Y], 4, PROP, 'bench'),
    line([b.x1 - 12, b.top + BENCH_PAD], [b.x1 - 12, GROUND_Y], 4, PROP, 'bench'),
    el('path', { d: rrect(b.x0, b.top, w, BENCH_PAD, 3.5), fill: SURFACE, stroke: PROP, 'stroke-width': 3, 'stroke-linejoin': 'round' }, undefined, 'bench'),
  ];
}

export function barPoints(at: Pt): { far: Pt; near: Pt } {
  const axis: Pt = [0.868, 0.496];
  return { far: add(at, axis, -24), near: add(at, axis, 24) };
}
