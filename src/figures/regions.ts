import type { Frame, Pt, Region, SegmentName } from './types';

/**
 * Shared muscle-region registry. Shapes live in each segment's own frame, so a highlight turns
 * with the limb and never needs per-exercise coordinates. Offsets: positive = front, negative = back.
 */
export type RegionDef =
  | { shape: 'segment'; seg: SegmentName; from: number; to: number; width: number; offset: number }
  | { shape: 'circle'; at: 'hip' | 'shoulder'; frame: 'torso'; r: number; offset: number };

export const REGIONS: Record<Region, RegionDef> = {
  glutes: { shape: 'circle', at: 'hip', frame: 'torso', r: 10, offset: -5 },
  hamstrings: { shape: 'segment', seg: 'thigh', from: 0, to: 0.88, width: 12, offset: -1.5 },
  quads: { shape: 'segment', seg: 'thigh', from: 0.1, to: 0.9, width: 12, offset: 1.5 },
  calves: { shape: 'segment', seg: 'shin', from: 0.1, to: 0.7, width: 12, offset: -1.5 },
  lowerBack: { shape: 'segment', seg: 'torso', from: 0, to: 0.45, width: 13, offset: 0 },
  upperBack: { shape: 'segment', seg: 'torso', from: 0.55, to: 1, width: 13, offset: -1 },
  lats: { shape: 'segment', seg: 'torso', from: 0.3, to: 0.8, width: 14, offset: -1.5 },
  chest: { shape: 'segment', seg: 'torso', from: 0.5, to: 0.95, width: 14, offset: 1.5 },
  abs: { shape: 'segment', seg: 'torso', from: 0.05, to: 0.5, width: 14, offset: 1.5 },
  frontDelts: { shape: 'circle', at: 'shoulder', frame: 'torso', r: 8, offset: 4 },
  sideDelts: { shape: 'circle', at: 'shoulder', frame: 'torso', r: 8, offset: 0 },
  rearDelts: { shape: 'circle', at: 'shoulder', frame: 'torso', r: 8, offset: -4 },
  biceps: { shape: 'segment', seg: 'upperArm', from: 0.15, to: 0.85, width: 9, offset: 1 },
  triceps: { shape: 'segment', seg: 'upperArm', from: 0.15, to: 0.85, width: 9, offset: -1 },
  forearms: { shape: 'segment', seg: 'forearm', from: 0.1, to: 0.9, width: 9, offset: 0 },
};

/** Segments that rise from their root (front is the other way round) versus those that hang. */
const RISING: SegmentName[] = ['torso', 'neck'];

const rad = (d: number) => (d * Math.PI) / 180;

/** Unit vector pointing the way the figure faces, for a segment at angle `deg`. */
export function frontDir(seg: SegmentName, deg: number, flip = false): Pt {
  const s = Math.sin(rad(deg));
  const c = Math.cos(rad(deg));
  const [x, y]: Pt = RISING.includes(seg) ? [-s, c] : [s, -c];
  return flip ? [-x, -y] : [x, y];
}

export function segmentEnds(seg: SegmentName, f: Frame): [Pt, Pt] {
  const p = f.pts;
  switch (seg) {
    case 'thigh':
      return [p.hip, p.knee];
    case 'shin':
      return [p.knee, p.ankle];
    case 'torso':
      return [p.hip, p.shoulder];
    case 'neck':
      return [p.shoulder, p.head];
    case 'upperArm':
      return [p.shoulder, p.elbow];
    case 'forearm':
      return [p.elbow, p.hand];
  }
}

export type RegionShape =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'circle'; cx: number; cy: number };

/** Geometry of one region in one frame. Width/radius are constants on the registry entry. */
export function regionShape(region: Region, f: Frame, flip = false): RegionShape {
  const def = REGIONS[region];
  if (def.shape === 'circle') {
    const root = f.pts[def.at];
    const [fx, fy] = frontDir('torso', f.angles.torso, flip);
    return { kind: 'circle', cx: root[0] + fx * def.offset, cy: root[1] + fy * def.offset };
  }
  const [a, b] = segmentEnds(def.seg, f);
  const [fx, fy] = frontDir(def.seg, f.angles[def.seg], flip);
  const ox = fx * def.offset;
  const oy = fy * def.offset;
  const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t + ox, a[1] + (b[1] - a[1]) * t + oy];
  const p1 = at(def.from);
  const p2 = at(def.to);
  return { kind: 'line', x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
}
