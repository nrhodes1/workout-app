import type { ExerciseAnimation } from '../types';
import { pushUp } from './pushUp';

export const widePushup: ExerciseAnimation = {
  ...pushUp,
  id: 'wide-pushup',
  alt: 'Wide push-up: hands a thumb-width outside your shoulders, body in one line; lower your chest slowly, then press back up.',
  secondary: ['triceps', 'frontDelts', 'abs'],
};
