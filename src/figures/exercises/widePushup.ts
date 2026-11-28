import type { SideAnimation } from '../types';
import { pushUp } from './pushUp';

// The push-up, with the slow three-second lowering the planner cues. The wider grip barely reads from the side.
export const widePushup: SideAnimation = {
  ...pushUp,
  id: 'wide-pushup',
  primary: ['chest'],
  secondary: ['frontDelts', 'triceps', 'abs'],
  timing: [500, 3000, 400, 1300],
  alt: 'Wide push-up: hands a thumb-width outside your shoulders, body in one line; lower your chest slowly for three seconds, then press back up.',
};
