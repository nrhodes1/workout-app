import type { AnyAnimation } from '../types';
import { benchDip } from './benchDip';
import { birdDog } from './birdDog';
import { bodyweightSquat } from './bodyweightSquat';
import { dbBenchFly } from './dbBenchFly';
import { dbBenchHipThrust } from './dbBenchHipThrust';
import { dbBenchPress } from './dbBenchPress';
import { dbBenchPullover } from './dbBenchPullover';
import { dbBenchRow } from './dbBenchRow';
import { dbBenchSkullcrusher } from './dbBenchSkullcrusher';
import { dbBulgarianSplitSquat } from './dbBulgarianSplitSquat';
import { dbCloseFloorPress } from './dbCloseFloorPress';
import { dbConcentrationCurl } from './dbConcentrationCurl';
import { dbCossackSquat } from './dbCossackSquat';
import { dbCrossBodyCurl } from './dbCrossBodyCurl';
import { dbFloorFly } from './dbFloorFly';
import { dbFrontSquat } from './dbFrontSquat';
import { dbGoodMorning } from './dbGoodMorning';
import { dbHighPull } from './dbHighPull';
import { dbHipThrust } from './dbHipThrust';
import { dbLeaningLateralRaise } from './dbLeaningLateralRaise';
import { dbOneArmRow } from './dbOneArmRow';
import { dbProneY } from './dbProneY';
import { dbPushPress } from './dbPushPress';
import { dbRenegadeRow } from './dbRenegadeRow';
import { dbSeatedCurl } from './dbSeatedCurl';
import { dbSeatedPress } from './dbSeatedPress';
import { dbSingleLegRdl } from './dbSingleLegRdl';
import { dbSkullcrusher } from './dbSkullcrusher';
import { dbSplitSquat } from './dbSplitSquat';
import { dbSqueezePress } from './dbSqueezePress';
import { dbStepUp } from './dbStepUp';
import { dbStiffLegDeadlift } from './dbStiffLegDeadlift';
import { dbStraightArmPulldown } from './dbStraightArmPulldown';
import { dbSumoDeadlift } from './dbSumoDeadlift';
import { dbWalkingLunge } from './dbWalkingLunge';
import { dbWoodchop } from './dbWoodchop';
import { dbZottmanCurl } from './dbZottmanCurl';
import { deadBug } from './deadBug';
import { diamondPushup } from './diamondPushup';
import { hangingLegRaise } from './hangingLegRaise';
import { hollowHold } from './hollowHold';
import { jumpSquat } from './jumpSquat';
import { legRaise } from './legRaise';
import { mountainClimber } from './mountainClimber';
import { neutralPullUp } from './neutralPullUp';
import { pikePushup } from './pikePushup';
import { plank } from './plank';
import { pushupHoldLow } from './pushupHoldLow';
import { singleLegCalfRaise } from './singleLegCalfRaise';
import { singleLegGluteBridge } from './singleLegGluteBridge';
import { wallSit } from './wallSit';
import { widePushup } from './widePushup';

/**
 * Old-style figures for the exercises that don't have an illustrated figure yet. Delete each entry once
 * the new one lands in ../../exercises. (dbCurl, pushUp, dbCalfRaise and gluteBridge are kept unregistered:
 * variants here still build on their poses.)
 */
export const ANIMATIONS: AnyAnimation[] = [
  benchDip,
  birdDog,
  bodyweightSquat,
  dbBenchFly,
  dbBenchHipThrust,
  dbBenchPress,
  dbBenchPullover,
  dbBenchRow,
  dbBenchSkullcrusher,
  dbBulgarianSplitSquat,
  dbCloseFloorPress,
  dbConcentrationCurl,
  dbCossackSquat,
  dbCrossBodyCurl,
  dbFloorFly,
  dbFrontSquat,
  dbGoodMorning,
  dbHighPull,
  dbHipThrust,
  dbLeaningLateralRaise,
  dbOneArmRow,
  dbProneY,
  dbPushPress,
  dbRenegadeRow,
  dbSeatedCurl,
  dbSeatedPress,
  dbSingleLegRdl,
  dbSkullcrusher,
  dbSplitSquat,
  dbSqueezePress,
  dbStepUp,
  dbStiffLegDeadlift,
  dbStraightArmPulldown,
  dbSumoDeadlift,
  dbWalkingLunge,
  dbWoodchop,
  dbZottmanCurl,
  deadBug,
  diamondPushup,
  hangingLegRaise,
  hollowHold,
  jumpSquat,
  legRaise,
  mountainClimber,
  neutralPullUp,
  pikePushup,
  plank,
  pushupHoldLow,
  singleLegCalfRaise,
  singleLegGluteBridge,
  wallSit,
  widePushup,
];

const BY_ID: Record<string, AnyAnimation> = Object.fromEntries(ANIMATIONS.map((a) => [a.id, a]));

export function getAnimation(id: string): AnyAnimation | undefined {
  return BY_ID[id];
}
