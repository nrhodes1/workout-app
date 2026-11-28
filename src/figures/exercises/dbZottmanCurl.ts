import type { SideAnimation } from '../types';
import { dbCurl } from './dbCurl';

// The curl with a slow lowering, since the palms turn down at the top. The wrist rotation doesn't show from the side.
export const dbZottmanCurl: SideAnimation = {
  ...dbCurl,
  id: 'db-zottman-curl',
  primary: ['biceps', 'forearms'],
  secondary: ['frontDelts'],
  timing: [500, 1100, 700, 2600],
  view: { s: 1, tx: 89.8, ty: 4.6, ground: true },
  alt: 'Zottman curl: curl palms up, rotate to palms down at the top, then lower slowly.',
};
