/**
 * What the React layer needs from any figure. Illustrated figures come first; exercises that don't have
 * one yet fall back to the old engine in ./legacy. Delete the fallback once every exercise is illustrated.
 */
import { debugNodes } from './debug';
import { getAnimation } from './exercises';
import { frontFrame } from './frontScene';
import { getAnimation as getLegacyAnimation } from './legacy/exercises';
import { legacyModel } from './legacy/nodes';
import type { FigNode } from './nodes';
import { sideFrame } from './sideScene';
import { fractionAt } from './timeline';
import type { ExerciseAnimation } from './types';

export interface FigureModel {
  id: string;
  alt: string;
  thumbPose: 0 | 1;
  /** False for an old-style figure that is still waiting for its illustrated version. */
  illustrated: boolean;
  /** One frame at eased progress e (0 = start pose, 1 = end pose). `uid` namespaces clip-path ids. */
  frame: (e: number, uid: string, debug?: boolean) => FigNode[];
  /** Eased progress at a time within the loop. */
  progressAt: (ms: number) => number;
}

export function illustratedModel(anim: ExerciseAnimation): FigureModel {
  return {
    id: anim.id,
    alt: anim.alt,
    thumbPose: anim.thumbPose ?? 1,
    illustrated: true,
    frame: (e, uid, debug) => {
      const nodes = anim.front ? frontFrame(anim, e, uid) : sideFrame(anim, e, uid);
      return debug ? [...nodes, ...debugNodes(anim, e)] : nodes;
    },
    progressAt: (ms) => fractionAt(ms, anim.timing),
  };
}

const cache = new Map<string, FigureModel | undefined>();

export function getFigure(id: string): FigureModel | undefined {
  if (!cache.has(id)) {
    const illustrated = getAnimation(id);
    const legacy = illustrated ? undefined : getLegacyAnimation(id);
    cache.set(id, illustrated ? illustratedModel(illustrated) : legacy && legacyModel(legacy));
  }
  return cache.get(id);
}

export const hasFigure = (id: string) => getFigure(id) !== undefined;
