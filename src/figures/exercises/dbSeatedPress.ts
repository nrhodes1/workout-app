import type { SideAnimation } from '../types';
import { dbOverheadPress } from './dbOverheadPress';

// The overhead press seated on the end of a bench, thighs level and feet planted.
export const dbSeatedPress: SideAnimation = {
  ...dbOverheadPress,
  id: 'db-seated-press',
  pin: { joint: 'ankle', at: [230, 244] },
  bench: { x0: 70, x1: 175, top: 191 },
  start: { ...dbOverheadPress.start, thigh: 0, shin: 90 },
  end: { ...dbOverheadPress.end, thigh: 0, shin: 90 },
  primary: ['frontDelts', 'triceps'],
  secondary: ['chest', 'upperBack'],
  view: { s: 1, tx: 31.5, ty: -0.1, ground: true },
  alt: 'Seated dumbbell shoulder press: sitting tall on the bench, press the dumbbells from your shoulders straight overhead, then lower them.',
};
