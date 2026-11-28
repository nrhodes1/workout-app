import type { SideAnimation } from '../types';
import { dbRdl } from './dbRdl';

// The Romanian deadlift hinge with one dumbbell held at the chest; the arms turn with the torso.
export const dbGoodMorning: SideAnimation = {
  ...dbRdl,
  id: 'db-good-morning',
  start: { thigh: 86, shin: 94, torso: -92, neck: -88, upperArm: 84, forearm: -66 },
  end: { thigh: 80, shin: 93, torso: -18, neck: -34, upperArm: 158, forearm: 8 },
  primary: ['hamstrings', 'lowerBack'],
  secondary: ['glutes'],
  view: { s: 1, tx: 65.6, ty: 4.5, ground: true },
  alt: 'Dumbbell good morning: hold one dumbbell at your chest, push your hips back and hinge until your torso is near parallel to the floor, then stand.',
};
