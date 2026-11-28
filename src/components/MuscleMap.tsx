import { useId } from 'react';
import { BODY_MAP_VIEWBOX, bodyMap } from '../figures/bodyMap';
import { dayMuscles } from '../figures/muscles';
import { MUSCLE_NAMES } from '../figures/regions';
import { renderNodes } from '../figures/svgTree';

/** Today's muscles on a front and back figure, with a chip for each muscle the workout targets. */
export function MuscleMap({ exerciseIds }: { exerciseIds: string[] }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { primary, secondary } = dayMuscles(exerciseIds);
  if (primary.length === 0 && secondary.length === 0) return null;

  const side = (back: boolean) => {
    const label = back ? 'Back' : 'Front';
    return (
      <figure>
        <svg className="fig-art" viewBox={BODY_MAP_VIEWBOX} role="img" aria-label={`${label} view of the muscles worked today`}>
          {renderNodes(bodyMap(primary, secondary, back, `${uid}${label}`))}
        </svg>
        <figcaption>{label}</figcaption>
      </figure>
    );
  };

  return (
    <section className="muscle-map">
      <div className="mm-card">
        <div className="mm-figs">
          {side(false)}
          {side(true)}
        </div>
        <div className="mm-legend" aria-hidden="true">
          <span>
            <i className="mm-dot" />
            Primary
          </span>
          <span>
            <i className="mm-dot secondary" />
            Secondary
          </span>
        </div>
      </div>
      <div className="section">
        <span className="eyebrow">Muscles worked</span>
        <ul className="mm-chips">
          {primary.map((m) => (
            <li key={m} className="mm-chip">
              {MUSCLE_NAMES[m]}
              <span className="sr-only"> (primary)</span>
            </li>
          ))}
          {secondary.map((m) => (
            <li key={m} className="mm-chip secondary">
              {MUSCLE_NAMES[m]}
              <span className="sr-only"> (secondary)</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
