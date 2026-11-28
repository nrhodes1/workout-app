import { useState } from 'react';
import { ExerciseFigure, useReducedMotion } from './ExerciseFigure';
import { getAnimation } from './exercises';

/**
 * The animated figure for the active exercise: loops quietly, tap to pause, with a visible
 * play/pause button. With reduced motion it starts on the start pose until the user taps play.
 */
export function FigurePlayer({ exerciseId }: { exerciseId: string }) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  if (!getAnimation(exerciseId)) return null;

  const paused = choice ?? reduced;
  const toggle = () => setChoice(!paused);

  return (
    <div className="fig-player" onClick={toggle}>
      <ExerciseFigure exerciseId={exerciseId} paused={paused} size="lg" />
      <button
        type="button"
        className="fig-toggle"
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          {paused ? <path d="M8 5v14l11-7z" fill="currentColor" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />}
        </svg>
      </button>
    </div>
  );
}
