# Figures still to be drawn

The app has 83 exercises. **26 use the new illustrated figures** from the reference implementation in `SPECS/`. The **57 below still need one**: 52 keep their old-style figure in the meantime (`src/figures/legacy/`), and 5 have no figure at all.

When a new figure is added to `src/figures/exercises/`, delete its row here (`npm run check:figures` enforces this) and delete its old version from `src/figures/legacy/exercises/`. When this list is empty, delete the whole `legacy` folder.

Per the spec's rollout plan, new authoring (Phase 3) starts only after the style of the current figures is approved on a phone, in batches of about six.

## A. Can start from a figure that's already solved (31)

No engine changes expected. "Unused" means a reference figure that matches no app exercise directly but is a good starting pose; its data is in `SPECS/today-view.html`.

| Exercise | id | Shows today | Start from |
|---|---|---|---|
| Wide Push-Up | `wide-pushup` | old | push-up (the wider grip barely reads from the side) |
| Diamond Push-Up | `diamond-pushup` | old | push-up |
| Low Push-Up Hold | `pushup-hold-low` | old | push-up, held at the bottom |
| Pike Push-Up | `pike-pushup` | old | push-up, hips high, arms solved by IK |
| Close-Grip Floor Press | `db-close-floor-press` | old | floor press |
| Squeeze Press | `db-squeeze-press` | old | floor press |
| Floor Skull Crusher | `db-skullcrusher` | old | floor press, upper arm fixed |
| Floor Hip Thrust | `db-hip-thrust` | old | glute bridge, plus a dumbbell on the hips |
| Single-Leg Glute Bridge | `single-leg-glute-bridge` | old | glute bridge, plus a posed far leg |
| Single-Leg Calf Raise | `single-leg-calf-raise` | old | unused side-view calf raise, plus a posed far leg |
| Walking Lunge | `db-walking-lunge` | old | reverse lunge |
| Dumbbell Split Squat | `db-split-squat` | old | reverse lunge, feet fixed |
| Dumbbell Front Squat | `db-front-squat` | old | goblet squat, dumbbells on the shoulders |
| Tempo Bodyweight Squat | `bodyweight-squat` | old | goblet squat, no weight |
| Jump Squat | `jump-squat` | old | goblet squat, moving ankle anchor for the jump |
| Cossack Squat | `db-cossack-squat` | old | lateral lunge (front view) |
| Stiff-Leg Deadlift | `db-stiff-leg-deadlift` | old | Romanian deadlift, straighter knees |
| Single-Leg Romanian Deadlift | `db-single-leg-rdl` | old | Romanian deadlift, plus a posed far leg |
| Dumbbell Good Morning | `db-good-morning` | old | Romanian deadlift, weight held at the chest |
| Sumo Deadlift | `db-sumo-deadlift` | old | sumo squat, or the unused deadlift |
| Dumbbell Push Press | `db-push-press` | old | overhead press, plus a knee-dip `via` pose |
| Dumbbell High Pull | `db-high-pull` | old | unused upright row, plus a slight hinge |
| One-Arm Dumbbell Row | `db-one-arm-row` | old | bent-over row |
| Close-Grip Pull-Up | `neutral-pullup` | old | chin-up, narrower grip |
| Zottman Curl | `db-zottman-curl` | old | dumbbell curl |
| Cross-Body Hammer Curl | `db-cross-body-curl` | old | hammer curl (check that mirrored arms read as crossing) |
| Hanging Leg Raise | `hanging-leg-raise` | old | hanging knee raise, straight legs |
| Lying Leg Raise | `leg-raise` | old | crunch (lying rig), legs move |
| Plank | `plank` | old | push-up, forearms on the floor |
| Hollow Hold | `hollow-hold` | old | crunch (lying rig) |
| Mountain Climber | `mountain-climber` | old | push-up, plus a posed far leg |

## B. Need a bench drawn first (11)

The spec leaves the bench "reserved, not authored" because it assumes a dumbbells-and-bar home setup. The app does support a bench, so these need the bench added to the engine once, then the poses.

| Exercise | id | Shows today | Start from |
|---|---|---|---|
| Dumbbell Bench Press | `db-bench-press` | old | floor press |
| Dumbbell Bench Fly | `db-bench-fly` | old | needs a view from the head end too |
| Seated Dumbbell Shoulder Press | `db-seated-press` | old | overhead press |
| Bench Skull Crusher | `db-bench-skullcrusher` | old | floor press |
| Bench Dip | `bench-dip` | old | new pose, hands fixed on the bench |
| Bench-Supported One-Arm Row | `db-bench-row` | old | bent-over row |
| Bench Dumbbell Pullover | `db-bench-pullover` | old | floor pullover |
| Seated Dumbbell Curl | `db-seated-curl` | old | dumbbell curl |
| Dumbbell Step-Up | `db-step-up` | old | new pose |
| Bulgarian Split Squat | `db-bulgarian-split-squat` | old | reverse lunge |
| Bench Hip Thrust | `db-bench-hip-thrust` | old | glute bridge |

## C. Need a new engine ability (15)

| Exercise | id | Shows today | What's missing |
|---|---|---|---|
| Dumbbell Floor Fly | `db-floor-fly` | old | A lying view from the head end |
| Leaning Lateral Raise | `db-leaning-lateral-raise` | old | Arms posed separately in the front view (today they mirror), plus a doorframe |
| Concentration Curl | `db-concentration-curl` | old | Seated-on-the-floor pose with the elbow braced inside the thigh |
| Renegade Row | `db-renegade-row` | old | A separately posed far arm |
| Dead Bug | `dead-bug` | old | A separately posed far arm |
| Bird Dog | `bird-dog` | old | A separately posed far arm |
| Wall Sit | `wall-sit` | old | A wall prop |
| Prone Y Raise | `db-prone-y` | old | A face-down view that shows the Y shape |
| Prone Straight-Arm Raise | `db-straight-arm-pulldown` | old | A face-down view |
| Dumbbell Woodchop | `db-woodchop` | old | Torso rotation |
| Prone Dumbbell Row | `db-chest-row-prone` | nothing | With the chest on the floor there is nowhere for the arms to hang; needs a different viewpoint |
| Dumbbell Russian Twist | `russian-twist` | nothing | Torso rotation, and legs foreshortened toward the viewer |
| Bicycle Crunch | `bicycle-crunch` | nothing | Torso rotation, and legs foreshortened toward the viewer |
| Side Plank | `side-plank` | nothing | A body rolled onto its side |
| Dumbbell Wrist Curl | `db-wrist-curl` | nothing | A wrist joint; the hand can't move on its own |

## Reference figures not used by the app

The reference has 36 figures. The 26 in use map one-to-one to app exercises. Of the other 10:

- **No matching exercise:** deadlift, side bend, upright row, back-view dumbbell squat.
- **Second view of a movement already covered:** side-view calf raise, front-view shrug, front-view reverse fly, front-view overhead press, back-view bent-over row, back-view Romanian deadlift.
