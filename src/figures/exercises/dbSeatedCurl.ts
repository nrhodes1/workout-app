import type { SideAnimation } from '../types';
import { dbCurl } from './dbCurl';
import { dbSeatedPress } from './dbSeatedPress';

// The dumbbell curl, seated on the end of a bench.
export const dbSeatedCurl: SideAnimation = {
  ...dbCurl,
  id: 'db-seated-curl',
  pin: dbSeatedPress.pin,
  bench: dbSeatedPress.bench,
  start: { ...dbCurl.start, thigh: 0, shin: 90 },
  via: { ...dbCurl.via!, thigh: 0, shin: 90 },
  end: { ...dbCurl.end, thigh: 0, shin: 90 },
  view: { s: 1, tx: 31.5, ty: -28.3, ground: true },
  alt: 'Seated dumbbell curl: sitting tall on the bench with your elbows at your sides, curl the dumbbells to your shoulders, then lower slowly.',
};
