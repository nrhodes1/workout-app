# Animated exercise figures: feature spec

Oct 12, 2026 · @Nicky

## Goal and scope

Every exercise in the active workout flow gets a looping two-pose animation: a side-view figure moves from the start position to the end position, the working muscles are tinted, and the weight is drawn in the app's accent color.

This extends the existing SPEC.md for the home strength planner (Vite, React, TypeScript, installable PWA, mobile first, clean typographic look). Follow that file's conventions and add no runtime dependencies.

**In scope for v1**

- Illustrated side-view figure in SVG (contoured limbs, shoes, head, hair), animated by interpolating segment angles between a start pose and an end pose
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

The figure is an outlined, lightly illustrated body on the app surface; the only colors are the app's accent (the weight) and a lighter tint of it (the working muscles). Rendering details are in the Illustrated rendering section.

**Canvas**

- One SVG per figure, `viewBox="0 0 380 272"`, transparent background so it sits on any app surface
- Ground line at y = 250, across the canvas, drawn inside the fit group with a non-scaling hairline stroke in a neutral (hanging exercises such as the pull-up have no ground line)
- The figure always faces right
- All strokes use round joins; no gradients, blur, or drop shadows. The only soft element is a 10% ground shadow under floor and standing figures

**Color tokens**

Set these as CSS custom properties on the SVG root so the app theme drives them. Never hardcode colors in TypeScript.

| Token | Used for | Default |
| --- | --- | --- |
| `--fig-accent` | Held weight (dumbbell, barbell plate) | The app's existing accent token; fall back to `#D85A30` |
| `--fig-accent-soft` | Primary working muscles | `color-mix(in srgb, var(--fig-accent) 55%, var(--fig-surface))`, or `#F0997B` |
| `--fig-body` | Body outline, hair, sole, eye | App primary-text token |
| `--fig-surface` | Body, head, and hand fill | App surface token |
| `--fig-prop` | Static equipment (pull-up bar) and far-side limb outlines | App secondary-text token |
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

| Segment | From → to | Length |
| --- | --- | --- |
| thigh | hip → knee | 66 |
| shin | knee → ankle | 62 |
| foot | shoe about 32 long, rotated about the ankle by foot | 32 |
| torso | hip → shoulder | 74 |
| neck | shoulder → head center | 21 |
| upperArm | shoulder → elbow | 38 |
| forearm | elbow → hand | 34 |

The head is a circle of radius 10.4 with a small nose, a hair crescent, and an eye dot. The hand is a fist capsule with three finger bars (or a flat slab on the floor for push-ups). Only the near arm and leg are solid; the far-side limbs are drawn as a second, lighter copy offset by (−4, −1). Unilateral exercises show the working side.

**Pinning**

Solve the pose with the hip at the origin, then translate the whole figure so one joint (the pin) lands on a fixed anchor. This keeps feet on the floor, or hands on the bar, without any hand-tuned hip coordinates.

- `ankle`: standing and leg work, with the anchor putting the sole on the ground line (y = 250). Push-ups also pin the ankle, with the shoe rotated about 62° so only the toe touches the floor (anchor y = 230.2).
- `hand`: pull-ups. The anchor is the bar position. Push-ups instead fix the hands with `ik` (see Illustrated rendering), since the hands stay planted while the body angle changes.
- `hip` or `shoulder`: exercises supported on the floor or a bench, where the body stays put and the arms move.

After pinning, fit the animation to the canvas with one constant transform per exercise (scale s ≤ 1, translation tx, ty) so the bounding box of all frames, including held weights and the ground line, is centered in the 380 × 272 canvas with margins of 12 horizontally and 8 vertically. Compute the scale as min(1, 256 / height, 356 / width). Hanging and overhead exercises shrink slightly: pull-up s = 0.87 and overhead press s = 0.82 in the reference. The offset must not change between frames, or the figure will jitter.

**Authoring notes**

- Angles are interpolated as plain numbers, so pick representations where the difference between start and end is under 180°. Otherwise add a `via` pose.
- For a neutral spine, keep the `neck` angle within about 25° of the `torso` angle. When the torso is near horizontal, the neck points up and forward of it.

## Illustrated rendering

The figure is drawn as filled, outlined shapes built from the same segment angles. The attached reference implementation (figures-reference.html) is the source of truth for every number below; port it, don't redraw it.

**Contoured limbs.** Each limb and the torso is a closed Catmull-Rom spline through station profiles. A station is \[t, back, front\]: a position along the segment (0 to 1) and the half-widths behind and in front of its axis, measured along the segment's local front vector. End caps extend past the joints by a few units so joints overlap cleanly.

```ts
const PROFILES = {              // [t, back, front]
  thigh:    [[0, 8.6, 8.4], [0.28, 9.4, 9.6], [0.6, 7.8, 8.2], [0.88, 5.6, 6.0], [1, 5.2, 5.4]],      // caps [7, 5.4]
  shin:     [[0, 5.2, 5.2], [0.18, 6.8, 5.2], [0.42, 6.4, 4.6], [0.78, 4.0, 3.7], [1, 3.7, 3.6]],     // caps [5, 3.8]
  torso:    [[0, 9.0, 8.0], [0.1, 9.6, 8.6], [0.28, 8.2, 8.4], [0.5, 9.2, 10.2], [0.7, 11.0, 11.6], [0.88, 9.6, 9.0], [1, 6.8, 6.8]], // caps [8, 6]
  upperArm: [[0, 5.0, 5.2], [0.3, 5.2, 5.4], [0.7, 4.1, 4.4], [1, 3.7, 3.8]],                        // caps [4, 3]
  forearm:  [[0, 3.8, 3.9], [0.25, 4.4, 4.5], [0.7, 3.4, 3.4], [1, 2.7, 2.7]],                       // caps [3, 2]
};
```

The glute is a circle of radius 8.5 centered 3.5 units from the hip, away from the thigh and torso fronts. The neck is a tapered capsule (radii 4.8 to 4.2) and the head a circle of radius 10.4.

**Silhouette and line weights.** Draw every part's outline (stroke) first, then every fill, so overlapping parts read as one silhouette with no internal seams. Body outline 5, arm outline 3.6, far-side limbs 3.2, finger bars 1.3, plate and dumbbell stroke 4. Outlines use `--fig-body`, fills use `--fig-surface`.

**Hands.** The fist is a capsule (radii 3.8 to 4.7) along the forearm axis with three finger bars drawn on top of it (capsules of radius 1.6, spaced at −3.6, −0.3, and 3.0 along the fist, thin 1.3 outline). For floor exercises (`hand: 'flat'`) the hand is a flat 11 × 6.8 slab on the floor and has no finger bars.

**Feet, head, and face.** The shoe is a fixed profile rotated by `foot` about the ankle, with a darker sole stripe. The head carries a small nose circle in the facing direction, a hair crescent whose control point sits 0.55 of the radius behind the center, and a 1.2 radius eye dot. The facing direction leans with the neck: it is rotated by 0.7 × (neck + 90°).

**Far-side limbs.** Draw the far arm and leg as a second copy of the near ones, offset by (−4, −1), with `--fig-prop` outlines at 3.2 and a muted fill, behind the near body.

**Muscle highlights.** Highlights are clipped to the silhouette (an SVG clipPath built from the body shapes, or from the arm shapes for arm regions) so they can never spill outside the limb. Body regions draw above the body and below the arm; arm regions draw above the arm and below the fist.

**Arms solved to a fixed hand (`ik`).** Push-ups need planted hands while the body angle changes. When `ik: { hand, side }` is present, ignore the authored `upperArm` and `forearm` angles and solve a two-link chain from the shoulder to the absolute target `hand`: with d the shoulder-to-hand distance clamped to \[|L1 − L2| + 0.01, L1 + L2 − 0.01\], the shoulder angle offset is acos((L1² + d² − L2²) / (2 · L1 · d)); `side` (1 or −1) picks which way the elbow bends. Author the body angles so the shoulder never goes out of reach (the push-up top pose puts the shoulder 71.6 above the hand).

**Strict layer order.** Real weights are gripped from behind, so the near plate or dumbbell covers the hand; nothing draws a fist on top of it. The full order is under Draw order in the muscle section.

## Front view

Exercises where the movement happens side to side (lateral raises, reverse flyes, shrugs, wide stances, side bends) are drawn from the front, because the side view hides them. A front-view exercise sets `front: true` and uses its own small model and renderer, `shapesF` and `frameF` in the reference implementation. It shares the palette, line weights, muscle tint, equipment look, and timeline with the side view, so figures from both views look like one set.

**Model.** The figure faces the viewer, centered at x = 190. Segment lengths are the same as the side view. The pelvis is the root, with hips at ±10 from its center and shoulders at ±25 from the shoulder midpoint. Front-view widths are larger than the side-view depths, because a body is wider than it is deep: the torso is 36 to 51 wide, thighs up to 25, calves up to 17, upper arms 15, and the head an ellipse of 20.8 × 24. The neck is 24 from shoulder midpoint to head center. Leg and arm angles are measured in the screen plane from straight down, with positive meaning outward, and the left side mirrors the right.

- **Legs are solved, not authored.** Each foot is planted at `feet[i]` (an x offset from center, on the ground line), and a two-link solve places the knee so it bends outward. Lowering the pelvis (`pelvis[1]`) therefore bends the knees with the feet staying put, which is what a sumo squat or lateral lunge needs. Moving `pelvis[0]` and one foot together gives a lateral lunge.
- **Arms are authored** as one pair `arm: [upperArm, forearm]`, mirrored to both sides. A forearm angle above 180 points up and inward, which is how the goblet hold brings both hands to the chest.
- **Torso** takes `lean` (degrees from vertical, positive to the screen right, pivoting at the pelvis) for side bends, and `scale` to shorten it for a bent-over view, with `head` to place the head relative to the shoulders. `shrug` lifts both shoulders.
- **Held weights.** `held: 'both'` or `'R'` draws the end-on dumbbell (r 13) at the hands, over the arm. `held: 'vert'` draws the goblet dumbbell between the hands, under the arms.

**Regions** in this view: `sideDelts`, `rearDelts` and `frontDelts` (circles at the shoulders), `traps`, `chest`, `lats`, `obliques`, `abs`, `quads`, `adductors`, `forearms`. They use the same clip-to-silhouette and opacity rules as the side view. `calves` is not drawn in this view.

```ts
latraise: { front: true, held: 'both', primary: ['sideDelts'], secondary: ['traps'],
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [4, 4] },
  end:   { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [88, 78] },
  timing: [500, 1100, 400, 1700], view: { s: 1, tx: 0, ty: 7, ground: true } },
shrug:    { front: true, held: 'both', primary: ['traps'], secondary: ['forearms'],
  start: { /* as latraise */ arm: [3, 3], shrug: 0 }, end: { /* as latraise */ arm: [3, 3], shrug: 12 },
  timing: [400, 700, 500, 1000], view: { s: 0.989, tx: 2, ty: 10.8, ground: true } },
revfly:   { front: true, held: 'both', head: [0, 2], primary: ['rearDelts', 'traps'],
  start: { lean: 0, scale: 0.55, shrug: 0, pelvis: [0, 6], feet: [-14, 14], arm: [8, 8] },
  end:   { lean: 0, scale: 0.55, shrug: 0, pelvis: [0, 6], feet: [-14, 14], arm: [88, 84] },
  timing: [500, 1100, 400, 1700], view: { s: 1, tx: 0, ty: -18.7, ground: true } },
sumo:     { front: true, held: 'vert', primary: ['quads', 'adductors'],
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 12], feet: [-62, 62], arm: [25, 250] },
  end:   { lean: 0, scale: 1, shrug: 0, pelvis: [0, 58], feet: [-62, 62], arm: [25, 250] },
  timing: [600, 1800, 500, 1200], view: { s: 1, tx: 0, ty: 1, ground: true } },
latlunge: { front: true, held: 'vert', primary: ['quads', 'adductors'],
  start: { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0],     feet: [-14, 14], arm: [25, 250] },
  end:   { lean: 0, scale: 1, shrug: 0, pelvis: [-60, 37], feet: [-72, 32], arm: [25, 250] },
  timing: [600, 1500, 500, 1200], view: { s: 1, tx: 30, ty: 7, ground: true } },
sidebend: { front: true, held: 'R', primary: ['obliques'], secondary: ['abs'],
  start: { lean: 0,  scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  end:   { lean: 20, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-14, 14], arm: [3, 3] },
  timing: [500, 1100, 400, 1500], view: { s: 1, tx: -11.9, ty: 7, ground: true } },
```

The bent-over reverse fly is the weakest drawing: a hinged torso seen from the front is foreshortened, so the figure reads as a short torso with the head tucked between the shoulders. Review it on a phone before relying on it.

## Back view

Exercises whose working muscles are on the back of the body (pull-ups, chin-ups, shrugs, calf raises, reverse flyes, squats) are drawn from behind. Back view reuses the front-view engine: set `front: true` and `back: true`. The head draws hair only (no eyes or mouth), and the figure uses the same pelvis-rooted rig, planted feet and arm angles as the front view.

Additions on top of the front-view fields:

- `grip` and `barY`: hands are fixed on a pull-up bar at x = CX ± grip, y = barY, solved by arm IK; the bar and its uprights draw behind the body. Wide-grip is 48, chin-up is 22.
- `hang`: the ankles hang at pelvis + (feet x, hang), so the legs dangle from the body instead of standing on the floor. Pair it with `view.ground: false`, which skips the ground line and shadow.
- `lift`: a heel raise in pixels; the ankle rises and the shoe stretches to 9 + lift tall.
- New muscle regions: `glutes`, `upperBack`, `lowerBack`, `hamstrings`, `calves`, and `triceps` (drawn on the arm layer). `lats` is wider when `back` is set.

Six back-view exercises are authored: wide-grip pull-up (`bpullup`), chin-up (`bchinup`), shrug (`bshrug`), calf raise (`bcalf`), reverse fly (`brevfly`) and dumbbell squat (`bsquat`). Their `view` transforms come from the same fit script as the front view; the pull-up fit includes the bar. The data is in the reference implementation (`geomf.js`, `FEX`). Known weak spots: in the dumbbell squat the dumbbells hide the glutes at the bottom, and the reverse fly has the same foreshortened-torso issue as its front view.

## Today view: muscle map

The Today screen shows one large figure pair, front and back, with every muscle the day's workout targets highlighted. It reuses the same muscle regions and drawing engine as the exercise animations, so no new artwork is needed.

- **Data:** the day's primary muscles are the union of every exercise's `primary` list. The secondary muscles are the union of every `secondary` list, minus anything already primary. Primary draws at full tint and secondary at 45%, the same as in the animations.
- **Engine call:** `bodyMap(primary, secondary, back, uid)` returns the SVG group for one standing figure. It builds a static pose (`still: true` draws at full opacity instead of pulsing, arms slightly out, feet apart, `ground: false`) and passes it to `frameF`. Call it twice, with `back` false and true, and give each call its own `uid` so the clip-path ids don't collide. The page maps the CSS variables the engine uses (`--text-primary`, `--text-secondary`, `--surface-2`, `--bg-neutral`, `--border-strong`).
- **Which muscles show where:** muscles are filtered by side. Front: chest, abs, obliques, quads, adductors, biceps, front delts, side delts, forearms, traps, calves. Back: upper back, lower back, lats, glutes, hamstrings, calves, rear delts, side delts, triceps, traps, forearms. A muscle that is only on the other side is dropped, so glutes never show on the front figure.
- **Layout:** a card with the two figures side by side (viewBox `122 -4 136 262` each), the labels Front and Back under them, and a legend with Primary and Secondary dots. Below it sit outlined chips for the muscles worked (primary in the accent color, secondary in grey), then the exercise list. A single black pill, Start workout, sits above the tab bar.
- **Interaction:** tapping an exercise row narrows the figures to that exercise's muscles; tapping it again returns to the whole day.
- **Reference:** the working example is published as the Today view page, with Push, Pull and Legs example days built from the authored exercises. It follows the Arena design tokens (Arial, white card with soft shadow, outlined tags, glass tab bar). Only the muscle tint (`#F0997B`, accent `#D85A30`) comes from the exercise figures, so the body map and the animations match.

The body map also turns on three display options that the exercise animations leave off: `sdrop: 5` lowers the shoulders 5 units, `head: [0, -18]` sits the head 6 units lower so the neck is shorter, and `detailHands: true` draws each hand as a mitten: one rounded palm with a thumb angling off the inner side. With `sdrop` set, the trap tint is also pulled down so it doesn't spill onto the face.

Two engine fixes shipped alongside this: the shoulder tint now draws over the joint cap, so deltoids no longer show a white hole, and the clip paths are separate shapes so overlapping limbs don't cancel each other out. The crunch also now curls up instead of down.

## Animation data format

Each exercise is one typed object holding two poses, its muscles, and optional equipment; a shared engine turns it into motion.

```ts
type Pt = [number, number];

interface Angles {              // absolute screen degrees
  thigh: number;                // hip → knee
  shin: number;                 // knee → ankle
  torso: number;                // hip → shoulder
  neck: number;                 // shoulder → head center
  upperArm: number;            // shoulder → elbow (ignored when ik is set)
  forearm: number;             // elbow → hand (ignored when ik is set)
}

type Pin =
  | { joint: 'ankle'; at: Pt; to?: Pt }  // standing and push-up (toe on the floor); `to` moves the anchor over the motion (calf raise)
  | { joint: 'hand' | 'hip'; at: Pt };  // hanging (pull-up); hip for floor press

interface Ik { hand: Pt; side: 1 | -1 }   // fixed hand target in canvas space

type Region =
  | 'glutes' | 'hamstrings' | 'quads' | 'calves'
  | 'lowerBack' | 'upperBack' | 'lats' | 'chest' | 'abs'
  | 'frontDelts' | 'sideDelts' | 'rearDelts'
  | 'biceps' | 'triceps' | 'forearms';

type Held =
  | { type: 'plate'; r: number; off: Pt }  // barbell plate r 20 off [7, 4]; dumbbell end-on r 13 off [5, 3]
  | { type: 'vert' };                      // dumbbell held vertically (goblet squat)

type Prop = 'pullUpBar';                   // static equipment, drawn in --fig-prop

interface View {                           // fit transform, computed by the fit script
  s: number; tx: number; ty: number;
  ground: boolean;                         // draw the ground line (false when hanging)
  shadow?: boolean;                        // long ground shadow for floor exercises
}

interface ExerciseAnimation {
  id: string;           // must match the planner's exercise id
  pin: Pin;
  foot?: number | [number, number];  // shoe rotation about the ankle in degrees, default 0; a pair is start and end
  far?: { start: { thigh: number; shin: number }; end: { thigh: number; shin: number }; foot?: [number, number] };  // independent far leg (lunge)
  face?: number;        // facing angle override in degrees, for lying exercises (-90 = face up)
  start: Angles;
  end: Angles;
  ik?: Ik;
  hand?: 'fist' | 'flat';  // default 'fist'
  held?: Held;          // moves with the hand, drawn in --fig-accent
  props?: Prop[];
  primary: Region[];
  secondary?: Region[];
  timing?: [holdStart: number, toEnd: number, holdEnd: number, toStart: number];  // ms
  view: View;
  thumbPose?: 0 | 1;    // frame for static thumbnails, default 1
  alt: string;          // accessible description of the movement
}
```

**Timeline**

The loop is: hold at the start pose, move to the end pose, hold, move back. Defaults in milliseconds: `holdStart` 500, `toEnd` 1500, `holdEnd` 600, `toStart` 1900, so one rep takes 4.5 seconds. Lowering is slower than lifting. These defaults assume start → end is the lifting phase (deadlift, row, curl, press, pull-up). For exercises that begin standing and descend (squat, lunge), swap `toEnd` and `toStart`.

Each exercise can override the defaults with `timing`. Exercises that start standing and descend (Romanian deadlift, goblet squat) use a slow `toEnd` of 1800 to 1900 ms for the lowering and a faster `toStart` of 1200 ms for the lift.

Easing is ease-in-out cubic: `e(t) = t < 0.5 ? 4t³ : 1 − (−2t + 2)³ / 2`. Interpolate each angle linearly using `e`; with a `via` pose, interpolate start → via over the first half of `e` and via → end over the second half.

**Reference solver**

```ts
const SEG = { thigh: 66, shin: 62, torso: 74, neck: 21, upperArm: 38, forearm: 34 };
const rad = (d: number) => (d * Math.PI) / 180;
const step = (p: Pt, len: number, deg: number): Pt =>
  [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];

function solve(ex: ExerciseAnimation, a: Angles) {
  const hip: Pt = [0, 0];                         // 1. solve from the hip
  const knee = step(hip, SEG.thigh, a.thigh);
  const ankle = step(knee, SEG.shin, a.shin);
  const shoulder = step(hip, SEG.torso, a.torso);
  const head = step(shoulder, SEG.neck, a.neck);
  let elbow = step(shoulder, SEG.upperArm, a.upperArm);
  let hand = step(elbow, SEG.forearm, a.forearm);
  const raw = { hip, knee, ankle, shoulder, head, elbow, hand };
  const pj = raw[ex.pin.joint];                   // 2. translate so the pin lands on its anchor
  const dx = ex.pin.at[0] - pj[0], dy = ex.pin.at[1] - pj[1];
  const P = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, [p[0] + dx, p[1] + dy] as Pt]));
  if (ex.ik) {                                    // 3. optional: arms to a fixed hand
    const L1 = SEG.upperArm, L2 = SEG.forearm, S = P.shoulder, T = ex.ik.hand;
    const d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, Math.hypot(T[0] - S[0], T[1] - S[1])));
    const base = Math.atan2(T[1] - S[1], T[0] - S[0]);
    const ua = base + ex.ik.side * Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    P.elbow = [S[0] + L1 * Math.cos(ua), S[1] + L1 * Math.sin(ua)];
    const fa = Math.atan2(T[1] - P.elbow[1], T[0] - P.elbow[0]);
    P.hand = [P.elbow[0] + L2 * Math.cos(fa), P.elbow[1] + L2 * Math.sin(fa)];
  }
  return P;                                       // then apply view: translate(tx, ty) scale(s)
}
```

Per frame: timeline → `p`, ease → `e`, interpolate angles, `solve`, translate so the pin joint sits on its anchor, then add the constant centering offset. The default ground anchors are ankle y = 244 and toe y = 246, which put the bottom of the foot on y = 250.

**Worked example: deadlift**

This is the approved prototype, with the load drawn as a barbell plate. The golden test below locks the math before the other exercises.

```ts
export const deadlift: ExerciseAnimation = {
  id: 'deadlift',
  pin: { joint: 'ankle', at: [88, 244] },
  start: { thigh: 16.3, shin: 106.1, torso: -6.3,   neck: -33.7, upperArm: 99.5, forearm: 99.5 },
  end:   { thigh: 89.1, shin: 92.8,  torso: -93.05, neck: -84.3, upperArm: 80.3, forearm: 80.3 },
  held: { type: 'plate', r: 20, off: [7, 4] },
  primary: ['glutes', 'hamstrings', 'lowerBack'],
  timing: [500, 1500, 600, 1900],
  view: { s: 1, tx: 100, ty: 0, ground: true },
  alt: 'Deadlift: hinge at the hips with a flat back, then stand tall with the bar at the hips.',
};
```

Golden test: with the ankle pinned at (88, 244) and no centering offset, the start pose gives hip ≈ (41.7, 165.9) and hand ≈ (103.5, 228.8). The end pose gives hip ≈ (90.0, 116.1) and hand ≈ (98.3, 113.2). Tolerance ±0.5.

**Authored exercises.** These seven are tested in the reference implementation and cover standing, hinging, hanging, floor, and squatting patterns. Pose values are starting points to confirm on a phone; `view` comes from the fit script and should be regenerated if a pose changes. A dumbbell is `{ type: 'plate', r: 13, off: [5, 3] }`, written `DB` below.

```ts
const DB = { type: 'plate', r: 13, off: [5, 3] } as const;
const ankle = { joint: 'ankle', at: [88, 244] } as const;

rdl:    { pin: ankle, held: DB, primary: ['glutes', 'hamstrings'], secondary: ['lowerBack'],
          start: { thigh: 86, shin: 94, torso: -92, neck: -88, upperArm: 88, forearm: 88 },
          end:   { thigh: 78, shin: 92, torso: -22, neck: -38, upperArm: 90, forearm: 90 },
          timing: [600, 1900, 500, 1200], view: { s: 0.998, tx: 70.3, ty: 0.7, ground: true } },
row:    { pin: ankle, held: DB, primary: ['lats', 'upperBack'], secondary: ['biceps', 'rearDelts'],
          start: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 92, forearm: 92 },
          end:   { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 166, forearm: 98 },
          timing: [500, 1100, 400, 1500], view: { s: 1, tx: 70.7, ty: -25.9, ground: true } },
curl:   { pin: ankle, held: DB, primary: ['biceps'], secondary: ['forearms', 'frontDelts'],
          start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 92, forearm: 88 },
          end:   { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 80, forearm: -108 },
          timing: [500, 1100, 500, 1700], view: { s: 0.997, tx: 87.6, ty: 0.9, ground: true } },
ohp:    { pin: ankle, held: DB, primary: ['frontDelts', 'triceps'], secondary: ['chest', 'upperBack'],
          start: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: 76, forearm: -86 },
          end:   { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -84, forearm: -87 },
          timing: [500, 1100, 500, 1700], view: { s: 0.824, tx: 102.8, ty: 46.4, ground: true } },
pushup: { pin: { joint: 'ankle', at: [60, 230.2] }, foot: 62, hand: 'flat', ik: { hand: [254.4, 246.4], side: 1 },
          primary: ['chest', 'triceps', 'frontDelts'], secondary: ['abs'],
          start: { thigh: 164.1, shin: 164.1, torso: -15.9, neck: -14, upperArm: 90, forearm: 90 },
          end:   { thigh: 175,   shin: 175,   torso: -5,    neck: -8,  upperArm: 90, forearm: 90 },
          timing: [500, 1100, 400, 1300], view: { s: 1, tx: 22, ty: -69.6, ground: true, shadow: true } },
pullup: { pin: { joint: 'hand', at: [0, 0] }, foot: 100, props: ['pullUpBar'],
          primary: ['lats', 'biceps'], secondary: ['upperBack', 'forearms'],
          start: { thigh: 82, shin: 160, torso: -93,  neck: -82, upperArm: -97, forearm: -97 },
          end:   { thigh: 82, shin: 160, torso: -104, neck: -78, upperArm: 72,  forearm: -78 },
          timing: [400, 1400, 500, 1800], view: { s: 0.87, tx: 219, ty: 42.6, ground: false } },
goblet: { pin: ankle, held: { type: 'vert' }, primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs'],
          start: { thigh: 88, shin: 92,  torso: -91, neck: -86, upperArm: 86, forearm: -62 },
          end:   { thigh: 10, shin: 105, torso: -52, neck: -74, upperArm: 86, forearm: -62 },
          timing: [600, 1800, 500, 1200], view: { s: 0.997, tx: 106.2, ty: 0.9, ground: true } },
```

**More authored exercises.** Seven more cover lunge, calf, triceps, shoulder, and floor patterns, giving fifteen in total. They use three engine additions. `far` poses the far leg on its own so a lunge can split the stance. `pin.to` and a paired `foot` let the anchor and shoe angle move together for the calf raise. `face` points the head for lying exercises: a lying figure is the standing figure rotated counterclockwise, so the head is on the left, the feet are on the right, and `face: -90` looks up.

```ts
lunge:      { pin: ankle, held: DB, far: { start: { thigh: 88, shin: 92 }, end: { thigh: 100, shin: 190 }, foot: [0, 60] },
              primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'],
              start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 },
              end:   { thigh: 6,  shin: 98, torso: -88, neck: -86, upperArm: 90, forearm: 90 },
              timing: [600, 1700, 500, 1200], view: { s: 0.997, tx: 127.9, ty: 0.9, ground: true } },
calf:       { pin: { joint: 'ankle', at: [88, 244], to: [88, 231.6] }, foot: [0, 50], held: DB, primary: ['calves'],
              start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 90, forearm: 90 }, end: /* same as start */,
              timing: [500, 900, 700, 1300], view: { s: 0.951, tx: 106.3, ty: 13, ground: true } },
triext:     { pin: ankle, held: DB, primary: ['triceps'], secondary: ['rearDelts'],
              start: { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -84, forearm: -200 },
              end:   { thigh: 88, shin: 92, torso: -91, neck: -86, upperArm: -86, forearm: -90 },
              timing: [500, 1100, 500, 1500], view: { s: 0.824, tx: 129.3, ty: 46.6, ground: true } },
kick:       { pin: ankle, held: DB, primary: ['triceps'], secondary: ['rearDelts'],
              start: { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 165, forearm: 92 },
              end:   { thigh: 78, shin: 92, torso: -24, neck: -40, upperArm: 165, forearm: 172 },
              timing: [500, 900, 600, 1400], view: { s: 1, tx: 74.6, ty: -25.9, ground: true } },
fraise:     { pin: ankle, held: DB, primary: ['frontDelts'], secondary: ['chest'],
              start: { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: 92, forearm: 92 },
              end:   { thigh: 88, shin: 92, torso: -91, neck: -88, upperArm: -6, forearm: -6 },
              timing: [500, 1100, 400, 1700], view: { s: 0.997, tx: 69.1, ty: 0.9, ground: true } },
floorpress: { pin: { joint: 'hip', at: [150, 239.5] }, face: -90, held: DB, primary: ['chest', 'triceps'], secondary: ['frontDelts'],
              start: { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: 10,  forearm: -90 },
              end:   { thigh: -50, shin: 64, torso: 180, neck: 180, upperArm: -90, forearm: -90 },
              timing: [500, 1100, 500, 1500], view: { s: 1, tx: 49.7, ty: -71.6, ground: true, shadow: true } },
bridge:     { pin: { joint: 'ankle', at: [230, 244.1] }, face: -90, primary: ['glutes', 'hamstrings'],
              start: { thigh: -55,   shin: 71.3, torso: 180, neck: 180, upperArm: 5, forearm: 5 },
              end:   { thigh: -32.6, shin: 84.7, torso: 163, neck: 178, upperArm: 5, forearm: 5 },
              timing: [500, 1200, 700, 1500], view: { s: 1, tx: 57.4, ty: -82.7, ground: true, shadow: true } },
```

Not authored: chest flyes (they need a bench or a lying view from above), face pulls (they need a cable or band, which the home setup doesn't have), Bulgarian split squats and step-ups (they need a bench or step). They render without a figure, per the rollout plan.

## Muscle highlights and equipment

Muscles come from a shared registry of shapes drawn in each segment's own frame, so a highlight turns with the limb and never needs per-exercise coordinates.

**Local frame**

For a segment pointing at angle θ, the along-axis is (cos θ, sin θ). The front direction is (sin θ, −cos θ) for segments that hang down in a neutral stance (thigh, shin, upperArm, forearm) and (−sin θ, cos θ) for segments that rise (torso, neck). In both cases front points the way the figure faces when standing, and back is the opposite. In a deadlift hinge the torso is near horizontal, so front points down and back points up, which is correct.

**Region registry**

Regions are contoured shapes, not strokes. Each is a profile \[t, back, front\] in its segment's local frame, built with the same spline routine as the limbs, then clipped to the body or arm silhouette. A back value above the limb's half-width pushes the shape out past the outline (the clip trims it), and a negative front value insets the edge from the front surface.

| Region | Shape | Along (t) | Layer | Side |
| --- | --- | --- | --- | --- |
| glutes | circle r 9.8 at the glute point | n/a | body | n/a |
| hamstrings | thigh | 0 – 0.9 | body | back |
| quads | thigh | 0.08 – 0.92 | body | front |
| calves | shin | 0.1 – 0.78 | body | back |
| lowerBack | torso | 0 – 0.55 | body | back |
| upperBack | torso | 0.5 – 0.94 | body | back |
| lats | torso | 0.3 – 0.9 | body | back, widest at 0.5 – 0.75 |
| chest | torso | 0.5 – 0.92 | body | front |
| abs | torso | 0.06 – 0.5 | body | front |
| frontDelts, sideDelts, rearDelts | circle r 5.8 at the shoulder | n/a | arm | offset front 3, 0, or back 3 |
| biceps | upperArm | 0.12 – 0.85 | arm | front |
| triceps | upperArm | 0.12 – 0.85 | arm | back |
| forearms | forearm | 0.08 – 0.9 | arm | both |

Primary regions draw in `--fig-accent-soft` at full opacity, secondary regions at 45%. All highlights pulse with the motion: opacity × (0.55 + 0.4 · sin(π · e)), where e is the eased progress, so they glow at mid-motion. The exact profile arrays are in the reference implementation's region registry.

**Held weights (accent)**

Held weights are centered on the hand. The near plate or dumbbell draws after the arm and fist so it covers the hand, as a gripped weight does; the far plate and bar sit behind the body.

- Barbell plate, 3/4 view: near plate circle r 20 (accent at 16% fill, stroke 4) with an inner ring r 8 (stroke 1.5) and a hub dot r 2.4; a far plate stadium offset by \[7, 4\] (accent at 10% fill, 50% stroke) joined by a bar at stroke 3.5.
- Dumbbell, end-on (curls, presses, rows, Romanian deadlifts): the same construction at r 13 with off \[5, 3\] and an inner ring r 5.2.
- Goblet dumbbell (`vert`): held vertically at the chest as two rounded heads (20 × 11, corner radius 3.5, accent) on a 5-wide handle. It draws after the body and before the arm, so the near arm and fist cover its top.

**Static equipment (neutral, `--fig-prop`)**

- Pull-up bar: a 3/4-view rod (axis (0.868, 0.496), 24 units each side of the hand pin) with a far post rising off the canvas. The near rod stub draws over the hand.
- Bench: reserved, not authored, since the home setup is dumbbells and a pull-up bar.

**Draw order**

Ground line and shadow, far post and rod, far plate and bar, far-side limbs, body (outlines then fills), body muscle overlay, sole, hair and eye, vertical dumbbell (goblet only), arm (outline then fill), arm muscle overlay, fist, finger bars, near plate or dumbbell, near rod stub.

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

Checks added for the illustrated figures:

- After the fit transform, every frame's bounding box, including held weights, lies inside x 12–368 and y 8–262.
- Push-up: the toe and both hands stay within 1.5 of y = 250 in every frame, and the `ik` reach clamp never engages (shoulder to hand stays under 71.9).
- Pull-up: the hand stays on the bar anchor in every frame.
- Layer order: the near plate or dumbbell draws after the fist and finger bars, and the goblet dumbbell draws before the arm.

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

Status: thirty-six exercises are authored in the reference implementation (eighteen side view, ten front view, eight back view), including all four pilots. The poses are first drafts for review on a phone in the gallery, not locked.

**Phase 2: style lock**

The pilots are reviewed on a phone in light and dark mode. Changes to line weights, proportions, tints, or muscle shapes are made once, in the tokens and the region registry, never per exercise. Do not start Phase 3 until the style is approved.

**Phase 3: full library**

Take the exercise list from the planner's existing data for the push, pull, and legs days; do not invent exercises. Author in batches of about six, run the checks, and stop for gallery review after each batch. Movements that need a front view (lateral raises, flyes, face pulls) are skipped in v1 and listed in a `figures-v2.md` note; those exercises render without a figure.

**Open items**

- The name of the app's accent token. Until it is known, the tokens fall back to `#D85A30` and `#F0997B`.
- Confirmation of the thirty-six authored exercises, and which of them match the planner's real exercise list (the spec's library step says not to invent exercises, so check this list against it).
