import type { ExerciseAnimation } from '../types';
import { dbCurl } from './dbCurl';

export const dbZottmanCurl: ExerciseAnimation = {
  ...dbCurl,
  id: 'db-zottman-curl',
  primary: ['biceps', 'forearms'],
  secondary: [],
  alt: 'Zottman curl: curl palms up, rotate your palms down at the top, then lower slowly with palms down.',
};
