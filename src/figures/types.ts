export type Pt = [number, number];

/** Absolute screen degrees: 0 = forward (right), 90 = down, -90 = up. */
export interface Angles {
  thigh: number; // hip → knee
  shin: number; // knee → ankle
  torso: number; // hip → shoulder
  neck: number; // shoulder → head center
  upperArm: number; // shoulder → elbow (ignored when ik is set)
  forearm: number; // elbow → hand (ignored when ik is set)
}

export type Pin =
  | { joint: 'ankle'; at: Pt; to?: Pt } // standing and push-up; `to` moves the anchor over the motion (calf raise)
  | { joint: 'hand' | 'hip'; at: Pt }; // hanging (pull-up); hip for floor press

export interface Ik {
  hand: Pt; // fixed hand target in canvas space
  side: 1 | -1;
}

export type Region =
  | 'glutes'
  | 'hamstrings'
  | 'quads'
  | 'adductors'
  | 'calves'
  | 'lowerBack'
  | 'upperBack'
  | 'lats'
  | 'traps'
  | 'chest'
  | 'abs'
  | 'obliques'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'biceps'
  | 'triceps'
  | 'forearms';

/** Regions the side view can draw; the others only exist from the front or back. */
export type SideRegion = Exclude<Region, 'adductors' | 'traps'>;

export type Held =
  | { type: 'plate'; r: number; off: Pt } // barbell plate r 20 off [7, 4]; dumbbell end-on r 13 off [5, 3]
  | { type: 'vert' }; // dumbbell held vertically (goblet squat)

export type Prop = 'pullUpBar';

/** A flat bench, side on, in figure space: the pad spans x0..x1 with its top at `top`; the legs reach the ground. */
export interface Bench {
  x0: number;
  x1: number;
  top: number;
}

export interface ArmAngles {
  upperArm: number;
  forearm: number;
}

/** Fit transform: one constant offset and scale per exercise. */
export interface View {
  s: number;
  tx: number;
  ty: number;
  ground: boolean; // false when hanging
  shadow?: boolean; // long ground shadow for floor exercises
}

/** ms: hold at start, move to end, hold at end, move back. */
export type Timing = [holdStart: number, toEnd: number, holdEnd: number, toStart: number];

interface Meta {
  id: string; // must match the planner's exercise id
  timing?: Timing;
  view: View;
  thumbPose?: 0 | 1; // frame for static thumbnails, default 1
  alt: string;
}

export interface LegAngles {
  thigh: number;
  shin: number;
}

export interface SideAnimation extends Meta {
  front?: false;
  pin: Pin;
  foot?: number | [number, number]; // shoe rotation about the ankle; a pair is start and end
  far?: { start: LegAngles; end: LegAngles; via?: LegAngles; foot?: [number, number] }; // independent far leg (lunge)
  farArm?: { start: ArmAngles; end: ArmAngles; via?: ArmAngles }; // independent far arm (braced on a bench, bird dog)
  bench?: Bench;
  farHeld?: boolean; // the far hand holds a weight too (renegade row)
  wrist?: number | [number, number]; // hand bend at the wrist, degrees from the forearm line; a pair is start and end
  wall?: number; // x of a wall surface behind the figure (wall sit)
  face?: number; // facing angle override, for lying exercises (-90 = face up)
  start: Angles;
  end: Angles;
  via?: Angles;
  ik?: Ik;
  hand?: 'fist' | 'flat';
  held?: Held;
  props?: Prop[];
  primary: SideRegion[];
  secondary?: SideRegion[];
}

/** Front and back views: a pelvis-rooted rig, feet planted by leg IK, arms mirrored. */
export interface FrontPose {
  lean: number; // degrees from vertical, positive to screen right
  scale: number; // torso length factor (bent-over views); negative recedes the body upward (head-end view)
  shrug: number;
  pelvis: Pt; // offset from standing
  feet: Pt; // [left, right] x offsets from center
  arm: Pt; // [upperArm, forearm] from straight down, positive = outward
  lift?: number; // heel raise
  armL?: Pt; // the left arm on its own; by default it mirrors `arm`
  hands?: Pt; // both hands meet here (one dumbbell in both hands), arms solved to it
}

export interface FrontAnimation extends Meta {
  front: true;
  back?: boolean;
  start: FrontPose;
  end: FrontPose;
  via?: FrontPose; // midpoint pose, for swings over 180° or a path that isn't a straight line
  held?: 'both' | 'R' | 'L' | 'vert';
  head?: Pt; // head position relative to the shoulder midpoint
  grip?: number; // hands fixed on a pull-up bar at CX ± grip
  barY?: number;
  hang?: number; // ankles hang at pelvis + hang
  gripL?: Pt; // the left hand holds a fixed point (a doorframe), arm solved to it
  frame?: number; // x of a doorframe post, drawn as neutral equipment
  tilt?: { deg: number | [number, number]; at: Pt }; // the whole figure rotated about `at` (side plank)
  /** Lying, seen from the head end: legs hidden behind the body, the torso foreshortened (`scale`). */
  headEnd?: { floor: number; bench?: number };
  mat?: boolean; // lying, seen from above: an exercise mat drawn behind the body
  /** Display options used by the Today muscle map. */
  still?: boolean;
  sdrop?: number;
  detailHands?: boolean;
  primary: Region[];
  secondary?: Region[];
}

export type ExerciseAnimation = SideAnimation | FrontAnimation;
