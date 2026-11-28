import type { FrontAnimation } from '../types';
import { dbHammerCurl } from './dbHammerCurl';

// The hammer curl, but the forearm crosses the body toward the opposite shoulder.
export const dbCrossBodyCurl: FrontAnimation = {
  ...dbHammerCurl,
  id: 'db-cross-body-curl',
  via: { ...dbHammerCurl.end, arm: [-3, 100] },
  end: { ...dbHammerCurl.end, arm: [-6, 214] },
  primary: ['biceps', 'forearms'],
  view: { s: 1, tx: 0, ty: 8, ground: true },
  alt: 'Cross-body hammer curl, seen from the front: palms facing in, curl each dumbbell across toward the opposite shoulder, then lower.',
};
