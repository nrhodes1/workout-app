import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getFigure, type FigureModel } from './model';
import { CANVAS } from './skeleton';
import { patchNodes, renderNodes } from './svgTree';
import { subscribe } from './ticker';

export type FigureSize = 'sm' | 'md' | 'lg';

export interface ExerciseFigureProps {
  exerciseId?: string;
  figure?: FigureModel;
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

/** Renders nothing, and takes no space, for an exercise with no figure. */
export function ExerciseFigure(props: ExerciseFigureProps) {
  const figure = props.figure ?? (props.exerciseId ? getFigure(props.exerciseId) : undefined);
  if (!figure) return null;
  // Keyed so the timeline resets to the start pose whenever the exercise changes.
  return <Figure key={figure.id} {...props} figure={figure} />;
}

/** Static thumbnail at the exercise's thumbnail pose. */
export function ExerciseThumb({ exerciseId, className }: { exerciseId: string; className?: string }) {
  const figure = getFigure(exerciseId);
  if (!figure) return null;
  return <ExerciseFigure figure={figure} pose={figure.thumbPose} size="sm" className={className} />;
}

function Figure({ figure, paused, pose, size = 'md', debug, className }: ExerciseFigureProps & { figure: FigureModel }) {
  const reduced = useReducedMotion();
  const effectivePaused = paused ?? reduced;
  const svg = useRef<SVGSVGElement>(null);
  const elapsed = useRef(0);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const frameNow = () => figure.frame(pose ?? figure.progressAt(elapsed.current), uid, debug);
  const draw = () => {
    if (svg.current) patchNodes(svg.current, frameNow());
  };

  // React builds the elements from one frame; after that attributes are patched in place. The tree is
  // memoized so a re-render (pause, say) never rewrites it, and the layout effect keeps it current.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tree = useMemo(() => renderNodes(frameNow()), [figure, uid, debug]);
  useLayoutEffect(draw);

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
        draw();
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
    // draw closes over figure and uid, which are stable for the life of this keyed component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePaused, pose, figure, debug]);

  return (
    <div className={`fig-wrap fig-${size}${className ? ` ${className}` : ''}`}>
      <svg
        ref={svg}
        className={`fig${figure.illustrated ? ' fig-art' : ''}`}
        viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
        role="img"
        aria-label={figure.alt}
      >
        {tree}
      </svg>
    </div>
  );
}
