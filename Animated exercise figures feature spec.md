# Animated exercise figures: feature spec

Oct 12, 2026 · @Nicky

## Goal and scope

Every exercise in the active workout flow gets a looping two-pose animation: a side-view figure moves from the start position to the end position, the working muscles are tinted, and the weight is drawn in the app's accent color.

This extends the existing SPEC.md for the home strength planner (Vite, React, TypeScript, installable PWA, mobile first, clean typographic look). Follow that file's conventions and add no runtime dependencies.

**In scope for v1**

- Monoline side-view figure in SVG, animated by interpolating segment angles between a start pose and an end pose
- One small data file per exercise, with no per-exercise drawing code
- Muscle highlights from a shared region registry
- Held weights (dumbbell, barbell plate) in the accent color; static equipment (pull-up bar, bench) in neutral
- A static start/end pair for reduced motion, library thumbnails, and form review
- A dev preview gallery and automated checks

**Out of scope for v1**

- Front and rear views. Lateral raises, flyes, and similar movements need them and are tracked as v2
- 3D, video, or photographic realism
- Per-user editing of figures, or live form feedback

The approved look comes from a prototype: a deadlift figure with the weight in solid orange, the working muscles in a lighter orange tint, and a loop that holds briefly at the bottom and top. Everything needed to reproduce it is in this document.

## Visual language

The figure is a thick-stroke, monoline body in neutral gray; the only colors are the app's accent (the weight) and a lighter tint of it (the working muscles).

**Canvas**

- One SVG per figure, `viewBox="0 0 380 272"`, transparent background so it sits on any app surface
- Ground line at y = 250, from x = 60 to x = 320, drawn in a hairline neutral
- The figure always faces right
- All strokes use round caps and round joins; no gradients, shadows, blur, or outlines

**Color tokens**

Set these as CSS custom properties on the SVG root so the app theme drives them. Never hardcode colors in TypeScript.

| Token | Used for | Default |
| --- | --- | --- |
| `--fig-accent` | Held weight (dumbbell, barbell plate) | The app's existing accent token; fall back to `#D85A30` |
| `--fig-accent-soft` | Primary working muscles | `color-mix(in srgb, var(--fig-accent) 55%, var(--fig-surface))`, or `#F0997B` |
| `--fig-body` | Limbs, torso, neck | App muted-text token |
| `--fig-surface` | Head and hand fill | App surface token |
| `--fig-prop` | Static equipment (bench, pull-up bar) | App secondary-text token |
| `--fig-ground` | Ground line | App hairline-border token |

**Rules**

- The weight is the most saturated element on screen. It is the thing the user is lifting and logging in lb, so it gets the accent.
- Static equipment is neutral, never accent.
- Secondary muscles use the soft tint at 45% opacity.
- All tokens must resolve correctly in both light and dark mode. Check both in the gallery.

## Figure model

The figure is a chain of rigid segments rooted at the hip, and the absolute angle of each segment is the only thing an exercise has to specify.

**Angle convention**

Degrees in screen space, measured from horizontal. 0° points forward (right), 90° points down, −90° points up, 180° points backward. Angles are absolute rather than joint angles because they are easier to author and to check by eye.

**Segments**

Segment lengths are fixed for every exercise, so limbs never stretch. Units are SVG units in the 380 × 272 canvas.

| Segment | From → to | Length | Stroke width |
| --- | --- | --- | --- |
| `thigh` | hip → knee | 66 | 11 |
| `shin` | knee → ankle | 62 | 11 |
| `foot` | heel → toe, centered 2 below the ankle | 32 | 8 |
| `torso` | hip → shoulder | 74 | 13 |
| `neck` | shoulder → head center | 21 | 6 |
| `upperArm` | shoulder → elbow | 38 | 8 |
| `forearm` | elbow → hand | 34 | 8 |

The head is a circle of radius 12 with a 3-unit stroke and surface fill. The hand is a circle of radius 6 with a 3-unit stroke and surface fill. Only the near-side arm and leg are drawn in v1; unilateral exercises show the working side.

**Pinning**

Solve the pose with the hip at the origin, then translate the whole figure so one joint (the pin) lands on a fixed anchor. This keeps feet on the floor, or hands on the bar, without any hand-tuned hip coordinates.

- `ankle` or `toe`: standing and leg work. Default anchor puts the foot on the ground line.
- `hand`: pull-ups and push-ups. The anchor is the bar position or the floor.
- `hip` or `shoulder`: exercises supported on the floor or a bench, where the body stays put and the arms move.

After pinning, shift the whole animation horizontally by one constant offset so the bounding box of all frames is centered at x = 190. The offset must not change between frames, or the figure will jitter.

**Authoring notes**

- Angles are interpolated as plain numbers, so pick representations where the difference between start and end is under 180°. Otherwise add a `via` pose.
- For a neutral spine, keep the `neck` angle within about 25° of the `torso` angle. When the torso is near horizontal, the neck points up and forward of it.

## Animation data format

Each exercise is one typed object holding two poses, its muscles, and optional equipment; a shared engine turns it into motion.

```ts
type Pt = [number, number];

interface Angles {
  thigh: number;     // hip → knee
  shin: number;      // knee → ankle
  torso: number;     // hip → shoulder
  neck: number;      // shoulder → head center
  upperArm: number;  // shoulder → elbow
  forearm: number;   // elbow → hand
  foot?: number;     // heel → toe, default 0
}

type Pin =
  | { joint: 'ankle' | 'toe'; at?: Pt }   // default: foot on the ground line
  | { joint: 'hand' | 'hip' | 'shoulder'; at: Pt };

type Region =
  | 'glutes' | 'hamstrings' | 'quads' | 'calves'
  | 'lowerBack' | 'upperBack' | 'lats' | 'chest' | 'abs'
  | 'frontDelts' | 'sideDelts' | 'rearDelts'
  | 'biceps' | 'triceps' | 'forearms';

interface Held {
  kind: 'dumbbell' | 'barbell';  // barbell = plate seen end-on
  view?: 'end-on' | 'side';      // dumbbell only; 'side' = axis perpendicular to forearm
}

type Prop =
  | { kind: 'pullUpBar'; at: Pt }
  | { kind: 'bench'; at: Pt; angle?: number };  // degrees, 0 = flat

interface ExerciseAnimation {
  id: string;           // must match the planner's exercise id
  pin: Pin;
  start: Angles;
  end: Angles;
  via?: Angles;         // optional pose at the midpoint for non-linear paths
  held?: Held;          // moves with the hand, drawn in --fig-accent
  props?: Prop[];       // static, drawn in --fig-prop
  primary: Region[];
  secondary?: Region[];
  timing?: { holdStart: number; toEnd: number; holdEnd: number; toStart: number };  // ms
  easing?: 'cubic' | 'sine' | 'linear';  // default 'cubic'
  thumbPose?: 0 | 1;    // frame for static thumbnails, default 1
  alt: string;          // accessible description of the movement
}
```

**Timeline**

The loop is: hold at the start pose, move to the end pose, hold, move back. Defaults in milliseconds: `holdStart` 500, `toEnd` 1500, `holdEnd` 600, `toStart` 1900, so one rep takes 4.5 seconds. Lowering is slower than lifting. These defaults assume start → end is the lifting phase (deadlift, row, curl, press, pull-up). For exercises that begin standing and descend (squat, lunge), swap `toEnd` and `toStart`.

Easing is ease-in-out cubic: `e(t) = t < 0.5 ? 4t³ : 1 − (−2t + 2)³ / 2`. Interpolate each angle linearly using `e`; with a `via` pose, interpolate start → via over the first half of `e` and via → end over the second half.

**Reference solver**

```ts
const SEG = { thigh: 66, shin: 62, torso: 74, neck: 21, upperArm: 38, forearm: 34, halfFoot: 16 };
const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: Pt, len: number, deg: number): Pt =>
  [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];

function solve(a: Angles) {            // hip at the origin
  const hip: Pt = [0, 0];
  const knee = step(hip, SEG.thigh, a.thigh);
  const ankle = step(knee, SEG.shin, a.shin);
  const shoulder = step(hip, SEG.torso, a.torso);
  const head = step(shoulder, SEG.neck, a.neck);
  const elbow = step(shoulder, SEG.upperArm, a.upperArm);
  const hand = step(elbow, SEG.forearm, a.forearm);
  const mid: Pt = [ankle[0], ankle[1] + 2];
  const heel = step(mid, -SEG.halfFoot, a.foot ?? 0);
  const toe = step(mid, SEG.halfFoot, a.foot ?? 0);
  return { hip, knee, ankle, heel, toe, shoulder, head, elbow, hand };
}
```

Per frame: timeline → `p`, ease → `e`, interpolate angles, `solve`, translate so the pin joint sits on its anchor, then add the constant centering offset. The default ground anchors are ankle y = 244 and toe y = 246, which put the bottom of the foot on y = 250.

**Worked example: deadlift**

This is the approved prototype, with the load drawn as a barbell plate. The first dumbbell exercises will need their own poses; this one is here to lock the math.

```ts
export const deadlift: ExerciseAnimation = {
  id: 'deadlift',
  pin: { joint: 'ankle' },
  start: { thigh: 16.3, shin: 106.1, torso: -6.3,   neck: -33.7, upperArm: 99.5, forearm: 99.5 },
  end:   { thigh: 89.1, shin: 92.8,  torso: -93.05, neck: -84.3, upperArm: 80.3, forearm: 80.3 },
  held: { kind: 'barbell' },
  primary: ['glutes', 'hamstrings', 'lowerBack'],
  alt: 'Deadlift: hinge at the hips with a flat back, then stand tall with the bar at the hips.',
};
```

Golden test: with the ankle pinned at (88, 244) and no centering offset, the start pose gives hip ≈ (41.7, 165.9) and hand ≈ (103.5, 228.8). The end pose gives hip ≈ (90.0, 116.1) and hand ≈ (98.3, 113.2). Tolerance ±0.5.

## Muscle highlights and equipment

Muscles come from a shared registry of shapes drawn in each segment's own frame, so a highlight turns with the limb and never needs per-exercise coordinates.

**Local frame**

For a segment pointing at angle θ, the along-axis is (cos θ, sin θ). The front direction is (sin θ, −cos θ) for segments that hang down in a neutral stance (thigh, shin, upperArm, forearm) and (−sin θ, cos θ) for segments that rise (torso, neck). In both cases front points the way the figure faces when standing, and back is the opposite. In a deadlift hinge the torso is near horizontal, so front points down and back points up, which is correct.

**Region registry**

These are starting values, drawn as strokes on top of the body segment or as circles at a joint. Expect to tune them in the gallery on a phone.

| Region | Shape | Along segment | Width or radius | Offset |
| --- | --- | --- | --- | --- |
| `glutes` | circle at hip | n/a | r 10 | back 5 (torso frame) |
| `hamstrings` | thigh | 0 – 0.88 | 12 | back 1.5 |
| `quads` | thigh | 0.1 – 0.9 | 12 | front 1.5 |
| `calves` | shin | 0.1 – 0.7 | 12 | back 1.5 |
| `lowerBack` | torso | 0 – 0.45 | 13 | none |
| `upperBack` | torso | 0.55 – 1 | 13 | back 1 |
| `lats` | torso | 0.3 – 0.8 | 14 | back 1.5 |
| `chest` | torso | 0.5 – 0.95 | 14 | front 1.5 |
| `abs` | torso | 0.05 – 0.5 | 14 | front 1.5 |
| `frontDelts` | circle at shoulder | n/a | r 8 | front 4 |
| `sideDelts` | circle at shoulder | n/a | r 8 | none |
| `rearDelts` | circle at shoulder | n/a | r 8 | back 4 |
| `biceps` | upperArm | 0.15 – 0.85 | 9 | front 1 |
| `triceps` | upperArm | 0.15 – 0.85 | 9 | back 1 |
| `forearms` | forearm | 0.1 – 0.9 | 9 | none |

Primary regions draw in `--fig-accent-soft`. Secondary regions use the same color at 45% opacity.

**Held weights (accent)**

All held weights are centered on the hand and drawn behind the body, with the hand circle on top.

- Barbell: a plate seen end-on, outer ring r 20 (stroke 4), inner ring r 8 (stroke 1.5), hub dot r 3, filled with the accent at 18% opacity
- Dumbbell, end-on (palms forward or back, such as curls and overhead presses): the same construction at r 13, inner ring r 5, hub r 2.5
- Dumbbell, side (neutral grip, such as hammer curls): a 26-unit handle at stroke 4 with two rounded heads (8 × 16) at its ends, axis perpendicular to the forearm

**Static equipment (neutral, `--fig-prop`)**

- Pull-up bar: a 120-unit horizontal line at stroke 5 with short uprights rising off the canvas. The `hand` pin sits on it.
- Bench: a 150 × 10 rounded bar at its position and angle with two vertical legs to the ground line. Not needed for the first batch, since the home setup is dumbbells and a pull-up bar, but the type is reserved.

**Draw order**

Ground and static equipment, held weight, body segments (foot, shin, thigh, torso, upperArm, forearm, neck), head, muscle overlays, hand circle.

## Components and rendering

All motion math lives in pure functions with no DOM dependency, and a thin React layer writes the result to SVG attributes once per frame.

**File layout**

```
src/figures/
  types.ts              Angles, ExerciseAnimation, Region, Prop
  skeleton.ts           SEG lengths, solve(), pinning, centering, lerpAngles()
  timeline.ts           phase timing and easing, pure
  regions.ts            region registry
  ticker.ts             one shared requestAnimationFrame loop
  ExerciseFigure.tsx    animated component
  ExercisePosePair.tsx  static start/end pair
  exercises/            one data file per exercise, plus index.ts registry
  gallery/              dev-only preview page
  check.ts              automated checks, run by npm run check:figures
```

**Rendering rules**

- Plain SVG. No animation library and no new dependencies.
- React renders the static structure once. A shared ticker updates `<line>` and `<circle>` attributes through refs, with no React state changing per frame.
- One `requestAnimationFrame` loop drives every mounted figure and stops when none are running.
- Each figure pauses when the tab is hidden (`visibilitychange`), when it is offscreen (`IntersectionObserver`), when the user paused it, or when reduced motion is on.
- Frame work per figure is math plus about 20 attribute writes, and should stay well under 1 ms.
- Skeleton, timeline, and region code are pure and shared by the animated component, the static pair, the gallery, and the checks.

**Component API**

```ts
<ExerciseFigure
  exerciseId='deadlift'   // or animation={...}
  paused={false}
  pose={undefined}        // 0..1 renders one static frame; used for thumbnails and scrubbing
  size='md'               // 'sm' | 'md' | 'lg', sets max height only
/>

<ExercisePosePair exerciseId='deadlift' />   // start and end side by side, labeled
```

**Behavior details**

- The SVG is `width: 100%` with `aspect-ratio: 380 / 272`. Size is capped by the parent, never by the component.
- The timeline resets to the start pose when `exerciseId` changes.
- Colors come only from the `--fig-*` tokens on the SVG root.
- `role='img'` with `aria-label` taken from the exercise's `alt`.
- An exercise with no animation entry renders nothing and takes no space, so the layout does not jump.

## Integration in the active workout flow

The figure sits at the top of the active-exercise screen, above the set logger, and loops quietly while the user lifts.

- **Placement:** full width at the top of the exercise card, capped at about 40% of the viewport height. The set rows and weight and rep inputs sit below it, unchanged.
- **Autoplay:** the loop starts when the exercise screen appears and always begins at the start pose.
- **Controls:** tapping the figure toggles pause. Add a small play/pause icon button in the bottom-right corner with a 44 px hit area, so the control is discoverable.
- **Reduced motion:** when `prefers-reduced-motion` is set, show the start pose with a play button instead of autoplaying. Tapping play still works.
- **Exercise detail and library:** show `ExercisePosePair` (start and end, labeled Start and Finish) in the detail sheet for form review. List rows use a small static `ExerciseFigure` at `thumbPose`, with no animation.
- **Switching exercises:** the new figure replaces the old one with the timeline reset. No transition is required.
- **One animation at a time:** only the active-exercise screen animates. Everything else is static, to keep the PWA light on battery.
- **Offline:** exercise data is bundled statically (about 1 KB each). No network requests.
- **Missing data:** if an exercise has no animation yet, the figure area is hidden and the screen renders as it does today.

Later idea, not for v1: sync the loop speed to a tempo setting or the rest timer.

## Validation and acceptance criteria

A figure is done when it passes the automated checks and looks right on a phone in both light and dark mode.

**Preview gallery**

A dev-only route, for example `/dev/figures`, shows every exercise as a grid at phone width (390 px). Each cell animates and has these toggles:

- Light and dark mode
- Static frames at start, midpoint, and end side by side
- Joint dots and angle readouts over the figure
- Pause all

The gallery is the review surface. Each batch ends with it running.

**Automated checks** (`npm run check:figures`, using the pure functions, sampling 21 frames per exercise)

1. Every segment length stays constant across frames, within 0.01.
2. All body, weight, and equipment points stay inside the safe area x 12–368, y 8–262, so nothing clips.
3. No body or weight point falls below the ground line (y = 250) by more than 0.5. For ground-pinned exercises, the pinned joint is within 0.5 of its anchor on every frame.
4. Floor exercises such as push-ups: hands and toes are both within 1.5 of the ground at the start and end poses.
5. For each angle, the start to end difference is under 180°, or a `via` pose is supplied.
6. The deadlift golden test in the data format section passes.
7. Every exercise has a non-empty `alt`, at least one primary region, and an `id` that exists in the planner's exercise list.

**Visual review checklist** (human, on a phone)

- Spine reads as neutral in both poses; head follows the line of the torso
- Knees and elbows bend the right way and stay plausible mid-motion
- The weight is clearly the most saturated element; the tinted muscles are readable at arm's length
- The loop feels like a rep: a held bottom and top, with lowering slower than lifting
- Same line weight, proportions, and accent usage across all exercises

**Done for v1**

- The component renders in the active-exercise screen and in the detail sheet, with reduced-motion handling
- All checks pass, and the gallery shows every authored exercise in light and dark mode
- The production build adds no new runtime dependencies and the figure code stays small (a few KB gzipped, plus about 1 KB per exercise)

## Rollout plan

Build the engine and four pilot exercises first, review them on a phone, lock the style, then author the rest in batches.

**Working agreement**

- Read this spec and SPEC.md in full before writing code.
- TypeScript strict, no new runtime dependencies, existing project conventions.
- Stop at the end of each phase with the checks passing and the gallery running, summarize what changed, and wait for review.
- One exercise per commit, so any figure can be reverted on its own.

**Phase 1: engine, pilots, and integration**

Build the skeleton, timeline, region registry, ticker, both components, the gallery, and the checks. Wire `ExerciseFigure` into the active-exercise screen for the pilots. The pilots are the dumbbell Romanian deadlift, pull-up, standing dumbbell overhead press, and push-up, chosen because each stresses a different part of the model:

| Pilot | What it tests |
| --- | --- |
| Dumbbell Romanian deadlift | Hip hinge, ankle pin, end-on dumbbell, glutes and hamstrings |
| Pull-up | Hand pin on a bar, no held weight, lats and biceps |
| Standing dumbbell overhead press | Elbow motion, arms overhead, delts and triceps |
| Push-up | Floor exercise, near-horizontal body, chest and triceps |

**Phase 2: style lock**

The pilots are reviewed on a phone in light and dark mode. Changes to line weights, proportions, tints, or muscle shapes are made once, in the tokens and the region registry, never per exercise. Do not start Phase 3 until the style is approved.

**Phase 3: full library**

Take the exercise list from the planner's existing data for the push, pull, and legs days; do not invent exercises. Author in batches of about six, run the checks, and stop for gallery review after each batch. Movements that need a front view (lateral raises, flyes, face pulls) are skipped in v1 and listed in a `figures-v2.md` note; those exercises render without a figure.

**Open items**

- The name of the app's accent token. Until it is known, the tokens fall back to `#D85A30` and `#F0997B`.
- Confirmation of the four pilot exercises above.
