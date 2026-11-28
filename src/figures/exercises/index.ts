import type { ExerciseAnimation } from '../types';
import { benchDip } from './benchDip';
import { bicycleCrunch } from './bicycleCrunch';
import { birdDog } from './birdDog';
import { bodyweightSquat } from './bodyweightSquat';
import { chinUp } from './chinUp';
import { crunch } from './crunch';
import { dbArnoldPress } from './dbArnoldPress';
import { dbBenchFly } from './dbBenchFly';
import { dbBenchHipThrust } from './dbBenchHipThrust';
import { dbBenchPress } from './dbBenchPress';
import { dbBenchPullover } from './dbBenchPullover';
import { dbBenchRow } from './dbBenchRow';
import { dbBenchSkullcrusher } from './dbBenchSkullcrusher';
import { dbBentRow } from './dbBentRow';
import { dbBulgarianSplitSquat } from './dbBulgarianSplitSquat';
import { dbCalfRaise } from './dbCalfRaise';
import { dbChestRowProne } from './dbChestRowProne';
import { dbCloseFloorPress } from './dbCloseFloorPress';
import { dbConcentrationCurl } from './dbConcentrationCurl';
import { dbCossackSquat } from './dbCossackSquat';
import { dbCrossBodyCurl } from './dbCrossBodyCurl';
import { dbCurl } from './dbCurl';
import { dbFloorFly } from './dbFloorFly';
import { dbFloorPress } from './dbFloorPress';
import { dbFrontRaise } from './dbFrontRaise';
import { dbFrontSquat } from './dbFrontSquat';
import { dbGobletSquat } from './dbGobletSquat';
import { dbGoodMorning } from './dbGoodMorning';
import { dbHammerCurl } from './dbHammerCurl';
import { dbHighPull } from './dbHighPull';
import { dbHipThrust } from './dbHipThrust';
import { dbKickback } from './dbKickback';
import { dbLateralLunge } from './dbLateralLunge';
import { dbLateralRaise } from './dbLateralRaise';
import { dbLeaningLateralRaise } from './dbLeaningLateralRaise';
import { dbOneArmRow } from './dbOneArmRow';
import { dbOverheadExtension } from './dbOverheadExtension';
import { dbOverheadPress } from './dbOverheadPress';
import { dbProneY } from './dbProneY';
import { dbPullover } from './dbPullover';
import { dbPushPress } from './dbPushPress';
import { dbRdl } from './dbRdl';
import { dbRenegadeRow } from './dbRenegadeRow';
import { dbReverseFly } from './dbReverseFly';
import { dbReverseLunge } from './dbReverseLunge';
import { dbSeatedCurl } from './dbSeatedCurl';
import { dbSeatedPress } from './dbSeatedPress';
import { dbShrug } from './dbShrug';
import { dbSingleLegRdl } from './dbSingleLegRdl';
import { dbSkullcrusher } from './dbSkullcrusher';
import { dbSplitSquat } from './dbSplitSquat';
import { dbSqueezePress } from './dbSqueezePress';
import { dbStepUp } from './dbStepUp';
import { dbStiffLegDeadlift } from './dbStiffLegDeadlift';
import { dbStraightArmPulldown } from './dbStraightArmPulldown';
import { dbSumoDeadlift } from './dbSumoDeadlift';
import { dbSumoSquat } from './dbSumoSquat';
import { dbWalkingLunge } from './dbWalkingLunge';
import { dbWoodchop } from './dbWoodchop';
import { dbWristCurl } from './dbWristCurl';
import { dbZottmanCurl } from './dbZottmanCurl';
import { deadBug } from './deadBug';
import { diamondPushup } from './diamondPushup';
import { gluteBridge } from './gluteBridge';
import { hangingKneeRaise } from './hangingKneeRaise';
import { hangingLegRaise } from './hangingLegRaise';
import { hollowHold } from './hollowHold';
import { jumpSquat } from './jumpSquat';
import { legRaise } from './legRaise';
import { mountainClimber } from './mountainClimber';
import { neutralPullUp } from './neutralPullUp';
import { pikePushup } from './pikePushup';
import { plank } from './plank';
import { pullUp } from './pullUp';
import { pushUp } from './pushUp';
import { pushupHoldLow } from './pushupHoldLow';
import { russianTwist } from './russianTwist';
import { sidePlank } from './sidePlank';
import { singleLegCalfRaise } from './singleLegCalfRaise';
import { singleLegGluteBridge } from './singleLegGluteBridge';
import { wallSit } from './wallSit';
import { widePullUp } from './widePullUp';
import { widePushup } from './widePushup';

/**
 * Illustrated figures. Ids must match the planner's exercise ids (the checks enforce it). Exercises that
 * are not here yet still use their old figure (../legacy) and are listed in figures-v2.md.
 */
export const ANIMATIONS: ExerciseAnimation[] = [
  benchDip,
  bicycleCrunch,
  birdDog,
  bodyweightSquat,
  chinUp,
  crunch,
  dbArnoldPress,
  dbBenchFly,
  dbBenchHipThrust,
  dbBenchPress,
  dbBenchPullover,
  dbBenchRow,
  dbBenchSkullcrusher,
  dbBentRow,
  dbBulgarianSplitSquat,
  dbCalfRaise,
  dbChestRowProne,
  dbCloseFloorPress,
  dbConcentrationCurl,
  dbCossackSquat,
  dbCrossBodyCurl,
  dbCurl,
  dbFloorFly,
  dbFloorPress,
  dbFrontRaise,
  dbFrontSquat,
  dbGobletSquat,
  dbGoodMorning,
  dbHammerCurl,
  dbHighPull,
  dbHipThrust,
  dbKickback,
  dbLateralLunge,
  dbLateralRaise,
  dbLeaningLateralRaise,
  dbOneArmRow,
  dbOverheadExtension,
  dbOverheadPress,
  dbProneY,
  dbPullover,
  dbPushPress,
  dbRdl,
  dbRenegadeRow,
  dbReverseFly,
  dbReverseLunge,
  dbSeatedCurl,
  dbSeatedPress,
  dbShrug,
  dbSingleLegRdl,
  dbSkullcrusher,
  dbSplitSquat,
  dbSqueezePress,
  dbStepUp,
  dbStiffLegDeadlift,
  dbStraightArmPulldown,
  dbSumoDeadlift,
  dbSumoSquat,
  dbWalkingLunge,
  dbWoodchop,
  dbWristCurl,
  dbZottmanCurl,
  deadBug,
  diamondPushup,
  gluteBridge,
  hangingKneeRaise,
  hangingLegRaise,
  hollowHold,
  jumpSquat,
  legRaise,
  mountainClimber,
  neutralPullUp,
  pikePushup,
  plank,
  pullUp,
  pushUp,
  pushupHoldLow,
  russianTwist,
  sidePlank,
  singleLegCalfRaise,
  singleLegGluteBridge,
  wallSit,
  widePullUp,
  widePushup,
];

const BY_ID: Record<string, ExerciseAnimation> = Object.fromEntries(ANIMATIONS.map((a) => [a.id, a]));

export function getAnimation(id: string): ExerciseAnimation | undefined {
  return BY_ID[id];
}
