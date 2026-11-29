export type WorkoutType = 'Push' | 'Pull' | 'Legs' | 'Upper' | 'Lower' | 'Arms' | 'Core' | 'Full Body';

export const ROTATION_ORDER: WorkoutType[] = ['Push', 'Pull', 'Legs'];
export const EXTRA_TYPES: WorkoutType[] = ['Upper', 'Lower', 'Arms', 'Core', 'Full Body'];
export const ALL_TYPES: WorkoutType[] = [...ROTATION_ORDER, ...EXTRA_TYPES];

export type Equipment = 'dumbbell' | 'pullup-bar' | 'bench';

export interface Settings {
  daysPerWeek: number;
  /** 0 = Sunday ... 6 = Saturday (JS getDay) */
  trainingWeekdays: number[];
  targetMinutes: number;
  dumbbellsLb: number[];
  hasPullUpBar: boolean;
  hasBench: boolean;
  /** Used to count bodyweight exercises toward volume. */
  bodyWeightLb: number | null;
}

export interface Exercise {
  id: string;
  name: string;
  muscles: string[];
  secondary: string[];
  pattern: string;
  /** Required equipment; empty means bodyweight only. */
  equipment: Equipment[];
  kind: 'reps' | 'timed';
  repRange?: [number, number];
  seconds?: number;
  cue: string;
  substitutes: string[];
  /** Conservative starting dumbbell weight (lb, per dumbbell) for an intermediate lifter. */
  startLb?: number;
  /** Dumbbells in use at once: 2 (one per hand, weight is "each") or 1 (weight is the total). Dumbbell exercises only. */
  dumbbells?: 1 | 2;
  /** Done one side at a time: the logged reps (or seconds) count for each arm, leg or side. */
  perSide?: Side;
}

export type Side = 'arm' | 'leg' | 'side';

export interface PlannedExercise {
  exerciseId: string;
  sets: number;
  repTarget?: number;
  seconds?: number;
  suggestedWeightLb: number;
  /** Optional progression note, e.g. slower tempo advice. */
  note?: string;
}

export type DayStatus = 'scheduled' | 'completed' | 'missed' | 'rescheduled' | 'rest' | 'in-progress';

export interface PlannedWorkout {
  date: string;
  type: WorkoutType;
  exercises: PlannedExercise[];
  status: DayStatus;
  estMinutes: number;
}

export interface LoggedSet {
  exerciseId: string;
  setIndex: number;
  weightLb: number;
  reps?: number;
  seconds?: number;
  targetReps?: number;
  targetSeconds?: number;
  completedAt: number;
  edited?: boolean;
}

export interface Session {
  date: string;
  type: WorkoutType;
  startedAt: number;
  completedAt?: number;
  /** Snapshot of the plan taken when the session started. */
  planned: PlannedExercise[];
  sets: LoggedSet[];
  skipped: string[];
  /** Index into planned of the exercise currently shown. */
  cursor: number;
}

export interface Rotation {
  order: WorkoutType[];
  pointer: number;
}

export interface AppState {
  version: 1;
  settings: Settings;
  rotation: Rotation;
  sessions: Record<string, Session>;
  /** Dates where the user tapped "Not today". */
  rescheduled: Record<string, WorkoutType>;
  /** Dates that were scheduled, had no log, and no "Not today" tap. */
  missed: Record<string, WorkoutType>;
  /** User-chosen workout type (or forced training day) for a single date. */
  override: { date: string; type: WorkoutType } | null;
  /** An extra workout picked after today's was done, not started yet. */
  extra: { date: string; type: WorkoutType } | null;
  /** Today-only override of the workout length, in minutes. Set-up keeps the default. */
  minutes: { date: string; value: number } | null;
  /** Equipment turned off for one day only (a missing bar, a dumbbell in use). Set-up keeps the defaults. */
  gear: GearOverride | null;
  /** Workout reminder times. Whether this device actually receives them is a separate, per-device switch. */
  reminders: ReminderPrefs;
  /** Who this is. Set from the account or typed in Set-up; the third tab is named after it. */
  profile: { firstName: string } | null;
  /** Milliseconds, bumped on every change the user makes. 0 means nothing has been changed yet. Drives cloud sync. */
  updatedAt: number;
  /** Last date (YYYY-MM-DD) that has been checked for missed workouts. */
  lastReconciled: string;
  createdAt: string;
}

export interface ReminderPrefs {
  /** The evening before a workout. */
  evening: { on: boolean; time: string };
  /** The morning of a workout. */
  morning: { on: boolean; time: string };
}

export interface GearOverride {
  date: string;
  barOff: boolean;
  benchOff: boolean;
  dumbbellsOff: number[];
}

export interface Slot {
  date: string;
  type: WorkoutType;
  /** Number of earlier slots of the same type in this schedule (drives exercise rotation). */
  occurrence: number;
}
