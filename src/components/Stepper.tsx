import { useEffect, useRef, useState } from 'react';

interface Props {
  value: number;
  onChange: (v: number) => void;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Custom stepping, e.g. through the user's dumbbell list. */
  stepFn?: (dir: 1 | -1, value: number) => number;
  compact?: boolean;
}

/** Large − / + stepper; tap the number to type it. */
export function Stepper({ value, onChange, label, unit, min = 0, max = 999, step = 1, stepFn, compact }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(String(value));
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    }
  }, [editing]);

  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const move = (dir: 1 | -1) => onChange(clamp(stepFn ? stepFn(dir, value) : value + dir * step));

  const commit = () => {
    setEditing(false);
    const n = parseFloat(text);
    if (Number.isFinite(n)) onChange(clamp(Math.round(n * 2) / 2));
  };

  return (
    <div>
      <div className="stepper-label">
        <span className="eyebrow">{label}</span>
        {unit && <span className="eyebrow">{unit}</span>}
      </div>
      <div className={`stepper${compact ? ' compact' : ''}`} role="group" aria-label={label}>
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => move(-1)} disabled={value <= min}>
          −
        </button>
        {editing ? (
          <input
            ref={input}
            className="val"
            type="number"
            inputMode="decimal"
            value={text}
            aria-label={`${label} value`}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setEditing(false);
            }}
          />
        ) : (
          <button
            type="button"
            className="val"
            aria-label={`${label}: ${value}. Tap to type`}
            onClick={() => {
              setText(String(value));
              setEditing(true);
            }}
          >
            {value}
          </button>
        )}
        <button type="button" aria-label={`Increase ${label}`} onClick={() => move(1)} disabled={value >= max}>
          +
        </button>
      </div>
    </div>
  );
}

/** Steps through owned dumbbells; falls back to 5 lb when past either end. */
export function dumbbellStep(dumbbells: number[]) {
  const sorted = [...dumbbells].sort((a, b) => a - b);
  return (dir: 1 | -1, value: number): number => {
    if (dir === 1) return sorted.find((w) => w > value) ?? value + 5;
    return [...sorted].reverse().find((w) => w < value) ?? Math.max(0, value - 5);
  };
}
