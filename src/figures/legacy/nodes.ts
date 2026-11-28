/** Presents an old-style figure to the shared renderer. */
import type { FigureModel } from '../model';
import type { FigNode } from '../nodes';
import { modelFor } from './model';
import type { Prim } from './scene';
import { fractionAt } from './timeline';
import type { AnyAnimation } from './types';

function toNode(prim: Prim, frame: unknown): FigNode {
  const v = prim.get(frame);
  const { stroke, strokeWidth, fill, fillOpacity, opacity } = prim.style;
  const attrs: FigNode['attrs'] = { fill: fill ?? 'none' };
  if (stroke) attrs.stroke = stroke;
  if (strokeWidth !== undefined) attrs['stroke-width'] = strokeWidth;
  if (fillOpacity !== undefined) attrs['fill-opacity'] = fillOpacity;
  if (opacity !== undefined) attrs.opacity = opacity;
  if (prim.kind === 'line') return { tag: 'line', attrs: { ...attrs, x1: v[0], y1: v[1], x2: v[2], y2: v[3], 'stroke-linecap': 'round' } };
  if (prim.kind === 'circle') return { tag: 'circle', attrs: { ...attrs, cx: v[0], cy: v[1], r: prim.r ?? 0 } };
  return { tag: 'text', attrs: { ...attrs, x: v[0], y: v[1], stroke: 'none', 'font-size': 10 }, text: prim.label?.(frame) ?? '' };
}

export function legacyModel(anim: AnyAnimation): FigureModel {
  // The list of primitives is fixed per figure; only their numbers change between frames.
  const scenes = new Map<boolean, Prim[]>();
  return {
    id: anim.id,
    alt: anim.alt,
    thumbPose: anim.thumbPose ?? 1,
    illustrated: false,
    frame: (e, _uid, debug = false) => {
      const model = modelFor(anim);
      let scene = scenes.get(debug);
      if (!scene) scenes.set(debug, (scene = model.scene(debug)));
      const frame = model.frameAt(e);
      return scene.map((prim) => toNode(prim, frame));
    },
    progressAt: (ms) => fractionAt(ms, anim),
  };
}
