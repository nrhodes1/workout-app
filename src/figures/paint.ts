/** Colors and drawing helpers shared by every view. Colors are only ever CSS tokens. */
import { el, type FigNode } from './nodes';
import type { Pt } from './types';

export const ACCENT = 'var(--fig-accent)';
export const SOFT = 'var(--fig-accent-soft)';
export const BODY = 'var(--fig-body)';
export const SURFACE = 'var(--fig-surface)';
export const PROP = 'var(--fig-prop)';
export const FAR = 'var(--fig-far)';
export const GROUND = 'var(--fig-ground)';

/** Every outline first, then every fill, so overlapping parts read as one silhouette with no seams. */
export function silhouette(ds: string[], stroke: string, width: number, fill: string, part?: string): FigNode[] {
  return [
    ...ds.map((d) => el('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linejoin': 'round' }, undefined, part)),
    ...ds.map((d) => el('path', { d, fill }, undefined, part)),
  ];
}

const n = (v: number) => Number(v.toFixed(1));

export function line(p: Pt, q: Pt, width: number, stroke: string, part?: string): FigNode {
  return el(
    'line',
    { x1: n(p[0]), y1: n(p[1]), x2: n(q[0]), y2: n(q[1]), stroke, 'stroke-width': width, 'stroke-linecap': 'round' },
    undefined,
    part,
  );
}

export function dot(c: Pt, r: number, attrs: FigNode['attrs'], part?: string): FigNode {
  return el('circle', { cx: n(c[0]), cy: n(c[1]), r, ...attrs }, undefined, part);
}

/** One clip path per list. Shapes stay separate so overlapping limbs don't cancel each other out. */
export function clip(id: string, ds: string[]): FigNode {
  return el('clipPath', { id }, ds.map((d) => el('path', { d })));
}

export interface Muscle {
  d: string;
  op: number;
}

/** A muscle overlay clipped to a silhouette. `pulse` fades the whole layer with the motion. */
export function overlay(clipId: string, muscles: Muscle[], pulse: number): FigNode {
  return el(
    'g',
    { 'clip-path': `url(#${clipId})`, fill: SOFT },
    muscles.map((m) => el('path', { d: m.d, 'fill-opacity': (m.op * pulse).toFixed(2) })),
    'muscles',
  );
}

/** Highlights glow at mid-motion. */
export const pulseAt = (e: number) => 0.55 + 0.4 * Math.sin(Math.PI * e);

/** End-on plate or dumbbell, centered on the hand. */
export function weightFace(c: Pt, r: number, innerR: number): FigNode[] {
  return [
    dot(c, r, { fill: SURFACE }, 'plate'),
    dot(c, r, { fill: ACCENT, 'fill-opacity': 0.16, stroke: ACCENT, 'stroke-width': 4 }, 'plate'),
    dot(c, innerR, { fill: 'none', stroke: ACCENT, 'stroke-width': 1.5 }, 'plate'),
    dot(c, 2.4, { fill: ACCENT }, 'plate'),
  ];
}

/** One rounded head of a vertically held dumbbell. */
export function weightBlock(x: number, y: number): FigNode[] {
  const base = { x: n(x), y: n(y), width: 20, height: 11, rx: 3.5 };
  return [
    el('rect', { ...base, fill: SURFACE }, undefined, 'vert'),
    el('rect', { ...base, fill: ACCENT, 'fill-opacity': 0.16, stroke: ACCENT, 'stroke-width': 4 }, undefined, 'vert'),
  ];
}

export function groundLine(view: { s: number; tx: number }): FigNode {
  return el(
    'line',
    {
      x1: n((30 - view.tx) / view.s),
      y1: 250,
      x2: n((350 - view.tx) / view.s),
      y2: 250,
      stroke: GROUND,
      'stroke-width': 1,
      'vector-effect': 'non-scaling-stroke',
    },
    undefined,
    'ground',
  );
}

export function groundShadow(cx: number, rx: number): FigNode {
  return el('ellipse', { cx: n(cx), cy: 251, rx: n(rx), ry: 3.5, fill: BODY, 'fill-opacity': 0.1 }, undefined, 'shadow');
}
