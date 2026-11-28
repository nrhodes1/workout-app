import { buildFrontDebug, buildFrontScene } from './frontScene';
import { frontFrameAt, getFrontLayout } from './frontSkeleton';
import { buildDebug, buildScene, type Prim } from './scene';
import { frameAt, getLayout } from './skeleton';
import { isFront, type AnyAnimation } from './types';

/** What the renderer needs from either kind of figure: a scene, a frame solver, and the fit scale. */
export interface Model {
  scene: (debug: boolean) => Prim[];
  frameAt: (f: number) => unknown;
  scale: number;
}

const cache = new WeakMap<AnyAnimation, Model>();

export function modelFor(anim: AnyAnimation): Model {
  const hit = cache.get(anim);
  if (hit) return hit;
  const model: Model = isFront(anim)
    ? {
        scene: (debug) => [...buildFrontScene(anim), ...(debug ? buildFrontDebug() : [])],
        frameAt: (f) => frontFrameAt(anim, f),
        scale: getFrontLayout(anim).scale,
      }
    : {
        scene: (debug) => [...buildScene(anim), ...(debug ? buildDebug() : [])],
        frameAt: (f) => frameAt(anim, f),
        scale: getLayout(anim).scale,
      };
  cache.set(anim, model);
  return model;
}
