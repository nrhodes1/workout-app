# Home Strength Planner: Build Spec

A mobile-first PWA that plans self-guided, at-home strength workouts, guides you through them full-screen, and keeps the calendar adjusted when life gets in the way.

## Decisions (from planning Q&A)

| Area | Decision |
|---|---|
| Goal | Build muscle (hypertrophy): mostly 6-15 reps, 3-4 sets |
| Experience | Intermediate |
| Default split | Push / Pull / Legs, repeating |
| Days per week | User setting in-app (default 4, range 2-6) |
| Equipment | Dumbbells (entered as a list of weights) and a pull-up bar; bodyweight always available |
| Workout length | User setting (target minutes) that sizes the number of exercises |
| Missed day | "Not today" shifts the skipped workout and everything after it forward |
| Storage | Browser only (IndexedDB or localStorage), no accounts, works offline |
| Logging | Log weight and reps per set; app suggests progression |
| Rest timer | None |
| Exercise library | Built-in, tagged by muscle group and equipment, auto-picked and rotated |
| Stack | Vite + React + TypeScript, installable PWA with offline support |
| Units | Pounds (lb) |
| Look | Clean and typographic: editorial, generous whitespace, strong type, restrained palette |

## Screens

### 1. Today
- Header: date, workout type (a **dropdown** to change it), estimated duration.
- Changing the type swaps today's workout and re-plans all future days (see Scheduling).
- **Equipment needed**: derived list for this workout (e.g. "Dumbbells, pull-up bar").
- **Exercise list**: name, sets x rep target (or time for timed holds), suggested weight from the user's dumbbells.
- Primary button: **Start workout**. Secondary: **Not today**.
- State variants: not started, in progress (resume), completed (summary), rest day.

### 2. Workout mode (full screen)
- One exercise at a time. Shows exercise name, "Set 2 of 4", target reps, suggested weight, and a short form cue.
- Inputs for actual weight and reps, pre-filled with the target. Reps use a large **- / +** stepper (tap the number to type it), so you can quickly record 8 instead of the planned 10 before hitting Done. The same applies to weight.
- The reps and weight steppers (or the countdown) and a single set bar are pinned to the bottom of the screen; the name, figure and cue scroll above them.
- The set bar shows every set of the current exercise in order. The current set is a wide **Complete set N** pill that logs the values shown and advances; logged sets are circles showing reps over weight (tap one to correct it without leaving the screen); sets still to come are disabled outlines. Once every set is logged the pill reads **Next exercise** (or **Finish** on the last one).
- For timed exercises, the actual time held is recorded and can be edited the same way (e.g. you stopped the plank at 42s of 60s).
- **Timed exercises** (plank, wall sit, etc.): a **Start** button, then a visible countdown, then it auto-completes the set and advances.
- Back / skip exercise controls, progress indicator, and an exit that saves progress.
- Final screen: workout summary (sets, volume), then back to Today. The summary lists each exercise with its logged sets, and every set is tappable to edit before you finish.

### 3. Calendar
- **Weekly overview** as the default view, with a month view available.
- Each day shows workout type and a status: scheduled, completed, missed, rescheduled ("Not today"), or rest.
- Tapping a day opens its details (past: what was logged; future: planned exercises).
- **Editing the log**: on a completed day, every logged set (reps or time, and weight) can be edited after the fact, so the history stays accurate if you misentered something or remembered a different number later. Edited sets show a subtle "edited" marker. Planned vs. actual is visible side by side (e.g. target 10, did 8).
- Editing a past set never changes the schedule; it only changes the log, and the figures derived from it (volume, last performance, progression suggestions).

### 4. Home set-up
- Dumbbell list: add or remove individual weights (lb), e.g. 10, 15, 20, 25, 35.
- Pull-up bar: toggle.
- Settings: days per week, which weekdays are training days, target workout length, units fixed to lb.
- Data: export / import JSON backup, reset.

## Scheduling logic

- The plan is an ordered rotation of workout types (Push, Pull, Legs, repeating). Training-day slots come from the days-per-week and weekday settings.
- A pointer marks the next workout in the rotation. Future calendar days are always **regenerated** from that pointer onto the upcoming training-day slots, so there is no hand-maintained schedule to corrupt.
- **Not today**: mark today "rescheduled", keep the pointer on the skipped workout, and regenerate. The skipped workout lands on the next slot, and everything after it moves back.
- **Change today's type**: set today's workout to the chosen type, move the pointer to continue the rotation after that type, and regenerate.
- **Missed** (a past scheduled day with nothing logged and no "Not today" tap): recorded as missed on the calendar and treated like a skip for planning, so the workout is not lost.
- Extra types available in the dropdown beyond the rotation: Upper, Lower, Arms, Core, Full Body.
- Completed days are immutable history; only future days are regenerated.

## Exercise selection

- Library of roughly 60-80 exercises. Each has: id, name, primary and secondary muscles, movement pattern, required equipment, type (reps or timed), default rep range, form cue, and substitutes.
- Filter by owned equipment. No bench, so use floor-based variants (floor press, hip thrusts on floor, etc.).
- Per workout type, select a balanced mix (compound first, isolation after), sized to the target duration. Assume about 6-8 minutes per exercise at 3-4 sets when sizing, since there is no rest timer.
- Rotate selections across weeks so sessions of the same type vary, while keeping core lifts consistent enough to track progress.

## Progression

- Rule: double progression. Work within the rep range; when every set hits the top of the range at a given weight, suggest the next heavier dumbbell **from the user's list**. If the next weight is a large jump, keep the weight and suggest slower tempo or extra reps instead.
- Suggested weight for an exercise comes from the last logged performance, falling back to a conservative default when there is no history.
- Progression always reads the **actual** logged reps and weight, including any edits. If you edit a past set, the next suggestion is recalculated from the corrected numbers. Falling short of the rep target on any set holds the weight steady rather than increasing it.
- Show last performance ("Last time: 25 lb x 10, 10, 9") in workout mode.

## Data model (sketch)

```ts
Settings { daysPerWeek, trainingWeekdays[], targetMinutes, dumbbellsLb[], hasPullUpBar }
Exercise { id, name, muscles[], pattern, equipment[], kind: 'reps'|'timed', repRange|seconds, cue, substitutes[] }
PlannedWorkout { date, type, exercises: PlannedExercise[], status }
PlannedExercise { exerciseId, sets, repTarget|seconds, suggestedWeightLb }
Session { date, type, startedAt, completedAt, sets: LoggedSet[] }
LoggedSet { exerciseId, setIndex, weightLb, reps|seconds, completedAt }
Rotation { order: WorkoutType[], pointer }
```

## Build phases for Claude Code

1. **Scaffold**: Vite + React + TS, routing, PWA manifest and service worker, design tokens (type scale, palette, spacing).
2. **Data layer**: storage wrapper, settings, exercise library JSON, export/import.
3. **Set-up screen**: dumbbell list, pull-up bar, days per week, target length.
4. **Planner**: rotation, slot generation, workout builder (equipment filter, duration sizing), regeneration function with unit tests.
5. **Calendar**: weekly and month views, status rendering.
6. **Today view**: overview, type dropdown, Not today, resume states.
7. **Workout mode**: full-screen flow, set logging, timed exercise countdown, summary.
8. **Progression**: last-performance lookup and suggestion rule.
9. **Polish**: offline testing, install prompt, safe-area insets, large tap targets, accessibility.

## Acceptance criteria

- Works at 375px width, one-handed use, no horizontal scroll, installable and usable offline.
- Tapping **Not today** moves that workout to the next slot and shifts all later workouts by one slot; completed history is untouched.
- Changing today's type via the dropdown updates today and regenerates the future week without errors.
- Workouts only include exercises possible with the saved equipment; editing equipment affects future (not past) workouts.
- Timed exercise: Start, countdown, auto-complete, advance.
- Logged weights and reps persist across reloads and drive the next suggestion.
- Actual reps (and weight, or held time for timed exercises) can be changed on any set during a workout, from the summary, and later from the calendar's past-day view. Edits persist, show an "edited" marker, and never alter the schedule.
- After editing a past set, the next suggested weight and the "last time" display are recalculated from the corrected numbers.
- Unit tests cover set editing: editing reps updates the log and derived volume, a shortfall holds the suggested weight, and edits do not trigger schedule regeneration.
- Planner regeneration is covered by unit tests (skip, change type, missed day, changed days per week).

## Defaults assumed (not yet confirmed)

- Default 4 training days per week (Mon, Tue, Thu, Sat), editable.
- Weeks start on Monday.
- Warm-up sets are not generated; a one-line warm-up note appears on the Today view.
- No notifications or reminders in v1.
- Dark mode follows system setting.
- Palette: off-white paper, near-black ink, one accent color; a single serif or grotesque display face with a clean sans for UI.

## Out of scope for v1

Accounts and cross-device sync, rest timer, custom exercises, other equipment (bands, bench, kettlebells), charts and long-term analytics, sharing.
