import { ExerciseFigure } from './ExerciseFigure';
import { hasFigure } from './model';

/** Start and end poses side by side, labeled, for form review. */
export function ExercisePosePair({ exerciseId }: { exerciseId: string }) {
  if (!hasFigure(exerciseId)) return null;
  return (
    <div className="fig-pair">
      <figure>
        <ExerciseFigure exerciseId={exerciseId} pose={0} size="md" />
        <figcaption className="eyebrow">Start</figcaption>
      </figure>
      <figure>
        <ExerciseFigure exerciseId={exerciseId} pose={1} size="md" />
        <figcaption className="eyebrow">Finish</figcaption>
      </figure>
    </div>
  );
}
