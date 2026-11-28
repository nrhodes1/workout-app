# Home Strength Planner

Mobile-first PWA for self-guided at-home strength training (Vite + React + TypeScript). Data stays in the browser (localStorage); it works offline once loaded.

```
npm install
npm run dev        # development server
npm test           # unit tests (planner, progression, set editing)
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ (needed to test the service worker / install)
```

To use it on a phone, serve `dist/` over HTTPS (e.g. any static host), open it, and Add to Home Screen.

Layout: `src/lib` holds the pure logic (planner, builder, progression, session edits, storage), `src/data/exercises.ts` is the exercise library, `src/screens` has Today, Workout, Calendar and Set-up. `scripts/make-icons.mjs` regenerates the PWA icons.

## Exercise figures

`src/figures/` holds the animated side-view figures (pure engine in `skeleton.ts`, `timeline.ts`, `regions.ts`, `scene.ts`; React layer in `ExerciseFigure.tsx`). One data file per exercise lives in `src/figures/exercises/`. 67 of the 72 exercises have figures (side, front and rear views); `figures-v2.md` lists the rest and why.

```
npm run check:figures   # automated geometry/metadata checks + deadlift golden test
npm run dev             # then open #/dev/figures for the review gallery (dev only)
```

## Accounts and cloud backup

Optional. See [SETUP.md](SETUP.md) to connect a free Supabase project (about 10 minutes). Without it the app runs on this device only.

## Reminders

Optional push reminders (evening before, morning of). Setup is step 7 of [SETUP.md](SETUP.md). The scheduling rules live in `supabase/functions/_shared/reminders.ts` and are covered by `src/notify/*.test.ts`.
