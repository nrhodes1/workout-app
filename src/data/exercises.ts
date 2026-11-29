import type { Equipment, Exercise, Side } from '../lib/types';

const DB: Equipment[] = ['dumbbell'];
const BAR: Equipment[] = ['pullup-bar'];
const BW: Equipment[] = [];
const DBB: Equipment[] = ['dumbbell', 'bench'];
const BENCH: Equipment[] = ['bench'];

/** Done with one dumbbell (held in both hands, or one arm at a time). Every other dumbbell exercise uses a pair, one per hand. */
const SINGLE_DUMBBELL = new Set([
  'db-overhead-extension',
  'db-pullover',
  'db-bench-pullover',
  'db-goblet-squat',
  'db-sumo-squat',
  'db-good-morning',
  'db-sumo-deadlift',
  'db-hip-thrust',
  'db-bench-hip-thrust',
  'russian-twist',
  'db-woodchop',
  'db-bench-row',
  'db-one-arm-row',
  'db-concentration-curl',
  'db-leaning-lateral-raise',
  'db-kickback',
  'db-single-leg-rdl',
  'single-leg-calf-raise',
]);

/** Exercises done one side at a time: the reps (or time) count for each arm, leg or side, so a set is done twice. */
const PER_SIDE: Record<string, Side> = {
  'db-leaning-lateral-raise': 'arm',
  'db-kickback': 'arm',
  'db-bench-row': 'arm',
  'db-one-arm-row': 'arm',
  'db-concentration-curl': 'arm',
  'db-step-up': 'leg',
  'db-bulgarian-split-squat': 'leg',
  'db-reverse-lunge': 'leg',
  'db-walking-lunge': 'leg',
  'db-split-squat': 'leg',
  'db-lateral-lunge': 'leg',
  'db-single-leg-rdl': 'leg',
  'single-leg-glute-bridge': 'leg',
  'single-leg-calf-raise': 'leg',
  'db-cossack-squat': 'side',
  'side-plank': 'side',
  'dead-bug': 'side',
  'db-woodchop': 'side',
  'bird-dog': 'side',
};

interface Opts {
  secondary?: string[];
  range?: [number, number];
  seconds?: number;
  startLb?: number;
  subs?: string[];
}

function ex(
  id: string,
  name: string,
  muscles: string[],
  pattern: string,
  equipment: Equipment[],
  cue: string,
  o: Opts = {},
): Exercise {
  const timed = o.seconds !== undefined;
  return {
    id,
    name,
    muscles,
    secondary: o.secondary ?? [],
    pattern,
    equipment,
    kind: timed ? 'timed' : 'reps',
    repRange: timed ? undefined : (o.range ?? [8, 12]),
    seconds: o.seconds,
    cue,
    substitutes: o.subs ?? [],
    startLb: equipment.includes('dumbbell') ? (o.startLb ?? 20) : undefined,
    dumbbells: equipment.includes('dumbbell') ? (SINGLE_DUMBBELL.has(id) ? 1 : 2) : undefined,
    perSide: PER_SIDE[id],
  };
}

export const EXERCISES: Exercise[] = [
  // ---- Horizontal push (chest) ----
  ex('db-bench-press', 'Dumbbell Bench Press', ['chest'], 'horizontal-push', DBB, 'Lie back on the bench with your feet flat. Lower until your elbows dip just below the bench, then press straight up.', { secondary: ['triceps', 'front delts'], range: [8, 12], startLb: 35, subs: ['db-floor-press', 'pushup'] }),
  ex('db-floor-press', 'Dumbbell Floor Press', ['chest'], 'horizontal-push', DB, 'Lie on the floor, elbows about 45° from your ribs. Pause the triceps on the floor, then press up.', { secondary: ['triceps', 'front delts'], range: [8, 12], startLb: 30, subs: ['db-squeeze-press', 'pushup'] }),
  ex('pushup', 'Push-Up', ['chest'], 'horizontal-push', BW, 'Body in one straight line, elbows tucked at 45°. Chest to the floor, then drive away.', { secondary: ['triceps', 'front delts', 'core'], range: [10, 20], subs: ['wide-pushup', 'db-floor-press'] }),
  ex('db-squeeze-press', 'Squeeze Press', ['chest'], 'horizontal-push', DB, 'Press the dumbbells together the whole time, like you are crushing them. Floor press motion.', { secondary: ['triceps'], range: [10, 15], startLb: 20, subs: ['db-floor-press', 'pushup'] }),
  ex('wide-pushup', 'Wide Push-Up', ['chest'], 'horizontal-push', BW, 'Hands a thumb-width outside your shoulders. Slow 3-second lowering.', { secondary: ['front delts'], range: [10, 20], subs: ['pushup'] }),
  ex('db-close-floor-press', 'Close-Grip Floor Press', ['chest', 'triceps'], 'horizontal-push', DB, 'Palms facing in, dumbbells touching. Elbows stay close to your sides.', { range: [8, 12], startLb: 25, subs: ['db-floor-press'] }),
  ex('db-bench-fly', 'Dumbbell Bench Fly', ['chest'], 'chest-iso', DBB, 'Soft elbows. Open your arms in a wide arc until you feel a stretch across the chest, then hug the dumbbells back up.', { secondary: ['front delts'], range: [10, 15], startLb: 20, subs: ['db-floor-fly', 'db-squeeze-press'] }),
  ex('db-floor-fly', 'Dumbbell Floor Fly', ['chest'], 'chest-iso', DB, 'Soft elbows, arc the dumbbells wide until your triceps touch the floor, then hug them back up.', { secondary: ['front delts'], range: [10, 15], startLb: 15, subs: ['db-squeeze-press'] }),
  ex('pushup-hold-low', 'Low Push-Up Hold', ['chest'], 'chest-iso', BW, 'Hover an inch above the floor with elbows at 45°. Squeeze your chest and breathe.', { seconds: 30, subs: ['pushup'] }),

  // ---- Vertical push (shoulders) ----
  ex('db-seated-press', 'Seated Dumbbell Shoulder Press', ['shoulders'], 'vertical-push', DBB, 'Sit tall on the end of the bench, ribs down. Press straight up so your biceps finish by your ears.', { secondary: ['triceps', 'upper chest'], range: [8, 12], startLb: 25, subs: ['db-ohp', 'db-arnold-press'] }),
  ex('db-ohp', 'Standing Dumbbell Overhead Press', ['shoulders'], 'vertical-push', DB, 'Ribs down, glutes tight. Press straight up so biceps finish by your ears.', { secondary: ['triceps', 'upper chest'], range: [8, 12], startLb: 20, subs: ['db-arnold-press', 'pike-pushup'] }),
  ex('db-arnold-press', 'Arnold Press', ['shoulders'], 'vertical-push', DB, 'Start palms facing you at chin height; rotate outward as you press up.', { secondary: ['triceps'], range: [8, 12], startLb: 15, subs: ['db-ohp'] }),
  ex('pike-pushup', 'Pike Push-Up', ['shoulders'], 'vertical-push', BW, 'Hips high in an inverted V. Lower the top of your head between your hands.', { secondary: ['triceps', 'upper chest'], range: [8, 15], subs: ['db-ohp'] }),
  ex('db-push-press', 'Dumbbell Push Press', ['shoulders'], 'vertical-push', DB, 'Dip a quarter-squat, drive through the legs, and finish with the press overhead.', { secondary: ['triceps', 'quads'], range: [6, 10], startLb: 25, subs: ['db-ohp'] }),
  ex('db-lateral-raise', 'Dumbbell Lateral Raise', ['side delts'], 'lateral-raise', DB, 'Lead with the elbows, lift to shoulder height, pause, lower slowly. No swinging.', { range: [10, 15], startLb: 10, subs: ['db-leaning-lateral-raise'] }),
  ex('db-leaning-lateral-raise', 'Leaning Lateral Raise', ['side delts'], 'lateral-raise', DB, 'Hold a doorframe with one hand and lean away. Raise the free arm in a wide arc.', { range: [10, 15], startLb: 10, subs: ['db-lateral-raise'] }),
  ex('db-front-raise', 'Dumbbell Front Raise', ['front delts'], 'front-raise', DB, 'Raise to eye level with straight-ish arms. Control the way down.', { range: [10, 15], startLb: 10, subs: ['db-lateral-raise'] }),

  // ---- Triceps ----
  ex('db-bench-skullcrusher', 'Bench Skull Crusher', ['triceps'], 'triceps', DBB, 'Lie on the bench with your upper arms vertical. Bend only at the elbow, lowering the weights beside your head.', { range: [10, 15], startLb: 20, subs: ['db-skullcrusher', 'db-overhead-extension'] }),
  ex('bench-dip', 'Bench Dip', ['triceps'], 'triceps', BENCH, 'Hands on the bench behind you, legs out in front. Lower until your elbows reach 90°, then press up.', { secondary: ['chest', 'front delts'], range: [10, 20], subs: ['diamond-pushup', 'db-kickback'] }),
  ex('db-overhead-extension', 'Overhead Triceps Extension', ['triceps'], 'triceps', DB, 'Hold one dumbbell with both hands overhead. Elbows point forward; lower behind your head.', { range: [10, 15], startLb: 25, subs: ['db-skullcrusher'] }),
  ex('db-skullcrusher', 'Floor Skull Crusher', ['triceps'], 'triceps', DB, 'Upper arms vertical. Bend only at the elbow, lowering the weights beside your head.', { range: [10, 15], startLb: 15, subs: ['db-overhead-extension'] }),
  ex('db-kickback', 'Triceps Kickback', ['triceps'], 'triceps', DB, 'Hinge forward with the upper arm pinned to your side. Extend fully and squeeze.', { range: [10, 15], startLb: 10, subs: ['db-skullcrusher'] }),
  ex('diamond-pushup', 'Diamond Push-Up', ['triceps'], 'triceps', BW, 'Thumbs and index fingers form a diamond under your chest. Elbows brush your ribs.', { secondary: ['chest'], range: [8, 15], subs: ['pushup'] }),

  // ---- Horizontal pull (back) ----
  ex('db-bench-row', 'Bench-Supported One-Arm Row', ['lats', 'mid back'], 'horizontal-pull', DBB, 'One knee and the same-side hand on the bench, back flat. Row the dumbbell to your hip, then lower with control.', { secondary: ['biceps', 'rear delts'], range: [8, 12], startLb: 40, subs: ['db-one-arm-row', 'db-bent-row'] }),
  ex('db-one-arm-row', 'One-Arm Dumbbell Row', ['lats', 'mid back'], 'horizontal-pull', DB, 'Free hand braced on your knee or a sturdy chair. Row to your hip, not your chest.', { secondary: ['biceps', 'rear delts'], range: [8, 12], startLb: 35, subs: ['db-bent-row'] }),
  ex('db-bent-row', 'Bent-Over Dumbbell Row', ['lats', 'mid back'], 'horizontal-pull', DB, 'Hinge until your torso is near parallel, flat back. Pull elbows past your ribs.', { secondary: ['biceps', 'rear delts'], range: [8, 12], startLb: 25, subs: ['db-one-arm-row'] }),
  ex('db-renegade-row', 'Renegade Row', ['lats', 'core'], 'horizontal-pull', DB, 'Plank on the dumbbells, feet wide. Row one side while keeping hips level.', { secondary: ['biceps', 'shoulders'], range: [6, 10], startLb: 15, subs: ['db-bent-row'] }),
  ex('db-chest-row-prone', 'Prone Dumbbell Row', ['mid back'], 'horizontal-pull', DB, 'Lie face-down on the floor with the head up. Row both weights to your ribs and squeeze.', { secondary: ['rear delts'], range: [10, 15], startLb: 15, subs: ['db-bent-row'] }),
  ex('db-high-pull', 'Dumbbell High Pull', ['traps', 'rear delts'], 'horizontal-pull', DB, 'Hinge slightly, then pull the elbows high and wide. Shoulders away from ears at the top.', { range: [10, 15], startLb: 15, subs: ['db-shrug'] }),
  ex('db-reverse-fly', 'Bent-Over Reverse Fly', ['rear delts'], 'rear-delt', DB, 'Soft elbows, torso near parallel. Open your arms like wings, thumbs slightly down.', { secondary: ['mid back'], range: [12, 15], startLb: 10, subs: ['db-prone-y'] }),
  ex('db-prone-y', 'Prone Y Raise', ['rear delts', 'lower traps'], 'rear-delt', DB, 'Lie face-down, arms forming a Y. Lift with thumbs up and squeeze the shoulder blades.', { range: [12, 15], startLb: 5, subs: ['db-reverse-fly'] }),
  ex('db-shrug', 'Dumbbell Shrug', ['traps'], 'traps', DB, 'Straight up toward the ears, pause for a second, lower under control.', { range: [10, 15], startLb: 35, subs: ['db-high-pull'] }),

  // ---- Vertical pull ----
  ex('pullup', 'Pull-Up', ['lats'], 'vertical-pull', BAR, 'Overhand grip just outside the shoulders. Chest up, pull elbows to your ribs.', { secondary: ['biceps', 'mid back'], range: [5, 12], subs: ['chinup', 'db-pullover'] }),
  ex('chinup', 'Chin-Up', ['lats', 'biceps'], 'vertical-pull', BAR, 'Underhand shoulder-width grip. Lead with the chest and lower with control.', { range: [5, 12], subs: ['pullup'] }),
  ex('wide-pullup', 'Wide-Grip Pull-Up', ['lats'], 'vertical-pull', BAR, 'Grip well outside the shoulders. Think about pulling your elbows down into your back pockets.', { range: [4, 10], subs: ['pullup'] }),
  ex('neutral-pullup', 'Close-Grip Pull-Up', ['lats', 'biceps'], 'vertical-pull', BAR, 'Hands close together, palms facing each other if the bar allows. Full hang each rep.', { range: [5, 12], subs: ['chinup'] }),
  ex('db-bench-pullover', 'Bench Dumbbell Pullover', ['lats', 'chest'], 'lat-iso', DBB, 'Lie across the bench with one dumbbell held overhead. Lower it in an arc behind your head, then pull it back over your chest.', { range: [10, 15], startLb: 30, subs: ['db-pullover'] }),
  ex('db-pullover', 'Floor Dumbbell Pullover', ['lats', 'chest'], 'lat-iso', DB, 'Hold one dumbbell overhead with both hands. Arc back to the floor and pull over with straight-ish arms.', { range: [10, 15], startLb: 25, subs: ['db-straight-arm-pulldown'] }),
  ex('db-straight-arm-pulldown', 'Prone Straight-Arm Raise', ['lats'], 'lat-iso', DB, 'Lie face-down holding light dumbbells. Sweep straight arms back to your hips.', { range: [12, 15], startLb: 10, subs: ['db-pullover'] }),

  // ---- Biceps ----
  ex('db-seated-curl', 'Seated Dumbbell Curl', ['biceps'], 'biceps', DBB, 'Sit upright on the bench with your elbows pinned. Curl up, squeezing at the top, then lower for a slow 3 count.', { range: [8, 12], startLb: 20, subs: ['db-curl', 'db-hammer-curl'] }),
  ex('db-curl', 'Dumbbell Curl', ['biceps'], 'biceps', DB, 'Elbows pinned, supinate as you curl. No swinging; lower for a slow 3 count.', { range: [8, 12], startLb: 20, subs: ['db-hammer-curl'] }),
  ex('db-hammer-curl', 'Hammer Curl', ['biceps', 'forearms'], 'biceps', DB, 'Palms face each other throughout. Keep wrists straight.', { range: [8, 12], startLb: 20, subs: ['db-curl'] }),
  ex('db-concentration-curl', 'Concentration Curl', ['biceps'], 'biceps', DB, 'Seated on the floor, elbow braced against your inner thigh. Curl and squeeze at the top.', { range: [10, 15], startLb: 15, subs: ['db-curl'] }),
  ex('db-cross-body-curl', 'Cross-Body Hammer Curl', ['biceps', 'brachialis'], 'biceps', DB, 'Curl each dumbbell across toward the opposite shoulder.', { range: [10, 15], startLb: 15, subs: ['db-hammer-curl'] }),
  ex('db-zottman-curl', 'Zottman Curl', ['biceps', 'forearms'], 'biceps', DB, 'Curl palms up, rotate to palms down at the top, lower slowly.', { range: [8, 12], startLb: 15, subs: ['db-curl'] }),
  ex('db-wrist-curl', 'Dumbbell Wrist Curl', ['forearms'], 'forearm', DB, 'Forearms on your thighs, palms up. Curl only with the wrists.', { range: [12, 20], startLb: 10, subs: ['db-hammer-curl'] }),

  // ---- Squat pattern ----
  ex('db-goblet-squat', 'Goblet Squat', ['quads', 'glutes'], 'squat', DB, 'Hold one dumbbell at your chest. Sit between your hips, chest tall, knees track over toes.', { secondary: ['core'], range: [8, 12], startLb: 35, subs: ['db-front-squat', 'bodyweight-squat'] }),
  ex('db-front-squat', 'Dumbbell Front Squat', ['quads'], 'squat', DB, 'Dumbbells rest on your shoulders, elbows high. Squat to at least parallel.', { secondary: ['glutes', 'core'], range: [8, 12], startLb: 25, subs: ['db-goblet-squat'] }),
  ex('db-sumo-squat', 'Sumo Squat', ['quads', 'adductors', 'glutes'], 'squat', DB, 'Wide stance, toes out. Hold a dumbbell between your legs and keep your chest up.', { range: [10, 15], startLb: 35, subs: ['db-goblet-squat'] }),
  ex('bodyweight-squat', 'Tempo Bodyweight Squat', ['quads', 'glutes'], 'squat', BW, 'Take 3 seconds down, pause at the bottom, stand up fast.', { range: [15, 25], subs: ['jump-squat'] }),
  ex('jump-squat', 'Jump Squat', ['quads', 'glutes'], 'squat', BW, 'Squat, explode up, land softly through the whole foot.', { range: [10, 15], subs: ['bodyweight-squat'] }),
  ex('db-cossack-squat', 'Cossack Squat', ['quads', 'adductors', 'glutes'], 'squat', DB, 'Shift side to side into a deep single-leg squat, keeping the opposite leg straight.', { range: [8, 12], startLb: 15, subs: ['db-lateral-lunge'] }),
  ex('wall-sit', 'Wall Sit', ['quads'], 'hold', BW, 'Back flat to the wall, thighs parallel to the floor, knees over ankles.', { seconds: 45, subs: ['bodyweight-squat'] }),

  // ---- Lunge / single leg ----
  ex('db-step-up', 'Dumbbell Step-Up', ['quads', 'glutes'], 'lunge', DBB, 'Plant your whole foot on the bench and drive up through that heel. Lower slowly. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-reverse-lunge', 'db-split-squat'] }),
  ex('db-bulgarian-split-squat', 'Bulgarian Split Squat', ['quads', 'glutes'], 'lunge', DBB, 'Back foot on the bench, front foot well forward. Drop straight down until your front thigh is level, then drive up. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-split-squat', 'db-reverse-lunge'] }),
  ex('db-reverse-lunge', 'Dumbbell Reverse Lunge', ['quads', 'glutes'], 'lunge', DB, 'Step back, drop the back knee toward the floor, drive through the front heel. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-split-squat'] }),
  ex('db-walking-lunge', 'Walking Lunge', ['quads', 'glutes'], 'lunge', DB, 'Long strides, torso tall. Reps counted per leg.', { range: [10, 14], startLb: 20, subs: ['db-reverse-lunge'] }),
  ex('db-split-squat', 'Dumbbell Split Squat', ['quads', 'glutes'], 'lunge', DB, 'Staggered stance, drop straight down. Front shin stays near vertical. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-reverse-lunge'] }),
  ex('db-lateral-lunge', 'Lateral Lunge', ['quads', 'adductors', 'glutes'], 'lunge', DB, 'Step wide, sit back into the hip, keep the other leg straight. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-cossack-squat'] }),

  // ---- Hinge ----
  ex('db-rdl', 'Dumbbell Romanian Deadlift', ['hamstrings', 'glutes'], 'hinge', DB, 'Soft knees, push hips back, dumbbells slide down your thighs. Stop when hamstrings tighten.', { secondary: ['lower back'], range: [8, 12], startLb: 35, subs: ['db-stiff-leg-deadlift'] }),
  ex('db-stiff-leg-deadlift', 'Stiff-Leg Deadlift', ['hamstrings'], 'hinge', DB, 'Nearly straight legs, flat back. Feel the stretch, then squeeze glutes to stand.', { secondary: ['glutes', 'lower back'], range: [8, 12], startLb: 30, subs: ['db-rdl'] }),
  ex('db-single-leg-rdl', 'Single-Leg Romanian Deadlift', ['hamstrings', 'glutes'], 'hinge', DB, 'Hinge on one leg, back leg extends behind. Hips stay square. Reps per leg.', { range: [8, 12], startLb: 20, subs: ['db-rdl'] }),
  ex('db-good-morning', 'Dumbbell Good Morning', ['hamstrings', 'lower back'], 'hinge', DB, 'Hold one dumbbell at your chest. Hinge until your torso is near parallel.', { range: [10, 15], startLb: 25, subs: ['db-rdl'] }),
  ex('db-sumo-deadlift', 'Sumo Deadlift', ['glutes', 'hamstrings', 'adductors'], 'hinge', DB, 'Wide stance, dumbbell between the feet. Push the floor apart and stand tall.', { range: [8, 12], startLb: 40, subs: ['db-rdl'] }),

  // ---- Glutes / calves ----
  ex('db-bench-hip-thrust', 'Bench Hip Thrust', ['glutes'], 'glute', DBB, 'Upper back against the edge of the bench, dumbbell on your hips. Drive your hips up until your body is level, squeeze, and lower.', { secondary: ['hamstrings'], range: [10, 15], startLb: 45, subs: ['db-hip-thrust', 'glute-bridge'] }),
  ex('db-hip-thrust', 'Floor Hip Thrust', ['glutes'], 'glute', DB, 'Shoulders on the floor, dumbbell on your hips. Drive up, squeeze at the top for a beat.', { secondary: ['hamstrings'], range: [10, 15], startLb: 40, subs: ['glute-bridge'] }),
  ex('glute-bridge', 'Glute Bridge', ['glutes'], 'glute', BW, 'Heels close to your hips. Lift until your body is a straight line, squeeze hard.', { range: [15, 25], subs: ['single-leg-glute-bridge'] }),
  ex('single-leg-glute-bridge', 'Single-Leg Glute Bridge', ['glutes'], 'glute', BW, 'One foot planted, other leg extended. Hips level as you lift. Reps per leg.', { range: [10, 15], subs: ['glute-bridge'] }),
  ex('db-calf-raise', 'Standing Calf Raise', ['calves'], 'calf', DB, 'Rise onto the balls of your feet, pause at the top, lower to a deep stretch.', { range: [12, 20], startLb: 30, subs: ['single-leg-calf-raise'] }),
  ex('single-leg-calf-raise', 'Single-Leg Calf Raise', ['calves'], 'calf', DB, 'Hold a wall for balance. Full range, slow lower. Reps per leg.', { range: [10, 15], startLb: 15, subs: ['db-calf-raise'] }),

  // ---- Core ----
  ex('plank', 'Plank', ['abs'], 'core-brace', BW, 'Forearms down, squeeze glutes and quads, ribs tucked. Do not let hips sag.', { secondary: ['shoulders'], seconds: 60, subs: ['hollow-hold'] }),
  ex('side-plank', 'Side Plank', ['obliques'], 'core-brace', BW, 'Stack feet, lift hips so your body is a straight line. Time is per side.', { seconds: 30, subs: ['plank'] }),
  ex('hollow-hold', 'Hollow Hold', ['abs'], 'core-brace', BW, 'Low back pressed to the floor, arms and legs reaching long.', { seconds: 30, subs: ['plank'] }),
  ex('dead-bug', 'Dead Bug', ['abs'], 'core-flex', BW, 'Low back glued to the floor. Lower opposite arm and leg slowly. Reps per side.', { range: [10, 16], subs: ['crunch'] }),
  ex('crunch', 'Crunch', ['abs'], 'core-flex', BW, 'Curl the ribs toward the pelvis; hands light behind the head.', { range: [15, 25], subs: ['bicycle-crunch'] }),
  ex('bicycle-crunch', 'Bicycle Crunch', ['abs', 'obliques'], 'core-rotation', BW, 'Slow and controlled; rotate the ribcage, not just the elbows.', { range: [16, 30], subs: ['russian-twist'] }),
  ex('leg-raise', 'Lying Leg Raise', ['lower abs'], 'core-flex', BW, 'Press your low back down. Raise straight legs to vertical, lower without touching.', { range: [10, 15], subs: ['dead-bug'] }),
  ex('hanging-knee-raise', 'Hanging Knee Raise', ['lower abs'], 'core-flex', BAR, 'Hang from the bar, tilt the pelvis up and bring knees to chest. No swinging.', { range: [10, 15], subs: ['leg-raise'] }),
  ex('hanging-leg-raise', 'Hanging Leg Raise', ['lower abs'], 'core-flex', BAR, 'Straight legs, lift to hip height or above. Lower slowly.', { range: [8, 12], subs: ['hanging-knee-raise'] }),
  ex('russian-twist', 'Dumbbell Russian Twist', ['obliques'], 'core-rotation', DB, 'Lean back with a long spine, feet up if you can. Rotate side to side.', { range: [16, 30], startLb: 15, subs: ['bicycle-crunch'] }),
  ex('db-woodchop', 'Dumbbell Woodchop', ['obliques'], 'core-rotation', DB, 'Chop diagonally from high to low, pivoting the back foot. Reps per side.', { range: [10, 15], startLb: 15, subs: ['russian-twist'] }),
  ex('mountain-climber', 'Mountain Climber', ['abs', 'hip flexors'], 'core-flex', BW, 'High plank, drive knees to chest quickly with a flat back.', { range: [20, 40], subs: ['dead-bug'] }),
  ex('bird-dog', 'Bird Dog', ['lower back', 'abs'], 'core-brace', BW, 'Reach opposite arm and leg long, pause, no rotation in the hips. Reps per side.', { range: [10, 16], subs: ['dead-bug'] }),
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const e = EXERCISE_BY_ID[id];
  if (!e) throw new Error(`Unknown exercise ${id}`);
  return e;
}

export function requiresDumbbell(e: Exercise): boolean {
  return e.equipment.includes('dumbbell');
}

/** How many dumbbells are in use at once (0 for exercises without any). */
export function dumbbellCount(e: Exercise): number {
  return requiresDumbbell(e) ? (e.dumbbells ?? 2) : 0;
}

/** What the weight number means: each dumbbell of a pair, the one dumbbell held in both hands, or the dumbbell in the working hand. */
export function weightUnit(e: Exercise): string {
  if (dumbbellCount(e) === 2) return 'lb each';
  return e.perSide ? 'lb' : 'lb total';
}

/** "per arm", "per leg" or "per side" for exercises done one side at a time; empty otherwise. */
export function sideUnit(e: Exercise): string {
  return e.perSide ? `per ${e.perSide}` : '';
}

/** How many times a logged set is performed: twice for one-side-at-a-time exercises (once each side). */
export function sidesPerSet(e: Exercise): number {
  return e.perSide ? 2 : 1;
}
