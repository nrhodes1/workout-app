import { useState } from 'react';
import { exercisesForType, isAvailable } from '../lib/builder';
import { ALL_TYPES, type Settings, type WorkoutType } from '../lib/types';
import { Sheet } from './SetSheet';

interface Props {
  title: string;
  /** The workout's own type is listed first and open; every other type follows. */
  type: WorkoutType;
  /** Exercises already in the workout, which cannot be picked again. */
  taken: Set<string>;
  settings: Settings;
  onPick: (exerciseId: string) => void;
  onClose: () => void;
}

/** Choose an exercise: the workout's own type first, then the full list by type. */
export function ExercisePicker({ title, type, taken, settings, onPick, onClose }: Props) {
  const [open, setOpen] = useState<WorkoutType>(type);
  const types = [type, ...ALL_TYPES.filter((t) => t !== type)];
  return (
    <Sheet title={title} onClose={onClose}>
      <h2>{title}</h2>
      <div>
        {types.map((t) => {
          const list = exercisesForType(t).filter((e) => !taken.has(e.id) && isAvailable(e, settings));
          if (list.length === 0) return null;
          const isOpen = open === t;
          return (
            <div key={t}>
              <button className="log-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? ('' as WorkoutType) : t)}>
                <span className="name">{t}</span>
                <span className="count">{list.length}</span>
              </button>
              {isOpen &&
                list.map((e) => (
                  <button key={e.id} className="pick-row" onClick={() => onPick(e.id)}>
                    <span>{e.name}</span>
                    <span className="muted small">{e.muscles.join(' · ')}</span>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
      <button className="btn quiet" onClick={onClose}>
        Cancel
      </button>
    </Sheet>
  );
}
