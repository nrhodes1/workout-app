# Figures: not drawn yet

Every exercise in the library has an animated figure (side, front or rear view) except these five. They render without a figure (the figure area is hidden and the screen is unchanged).

## Needs a pose the current front/rear model can't hold

| Exercise id | Why |
|---|---|
| `side-plank` | Body is rolled onto its side: the supporting forearm, shoulders and feet all have to touch the floor at once, and the hold needs an entry pose that does the same |
| `russian-twist`, `bicycle-crunch` | Legs lifted toward the viewer would need foreshortened thighs and shins; segment lengths are fixed |

## Needs a joint the figure doesn't have

| Exercise id | Why |
|---|---|
| `db-wrist-curl` | The motion is at the wrist; the hand is a circle with no wrist joint |
| `db-chest-row-prone` | A bench exercise adapted to the floor: with the chest on the ground there is nowhere for the arms to hang |

## Simplifications worth knowing about

- **Timed holds** (`plank`, `pushup-hold-low`, `wall-sit`, `hollow-hold`) animate the entry into the held position, and the Finish pose is the hold itself.
- **Pull-up family** (`pullup`, `chinup`, `wide-pullup`, `neutral-pullup`) looks near-identical from the side. Only the elbow position at the top differs.
- **`db-reverse-lunge` and `db-walking-lunge`** share the same motion in side view.
- **`db-split-squat`**, **`db-single-leg-rdl`**, **`dead-bug`**, **`bird-dog`**, **`mountain-climber`** and **`single-leg-glute-bridge`** use the far-side leg (`farLeg`). The far-side arm (`farArm`) is used by `db-renegade-row`. Other exercises could use it too, for example the braced hand in `db-one-arm-row`.
- **Tall poses** are scaled to fit automatically (about 0.75 to 0.82×): overhead presses, hanging leg and knee raises, jump squat.

## Views

- **Side** is the default. **Front** and **rear** (`view: 'front' | 'rear'`) draw both arms and both legs with a shoulder bar and a hip bar. Lying exercises use `partial: true`, drawing only the shoulders, head and arms as seen from the head end.
- **Facing cue:** side-view figures have a small nub on the face side of the head, front-view figures two small eyes, rear-view figures a short hair line across the top of the head.
- The checks reject a muscle tint on the wrong side for the view (for example glutes in a front view).
