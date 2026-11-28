/** Path builders, ported from SPECS/figures-reference.html. */
import type { Pt } from './types';

export const R = Math.PI / 180;
export const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
export const add = (p: Pt, v: Pt, k: number): Pt => [p[0] + v[0] * k, p[1] + v[1] * k];
export const step = (p: Pt, len: number, deg: number): Pt => [p[0] + len * Math.cos(deg * R), p[1] + len * Math.sin(deg * R)];

/** Tapered capsule from p (radius r0) to q (radius r1). */
export function cap(p: Pt, q: Pt, r0: number, r1: number): string {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const d = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const vx = -uy;
  const vy = ux;
  const c = Math.max(-0.999, Math.min(1, (r0 - r1) / d));
  const s = Math.sqrt(1 - c * c);
  const n1: Pt = [ux * c + vx * s, uy * c + vy * s];
  const n2: Pt = [ux * c - vx * s, uy * c - vy * s];
  const a1 = add(p, n1, r0);
  const b1 = add(q, n1, r1);
  const b2 = add(q, n2, r1);
  const a2 = add(p, n2, r0);
  const lgE = c < 0 ? 1 : 0;
  const lgS = c > 0 ? 1 : 0;
  return `M${f(a1)}L${f(b1)}A${r1} ${r1} 0 ${lgE} 0 ${f(b2)}L${f(a2)}A${r0} ${r0} 0 ${lgS} 0 ${f(a1)}Z`;
}

export function ell(c: Pt, rx: number, ry: number): string {
  const y = c[1].toFixed(1);
  const left = (c[0] - rx).toFixed(1);
  return `M${left} ${y}A${rx} ${ry} 0 1 0 ${(c[0] + rx).toFixed(1)} ${y}A${rx} ${ry} 0 1 0 ${left} ${y}Z`;
}

export const circ = (c: Pt, r: number) => ell(c, r, r);

/** Closed Catmull-Rom spline through the points. */
export function spline(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return `${d}Z`;
}

/** A station along a segment: [t, back half-width, front half-width]. */
export type Profile = [number, number, number][];

/** Contoured limb from p to q; `fv` is the segment's front vector, `caps` the overlap past each end. */
export function limb(p: Pt, q: Pt, fv: Pt, prof: Profile, caps: [number, number]): string {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  const u: Pt = [dx / len, dy / len];
  const at = (t: number): Pt => [p[0] + dx * t, p[1] + dy * t];
  const back = prof.map((s) => add(at(s[0]), fv, -s[1]));
  const front = prof.map((s) => add(at(s[0]), fv, s[2])).reverse();
  return spline([add(p, u, -caps[0]), ...back, add(q, u, caps[1]), ...front]);
}

export function rotPts(a: Pt, deg: number, pts: Pt[]): Pt[] {
  const c = Math.cos(deg * R);
  const s = Math.sin(deg * R);
  return pts.map((p) => [a[0] + p[0] * c - p[1] * s, a[1] + p[0] * s + p[1] * c]);
}

export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  return (
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  );
}

/** Both elbow/knee solutions of a two-link chain from `root` toward `target`, with the reach clamped. */
export function twoLink(root: Pt, target: Pt, l1: number, l2: number, side: 1 | -1) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const first = base + side * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const joint: Pt = [root[0] + l1 * Math.cos(first), root[1] + l1 * Math.sin(first)];
  const second = Math.atan2(target[1] - joint[1], target[0] - joint[0]);
  const tip: Pt = [joint[0] + l2 * Math.cos(second), joint[1] + l2 * Math.sin(second)];
  return { joint, tip, first, second };
}
