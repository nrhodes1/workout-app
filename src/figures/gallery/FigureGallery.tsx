import { useEffect, useMemo, useState } from 'react';
import { EXERCISES, EXERCISE_BY_ID } from '../../data/exercises';
import { checkAnimation } from '../check';
import { ExerciseFigure } from '../ExerciseFigure';
import { ANIMATIONS, getAnimation } from '../exercises';
import { checkAnimation as checkOld } from '../legacy/check';
import { getAnimation as getOld } from '../legacy/exercises';
import { getFigure, type FigureModel } from '../model';

type Theme = 'auto' | 'light' | 'dark';
type Set_ = 'new' | 'old';

/** Dev-only review surface for figures at phone width. Route: /dev/figures */
export default function FigureGallery() {
  const [theme, setTheme] = useState<Theme>('auto');
  const [which, setWhich] = useState<Set_>('new');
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

  const shown = EXERCISES.map((e) => getFigure(e.id)).filter((m): m is FigureModel => !!m && m.illustrated === (which === 'new'));
  const errorsFor = (id: string) => {
    const next = getAnimation(id);
    if (next) return checkAnimation(next, ids);
    const old = getOld(id);
    return old ? checkOld(old, ids) : [];
  };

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
          {ANIMATIONS.length} of {EXERCISES.length} exercises are illustrated. Review on a phone, in both themes.
        </p>
      </header>

      <div style={{ display: 'grid', gap: 10 }}>
        <div className="seg" role="group" aria-label="Figure set">
          <button aria-pressed={which === 'new'} onClick={() => setWhich('new')}>
            Illustrated
          </button>
          <button aria-pressed={which === 'old'} onClick={() => setWhich('old')}>
            Old style
          </button>
        </div>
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

      {shown.map((figure) => {
        const errors = errorsFor(figure.id);
        return (
          <section className="section" key={figure.id} data-figure={figure.id}>
            <span className="eyebrow">{figure.id}</span>
            <div style={{ marginTop: 12 }}>
              {frames ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
                  {[0, 0.5, 1].map((p) => (
                    <ExerciseFigure key={p} figure={figure} pose={p} size="md" debug={debug} />
                  ))}
                </div>
              ) : (
                <ExerciseFigure figure={figure} paused={paused} size="lg" debug={debug} />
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
