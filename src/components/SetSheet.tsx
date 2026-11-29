import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { getExercise, requiresDumbbell, sideUnit, weightUnit } from '../data/exercises';
import type { SetPatch } from '../lib/session';
import type { LoggedSet } from '../lib/types';
import { Stepper, dumbbellStep } from './Stepper';

/** Must match the scrim's alpha in styles.css. */
const SCRIM_ALPHA = 0.45;

/** Open sheets, oldest first. Escape closes only the last one. */
const open: symbol[] = [];

let savedBarColors: { el: Element; content: string }[] | null = null;

/**
 * On an iPhone home-screen app the status bar is painted with the page's theme colour, outside the page, so
 * the dimming layer cannot reach it. While a sheet is open, tint that colour by the same amount instead.
 */
function dimStatusBar() {
  if (savedBarColors) return;
  const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  const m = /^#([0-9a-f]{6})$/i.exec(paper);
  if (!m) return;
  const n = parseInt(m[1], 16);
  const dimmed = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - SCRIM_ALPHA)).toString(16).padStart(2, '0'));
  savedBarColors = [...document.querySelectorAll('meta[name="theme-color"]')].map((el) => ({ el, content: el.getAttribute('content') ?? '' }));
  savedBarColors.forEach(({ el }) => el.setAttribute('content', '#' + dimmed.join('')));
}

function restoreStatusBar() {
  savedBarColors?.forEach(({ el, content }) => el.setAttribute('content', content));
  savedBarColors = null;
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useRef(Symbol('sheet')).current;
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    open.push(id);
    dimStatusBar();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && open[open.length - 1] === id && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      open.splice(open.indexOf(id), 1);
      if (open.length === 0) restoreStatusBar();
    };
  }, [id]);
  // Rendered on the body, not inside the page: page layout rules (spacing between children) must not move the dimming layer.
  return createPortal(
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

interface Props {
  set: LoggedSet;
  dumbbells: number[];
  onSave: (patch: SetPatch) => void;
  onClose: () => void;
}

/** Edit the reps (or held seconds) and weight of one logged set. */
export function SetSheet({ set, dumbbells, onSave, onClose }: Props) {
  const ex = getExercise(set.exerciseId);
  const timed = ex.kind === 'timed';
  const [reps, setReps] = useState(set.reps ?? 0);
  const [seconds, setSeconds] = useState(set.seconds ?? 0);
  const [weight, setWeight] = useState(set.weightLb);
  const target = timed ? set.targetSeconds : set.targetReps;

  return (
    <Sheet title={`Edit ${ex.name} set ${set.setIndex + 1}`} onClose={onClose}>
      <div>
        <span className="eyebrow">Set {set.setIndex + 1}</span>
        <h2>{ex.name}</h2>
        {target !== undefined && (
          <p className="muted small" style={{ marginTop: 6 }}>
            Target {target}
            {timed ? 's' : ' reps'}
          </p>
        )}
      </div>
      {timed ? (
        <Stepper label="Seconds held" unit={sideUnit(ex) || undefined} value={seconds} onChange={setSeconds} step={1} max={600} />
      ) : (
        <Stepper label="Reps" unit={sideUnit(ex) || undefined} value={reps} onChange={setReps} max={200} />
      )}
      {requiresDumbbell(ex) && (
        <Stepper label="Weight" unit={weightUnit(ex)} value={weight} onChange={setWeight} stepFn={dumbbellStep(dumbbells)} max={500} />
      )}
      <div className="btn-row two">
        <button className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn primary"
          onClick={() => {
            onSave(timed ? { seconds, weightLb: weight } : { reps, weightLb: weight });
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </Sheet>
  );
}
