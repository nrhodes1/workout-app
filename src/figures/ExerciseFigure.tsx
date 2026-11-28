import { useEffect, useMemo, useRef, useState } from 'react';
import { getAnimation } from './exercises';
import { modelFor } from './model';
import type { Prim } from './scene';
import { CANVAS } from './skeleton';
import { fractionAt } from './timeline';
import { subscribe } from './ticker';
import type { AnyAnimation } from './types';

export type FigureSize = 'sm' | 'md' | 'lg';

export interface ExerciseFigureProps {
  exerciseId?: string;
  animation?: AnyAnimation;
  /** Explicit pause. Left undefined, the figure pauses itself when reduced motion is on. */
  paused?: boolean;
  /** 0..1 renders one static frame (thumbnails, scrubbing, pose pairs). */
  pose?: number;
  size?: FigureSize;
  /** Joint dots and angle readouts, for the gallery. */
  debug?: boolean;
  className?: string;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Renders nothing, and takes no space, for an exercise with no animation entry. */
export function ExerciseFigure(props: ExerciseFigureProps) {
  const anim = props.animation ?? (props.exerciseId ? getAnimation(props.exerciseId) : undefined);
  if (!anim) return null;
  // Keyed so the timeline resets to the start pose whenever the exercise changes.
  return <Figure key={anim.id} anim={anim} {...props} />;
}

/** Static thumbnail at the exercise's thumbnail pose. */
export function ExerciseThumb({ exerciseId, className }: { exerciseId: string; className?: string }) {
  const anim = getAnimation(exerciseId);
  if (!anim) return null;
  return <ExerciseFigure animation={anim} pose={anim.thumbPose ?? 1} size="sm" className={className} />;
}

function applyPrim(node: SVGElement, prim: Prim, f: unknown) {
  const v = prim.get(f);
  if (prim.kind === 'line') {
    node.setAttribute('x1', String(v[0]));
    node.setAttribute('y1', String(v[1]));
    node.setAttribute('x2', String(v[2]));
    node.setAttribute('y2', String(v[3]));
  } else if (prim.kind === 'circle') {
    node.setAttribute('cx', String(v[0]));
    node.setAttribute('cy', String(v[1]));
  } else {
    node.setAttribute('x', String(v[0]));
    node.setAttribute('y', String(v[1]));
    node.textContent = prim.label?.(f) ?? '';
  }
}

function Figure({ anim, paused, pose, size = 'md', debug, className }: ExerciseFigureProps & { anim: AnyAnimation }) {
  const reduced = useReducedMotion();
  const effectivePaused = paused ?? reduced;
  const svg = useRef<SVGSVGElement>(null);
  const nodes = useRef<(SVGElement | null)[]>([]);
  const elapsed = useRef(0);

  const model = useMemo(() => modelFor(anim), [anim]);
  const scene = useMemo(() => model.scene(!!debug), [model, debug]);
  const refs = useMemo(
    () => scene.map((_, i) => (el: SVGElement | null) => void (nodes.current[i] = el)),
    [scene],
  );

  const frame0 = model.frameAt(pose ?? fractionAt(elapsed.current, anim));

  const draw = (f: number) => {
    const frame = model.frameAt(f);
    scene.forEach((prim, i) => {
      const node = nodes.current[i];
      if (node && prim.moves) applyPrim(node, prim, frame);
    });
  };

  // Static frame: React wrote the attributes already when `pose` changed.
  // Animated: one shared ticker, paused offscreen, in a hidden tab, or when the user paused.
  useEffect(() => {
    if (pose !== undefined) return;
    let unsub: (() => void) | null = null;
    let onscreen = true;
    let visible = !document.hidden;
    let last = -1;

    const start = () => {
      if (unsub) return;
      last = -1;
      unsub = subscribe((now) => {
        if (last < 0) last = now;
        elapsed.current += now - last;
        last = now;
        draw(fractionAt(elapsed.current, anim));
      });
    };
    const stop = () => {
      unsub?.();
      unsub = null;
    };
    const sync = () => (!effectivePaused && onscreen && visible ? start() : stop());

    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
      onscreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    if (svg.current) io?.observe(svg.current);
    const onVisibility = () => {
      visible = !document.hidden;
      sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    sync();
    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // draw closes over scene/anim, which are stable for the life of this keyed component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePaused, pose, anim, scene]);

  return (
    <div className={`fig-wrap fig-${size}${className ? ` ${className}` : ''}`}>
      <svg
        ref={svg}
        className="fig"
        viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
        role="img"
        aria-label={anim.alt}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {scene.map((prim, i) => {
          const v = prim.get(frame0);
          const style = {
            stroke: prim.style.stroke,
            strokeWidth: prim.style.strokeWidth,
            fill: prim.style.fill ?? 'none',
            fillOpacity: prim.style.fillOpacity,
            opacity: prim.style.opacity,
          };
          if (prim.kind === 'line') {
            return <line key={prim.key} ref={refs[i]} x1={v[0]} y1={v[1]} x2={v[2]} y2={v[3]} style={style} />;
          }
          if (prim.kind === 'circle') {
            return <circle key={prim.key} ref={refs[i]} cx={v[0]} cy={v[1]} r={prim.r} style={style} />;
          }
          return (
            <text key={prim.key} ref={refs[i]} x={v[0]} y={v[1]} style={{ ...style, stroke: 'none' }} fontSize={10}>
              {prim.label?.(frame0)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
