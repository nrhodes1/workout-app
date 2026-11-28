import { getExercise } from '../data/exercises';
import { ExercisePosePair } from '../figures/ExercisePosePair';
import { Sheet } from './SetSheet';

/** Form review: start and finish poses, the cue, and the muscles worked. */
export function ExerciseDetail({ exerciseId, onClose }: { exerciseId: string; onClose: () => void }) {
  const ex = getExercise(exerciseId);
  return (
    <Sheet title={ex.name} onClose={onClose}>
      <div>
        <span className="eyebrow">{ex.muscles.join(' · ')}</span>
        <h2 style={{ marginTop: 6 }}>{ex.name}</h2>
      </div>
      <ExercisePosePair exerciseId={exerciseId} />
      <p>{ex.cue}</p>
      {ex.secondary.length > 0 && <p className="muted small">Also works: {ex.secondary.join(', ')}</p>}
      <button className="btn quiet" onClick={onClose}>
        Close
      </button>
    </Sheet>
  );
}
