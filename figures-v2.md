# Exercise figures: review notes

All 83 planner exercises have an illustrated figure (`src/figures/exercises/`), and `npm run check:figures` fails if one is missing. The old-style figures and their engine (`src/figures/legacy/`) are gone.

The 26 figures ported from the reference in `SPECS/` were joined by 57 new ones. The new poses are first drafts, like the reference poses: review them on a phone in the gallery (`/#/dev/figures`, both themes) and adjust the pose data, never the drawing code.

## Engine additions beyond the spec

The spec's model covers standing, hinging, hanging and floor work from the side, front and back. These were added to draw the rest, each with checks:

| Addition | View | Used by |
|---|---|---|
| `via` pose | front, back | cross-body hammer curl, high pull, woodchop (swings over 180°) |
| `bench` prop | side | bench press, skull crusher, pullover, seated press, seated curl, bench row, step-up, Bulgarian split squat, bench hip thrust, bench dip |
| `farArm` (far arm posed on its own) | side | bench row, renegade row, dead bug, bird dog |
| `farHeld` (weight in the far hand) | side | renegade row |
| `obliques` region | side | Russian twist, bicycle crunch |
| `wrist` bend | side | wrist curl |
| `wall` prop | side | wall sit |
| `armL`, `hands`, `gripL`, `frame` | front | leaning lateral raise (doorframe), woodchop (both hands on one dumbbell) |
| `tilt` (whole figure rotated) | front | side plank |
| `headEnd` (lying, seen from the head end) and negative torso `scale` | front, back | floor fly, bench fly |
| `mat` (lying, seen from above) | back | prone straight-arm raise |

The bench is drawn in the neutral equipment color, like the pull-up bar. The floor-contact check (toe and hands on the floor) now applies only to flat-hand floor figures, since the bench dip also solves its arms to a fixed hand.

## Where a figure compromises

- **Side view can't show width or rotation.** Wide push-up, close-grip and squeeze press, Zottman curl and one-arm row move like their base figure; the difference is in tempo and posture. The Russian twist shows the dumbbell travelling to the floor beside the near hip; the bicycle crunch shows the legs pedalling with the shoulders curled.
- **Prone Y raise** is drawn from the side, so the lift reads but the Y opening doesn't.
- **One-arm row**: the far arm mirrors the near one; with `farArm` it could brace on the knee if that reads better.
- **Walking lunge** travels across the frame: the front foot slides forward into the stride rather than lifting.
- **Mountain climber**: the hips rise mid-stride so the knee can pass under the body.
- **Wrist curl** is kneeling and small in the frame; the wrist motion is visible but subtle.
- **Floor and bench fly** use the new head-end view: shoulders and head in front, the body receding behind, legs hidden.
- **Pike push-up**: the head lands just behind the hands rather than between them.

## Reference figures not used by the app

The reference has 36 figures; 26 map one-to-one to app exercises. Of the other 10, the side-view calf raise and the upright row became the starting poses for the single-leg calf raise and the high pull. The rest (deadlift, side bend, back-view squat, front-view shrug, reverse fly and overhead press, back-view row and Romanian deadlift) match no planner exercise or repeat one already covered.
