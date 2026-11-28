import type { ExerciseAnimation } from '../types';
import { pushUp } from './pushUp';

export const diamondPushup: ExerciseAnimation = {
  ...pushUp,
  id: 'diamond-pushup',
  alt: 'Diamond push-up: hands together under your chest, elbows brushing your ribs; lower your chest to your hands, then press up.',
  primary: ['triceps', 'chest'],
  secondary: ['frontDelts', 'abs'],
};
