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

The live app is on Netlify at <https://home-work-out.netlify.app>; its build settings are in `netlify.toml`.

Layout: `src/lib` holds the pure logic (planner, builder, progression, session edits, storage), `src/data/exercises.ts` is the exercise library, `src/screens` has Today, Workout, Calendar and Set-up. `scripts/make-icons.mjs` regenerates the PWA icons.

## Exercise figures

`src/figures/` holds the illustrated exercise figures, ported from the reference implementation in `SPECS/`: pure scene builders (`sideScene.ts`, `frontScene.ts`, and `bodyMap.ts` for the Today muscle map) on top of `skeleton.ts`, `regions.ts` and `timeline.ts`, with the React layer in `ExerciseFigure.tsx`. One data file per exercise lives in `src/figures/exercises/`. All 83 exercises are illustrated; `figures-v2.md` has review notes and the engine additions beyond the spec.

```
npm run check:figures   # automated geometry/metadata checks + deadlift golden test
npm run dev             # then open #/dev/figures for the review gallery (dev only)
```

## Accounts and cloud backup

Optional. See [SETUP.md](SETUP.md) to connect a free Supabase project (about 10 minutes). Without it the app runs on this device only.

## Reminders

Optional push reminders (evening before, morning of). Setup is step 7 of [SETUP.md](SETUP.md). The scheduling rules live in `supabase/functions/_shared/reminders.ts` and are covered by `src/notify/*.test.ts`.

## Calendar subscription

Optional: the workouts as a calendar to subscribe to in Google Calendar, Apple Calendar or Outlook (planned ones for the next eight weeks, finished ones for the last year). Setup is step 8 of [SETUP.md](SETUP.md). The app builds the events (`src/calendar/feed.ts`) and uploads them while the feed is on; the `calendar` function serves them as an `.ics` file using `supabase/functions/_shared/ical.ts`. Both are covered by `src/calendar/feed.test.ts`.
