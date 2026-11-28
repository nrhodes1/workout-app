import { EXERCISES, getExercise, requiresDumbbell, weightUnit } from '../data/exercises';
import { suggest } from './progression';
import type { Equipment, Exercise, PlannedExercise, Session, Settings, WorkoutType } from './types';

interface SlotDef {
  /** Movement patterns this slot may draw from, in order of preference. */
  patterns: string[];
  sets: number;
  /** Core lifts rotate slowly so progress stays trackable. */
  core?: boolean;
}

const s = (patterns: string[], sets = 3, core = false): SlotDef => ({ patterns, sets, core });

const TEMPLATES: Record<WorkoutType, SlotDef[]> = {
  Push: [
    s(['horizontal-push'], 4, true),
    s(['vertical-push'], 4, true),
    s(['horizontal-push']),
    s(['lateral-raise']),
    s(['triceps']),
    s(['chest-iso']),
    s(['front-raise', 'triceps']),
    s(['core-brace']),
  ],
  Pull: [
    s(['horizontal-pull'], 4, true),
    s(['vertical-pull', 'lat-iso'], 4, true),
    s(['horizontal-pull']),
    s(['rear-delt']),
    s(['biceps']),
    s(['biceps']),
    s(['traps', 'lat-iso']),
    s(['core-flex']),
  ],
  Legs: [
    s(['squat'], 4, true),
    s(['hinge'], 4, true),
    s(['lunge']),
    s(['glute']),
    s(['calf']),
    s(['squat', 'hold']),
    s(['hinge']),
    s(['core-brace']),
  ],
  Upper: [
    s(['horizontal-push'], 4, true),
    s(['horizontal-pull'], 4, true),
    s(['vertical-push']),
    s(['vertical-pull', 'lat-iso']),
    s(['lateral-raise']),
    s(['biceps']),
    s(['triceps']),
    s(['rear-delt']),
  ],
  Lower: [
    s(['squat'], 4, true),
    s(['hinge'], 4, true),
    s(['lunge']),
    s(['glute']),
    s(['calf']),
    s(['hinge']),
    s(['squat', 'hold']),
    s(['core-brace']),
  ],
  Arms: [
    s(['biceps'], 4, true),
    s(['triceps'], 4, true),
    s(['biceps']),
    s(['triceps']),
    s(['biceps']),
    s(['triceps']),
    s(['forearm', 'biceps']),
    s(['core-flex']),
  ],
  Core: [
    s(['core-brace']),
    s(['core-flex']),
    s(['core-rotation']),
    s(['core-flex']),
    s(['core-brace']),
    s(['core-rotation']),
    s(['core-flex']),
    s(['core-brace']),
  ],
  'Full Body': [
    s(['squat'], 4, true),
    s(['horizontal-push'], 4, true),
    s(['horizontal-pull'], 4, true),
    s(['hinge']),
    s(['vertical-push']),
    s(['vertical-pull', 'lunge']),
    s(['core-flex', 'core-brace']),
    s(['core-brace']),
  ],
};

/** Every exercise whose movement pattern a workout of this type draws on, in the order its slots use them. */
export function exercisesForType(type: WorkoutType): Exercise[] {
  const out: Exercise[] = [];
  for (const slot of TEMPLATES[type]) {
    for (const pattern of slot.patterns) {
      for (const e of EXERCISES) if (e.pattern === pattern && !out.includes(e)) out.push(e);
    }
  }
  return out;
}

export const MIN_EXERCISES = 3;
export const MAX_EXERCISES = 8;

export function ownedEquipment(settings: Settings): Set<Equipment> {
  const have = new Set<Equipment>();
  if (settings.dumbbellsLb.length > 0) have.add('dumbbell');
  if (settings.hasPullUpBar) have.add('pullup-bar');
  if (settings.hasBench) have.add('bench');
  return have;
}

export function isAvailable(ex: Exercise, settings: Settings): boolean {
  const have = ownedEquipment(settings);
  return ex.equipment.every((e) => have.has(e));
}

/** Minutes per exercise with no rest timer: ~6 at 3 sets, ~8 at 4 sets. */
export function exerciseMinutes(p: Pick<PlannedExercise, 'sets' | 'seconds'>): number {
  if (p.seconds !== undefined) return 4;
  return p.sets >= 4 ? 8 : 6;
}

export function estimateMinutes(exercises: PlannedExercise[]): number {
  return exercises.reduce((sum, p) => sum + exerciseMinutes(p), 0);
}

export function equipmentNeeded(exercises: PlannedExercise[]): string[] {
  const set = new Set<Equipment>();
  for (const p of exercises) getExercise(p.exerciseId).equipment.forEach((e) => set.add(e));
  const out: string[] = [];
  if (set.has('dumbbell')) out.push('Dumbbells');
  if (set.has('pullup-bar')) out.push('Pull-up bar');
  if (set.has('bench')) out.push('Bench');
  if (out.length === 0) out.push('Bodyweight only');
  return out;
}

/**
 * Builds a workout for a type. `seed` is the number of sessions of this type
 * already planned or done, so same-type sessions rotate. Core slots rotate only
 * every fourth session to keep the main lifts consistent.
 */
export function buildWorkout(
  type: WorkoutType,
  seed: number,
  settings: Settings,
  sessions: Record<string, Session>,
  excludeDate?: string,
): PlannedExercise[] {
  const template = TEMPLATES[type];
  const picked: Exercise[] = [];
  const planned: PlannedExercise[] = [];
  let minutes = 0;

  template.forEach((slot) => {
    if (planned.length >= MAX_EXERCISES) return;
    const pool: Exercise[] = [];
    for (const pattern of slot.patterns) {
      for (const e of EXERCISES) {
        if (e.pattern === pattern && isAvailable(e, settings) && !picked.includes(e) && !pool.includes(e)) pool.push(e);
      }
    }
    if (pool.length === 0) return;
    const index = slot.core ? Math.floor(seed / 4) : seed;
    const ex = pool[index % pool.length];
    const sug = suggest(ex, sessions, settings.dumbbellsLb, excludeDate);
    const item: PlannedExercise =
      ex.kind === 'timed'
        ? { exerciseId: ex.id, sets: 3, seconds: sug.seconds, suggestedWeightLb: 0, note: sug.note }
        : { exerciseId: ex.id, sets: slot.sets, repTarget: sug.repTarget, suggestedWeightLb: sug.weightLb, note: sug.note };
    const cost = exerciseMinutes(item);
    if (planned.length >= MIN_EXERCISES && minutes + cost > settings.targetMinutes + 3) return;
    picked.push(ex);
    planned.push(item);
    minutes += cost;
  });

  return planned;
}

export function describeTarget(p: PlannedExercise): string {
  return p.seconds !== undefined ? `${p.sets} × ${p.seconds}s` : `${p.sets} × ${p.repTarget}`;
}

export function weightLabel(exerciseId: string, weightLb: number): string | null {
  const ex = getExercise(exerciseId);
  return requiresDumbbell(ex) ? `${weightLb} ${weightUnit(ex)}` : null;
}
