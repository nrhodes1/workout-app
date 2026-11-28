import { useEffect, useMemo, useState } from 'react';
import { EXERCISE_BY_ID } from '../../data/exercises';
import { checkAnimation } from '../check';
import { ExerciseFigure } from '../ExerciseFigure';
import { ANIMATIONS } from '../exercises';
import { modelFor } from '../model';

type Theme = 'auto' | 'light' | 'dark';

/** Dev-only review surface for figures at phone width. Route: /dev/figures */
export default function FigureGallery() {
  const [theme, setTheme] = useState<Theme>('auto');
  const [frames, setFrames] = useState(false);
  const [debug, setDebug] = useState(false);
  const [paused, setPaused] = useState(false);
  const ids = useMemo(() => new Set(Object.keys(EXERCISE_BY_ID)), []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    return () => root.removeAttribute('data-theme');
  }, [theme]);

  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => (
    <button key={label} aria-pressed={on} onClick={() => set(!on)}>
      {label}
    </button>
  );

  return (
    <div className="page" style={{ maxWidth: 390, margin: '0 auto' }}>
      <header>
        <p className="eyebrow">Dev</p>
        <h1 style={{ marginTop: 10 }}>Figures</h1>
        <p className="muted small" style={{ marginTop: 8 }}>
          {ANIMATIONS.length} authored. Review on a phone, in both themes.
        </p>
      </header>

      <div style={{ display: 'grid', gap: 10 }}>
        <div className="seg" role="group" aria-label="Theme">
          {(['auto', 'light', 'dark'] as Theme[]).map((t) => (
            <button key={t} aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Options">
          {toggle('Frames', frames, setFrames)}
          {toggle('Joints', debug, setDebug)}
          {toggle('Pause', paused, setPaused)}
        </div>
      </div>

      {ANIMATIONS.map((anim) => {
        const errors = checkAnimation(anim, ids);
        const { scale } = modelFor(anim);
        return (
          <section className="section" key={anim.id} data-figure={anim.id}>
            <span className="eyebrow">
              {anim.id}
              {scale < 1 ? ` · fit ${scale.toFixed(2)}×` : ''}
            </span>
            <div style={{ marginTop: 12 }}>
              {frames ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
                  {[0, 0.5, 1].map((p) => (
                    <ExerciseFigure key={p} animation={anim} pose={p} size="md" debug={debug} />
                  ))}
                </div>
              ) : (
                <ExerciseFigure animation={anim} paused={paused} size="lg" debug={debug} />
              )}
            </div>
            <p className="small" style={{ marginTop: 10, color: errors.length ? 'var(--accent)' : 'var(--muted)' }}>
              {errors.length ? errors.join(' · ') : 'Checks pass'}
            </p>
          </section>
        );
      })}
    </div>
  );
}
