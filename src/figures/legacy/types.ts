export type Pt = [number, number];

export interface Angles {
  thigh: number; // hip → knee
  shin: number; // knee → ankle
  torso: number; // hip → shoulder
  neck: number; // shoulder → head center
  upperArm: number; // shoulder → elbow
  forearm: number; // elbow → hand
  foot?: number; // heel → toe, default 0
}

export type Pin =
  | { joint: 'ankle' | 'toe'; at?: Pt } // default: foot on the ground line
  | { joint: 'hand' | 'hip' | 'shoulder'; at: Pt };

export type Region =
  | 'glutes'
  | 'hamstrings'
  | 'quads'
  | 'calves'
  | 'lowerBack'
  | 'upperBack'
  | 'lats'
  | 'chest'
  | 'abs'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'biceps'
  | 'triceps'
  | 'forearms';

export interface Held {
  kind: 'dumbbell' | 'barbell'; // barbell = plate seen end-on
  view?: 'end-on' | 'side'; // dumbbell only; 'side' = axis perpendicular to forearm
}

export type Prop = { kind: 'pullUpBar'; at: Pt } | { kind: 'bench'; at: Pt; angle?: number };

export interface Timing {
  holdStart: number;
  toEnd: number;
  holdEnd: number;
  toStart: number;
}

export interface LegPose {
  thigh: number;
  shin: number;
  foot?: number;
}

export interface ExerciseAnimation {
  id: string; // must match the planner's exercise id
  view?: 'side';
  pin: Pin;
  start: Angles;
  end: Angles;
  via?: Angles | Angles[]; // optional mid pose(s), evenly spaced, for non-linear paths or planted feet
  held?: Held;
  props?: Prop[];
  primary: Region[];
  secondary?: Region[];
  timing?: Timing; // ms
  easing?: 'cubic' | 'sine' | 'linear'; // default 'cubic'
  thumbPose?: 0 | 1; // frame for static thumbnails, default 1
  /** Draw the working arm and its weight in front of the torso and muscle tints (rows, where the arm passes the body). */
  armInFront?: boolean;
  /** Static far-side arm, drawn behind the body: the supporting arm in a renegade row. */
  farArm?: { upperArm: number; forearm: number; dx?: number };
  /** Far-side leg, drawn behind the body and animated like the near leg (lunges, bird dog, mountain climber). */
  farLeg?: { start: LegPose; end: LegPose; via?: LegPose | LegPose[] };
  /** The near foot may leave the ground (mountain climber), so floor checks skip the toe. */
  freeFoot?: boolean;
  supine?: boolean; // lying on the back: the body's front faces up, so muscle regions flip front and back
  alt: string;
}

export type SegmentName = 'thigh' | 'shin' | 'torso' | 'neck' | 'upperArm' | 'forearm';
export type JointName = 'hip' | 'knee' | 'ankle' | 'heel' | 'toe' | 'shoulder' | 'head' | 'elbow' | 'hand';

export interface Frame {
  /** Interpolation fraction this frame was solved at (0 = start, 1 = end). */
  t: number;
  pts: Record<JointName, Pt>;
  /** Resolved absolute angles for this frame (foot defaulted to 0). */
  angles: Required<Angles>;
}

/** ---- Front and rear views -------------------------------------------------------------------
 * Same idea as the side model, seen from the front or behind. Angles are still screen-space degrees
 * (0 = right, 90 = down, -90 = up). "L" and "R" are the figure's sides AS SEEN ON SCREEN, in either view.
 */
export interface ArmAngles {
  upperArm: number;
  forearm: number;
}

export interface FrontLeg {
  thigh: number;
  shin: number;
}

export interface FrontPose {
  torso: number; // hip center → shoulder center; -90 = upright, other values lean or lie the body
  neck: number;
  armL: ArmAngles;
  armR: ArmAngles;
  legL: FrontLeg;
  legR: FrontLeg;
  /** Shoulders raised toward the ears, in units (shrug). Default 0. */
  lift?: number;
  /** Foreshortening of the torso for a bent-over body seen end-on, 1 = upright. Default 1. */
  torsoLen?: number;
  /** Neck length in units, default 21. Short for a head resting on the floor seen from the head end. */
  neckLen?: number;
}

export type FrontPin =
  | { joint: 'ankleL' | 'ankleR'; at?: Pt } // default: foot on the ground line
  | { joint: 'handL' | 'handR' | 'hip' | 'shoulder'; at: Pt };

/** A vertical post (doorframe) the figure can hold, or a bench seen end-on under a lying figure. */
export type FrontProp = { kind: 'post'; at: Pt } | { kind: 'bench'; at: Pt };

export interface FrontAnimation {
  id: string;
  view: 'front' | 'rear';
  pin: FrontPin;
  start: FrontPose;
  end: FrontPose;
  /** Mid poses, evenly spaced between start and end. A list lets planted feet stay planted. */
  via?: FrontPose | FrontPose[];
  held?: Held;
  heldHands?: 'both' | 'L' | 'R';
  props?: FrontProp[];
  primary: Region[];
  secondary?: Region[];
  /** Which limbs' muscle tints show. Default both. */
  activeSide?: 'both' | 'L' | 'R';
  /** Draw only the upper body (shoulders, head, arms): lying exercises seen from the head end. */
  partial?: boolean;
  timing?: Timing;
  easing?: 'cubic' | 'sine' | 'linear';
  thumbPose?: 0 | 1;
  alt: string;
}

export type AnyAnimation = ExerciseAnimation | FrontAnimation;

export function isFront(a: AnyAnimation): a is FrontAnimation {
  return a.view === 'front' || a.view === 'rear';
}

export type FrontJoint =
  | 'hip'
  | 'hipL'
  | 'hipR'
  | 'kneeL'
  | 'kneeR'
  | 'ankleL'
  | 'ankleR'
  | 'shoulder'
  | 'shoulderL'
  | 'shoulderR'
  | 'head'
  | 'elbowL'
  | 'elbowR'
  | 'handL'
  | 'handR';

export interface FrontFrame {
  t: number;
  pts: Record<FrontJoint, Pt>;
  pose: Required<Pick<FrontPose, 'torso' | 'neck' | 'lift' | 'torsoLen' | 'neckLen'>> & Pick<FrontPose, 'armL' | 'armR' | 'legL' | 'legR'>;
}
