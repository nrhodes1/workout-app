/** Which muscles an exercise, or a whole day, works: the data behind the Today muscle map. */
import { EXERCISE_BY_ID } from '../data/exercises';
import { getAnimation } from './exercises';
import type { Region } from './types';

export interface Muscles {
  primary: Region[];
  secondary: Region[];
}

/** The planner's muscle words, for exercises that don't have an illustrated figure yet. */
export const PLANNER_MUSCLES: Record<string, Region[]> = {
  chest: ['chest'],
  'upper chest': ['chest'],
  shoulders: ['frontDelts', 'sideDelts'],
  'front delts': ['frontDelts'],
  'side delts': ['sideDelts'],
  'rear delts': ['rearDelts'],
  triceps: ['triceps'],
  biceps: ['biceps'],
  brachialis: ['biceps'],
  forearms: ['forearms'],
  lats: ['lats'],
  'mid back': ['upperBack'],
  'lower back': ['lowerBack'],
  traps: ['traps'],
  'lower traps': ['traps'],
  quads: ['quads'],
  adductors: ['adductors'],
  glutes: ['glutes'],
  hamstrings: ['hamstrings'],
  calves: ['calves'],
  abs: ['abs'],
  'lower abs': ['abs'],
  core: ['abs'],
  obliques: ['obliques'],
  'hip flexors': [], // not drawn on the body map
};

/** The illustrated figure's own lists where there is one (so the map matches the animation), else the planner's. */
export function exerciseMuscles(id: string): Muscles {
  const figure = getAnimation(id);
  if (figure) return { primary: figure.primary, secondary: figure.secondary ?? [] };
  const exercise = EXERCISE_BY_ID[id];
  const regions = (words: string[]) => words.flatMap((w) => PLANNER_MUSCLES[w] ?? []);
  return { primary: regions(exercise?.muscles ?? []), secondary: regions(exercise?.secondary ?? []) };
}

/** Primary is the union of every exercise's primary list; secondary is the union of the rest. */
export function dayMuscles(ids: string[]): Muscles {
  const all = ids.map(exerciseMuscles);
  const primary = [...new Set(all.flatMap((m) => m.primary))];
  const secondary = [...new Set(all.flatMap((m) => m.secondary))].filter((r) => !primary.includes(r));
  return { primary, secondary };
}
