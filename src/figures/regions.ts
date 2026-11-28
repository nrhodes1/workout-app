/** Body profiles and the muscle-region registry, ported from SPECS/figures-reference.html. */
import type { Profile } from './geometry';
import type { Region, SideRegion } from './types';

/** Side-view silhouette profiles: [t, back, front]. */
export const PROFILES = {
  thigh: [[0, 8.6, 8.4], [0.28, 9.4, 9.6], [0.6, 7.8, 8.2], [0.88, 5.6, 6.0], [1, 5.2, 5.4]],
  shin: [[0, 5.2, 5.2], [0.18, 6.8, 5.2], [0.42, 6.4, 4.6], [0.78, 4.0, 3.7], [1, 3.7, 3.6]],
  torso: [[0, 9.0, 8.0], [0.1, 9.6, 8.6], [0.28, 8.2, 8.4], [0.5, 9.2, 10.2], [0.7, 11.0, 11.6], [0.88, 9.6, 9.0], [1, 6.8, 6.8]],
  upperArm: [[0, 5.0, 5.2], [0.3, 5.2, 5.4], [0.7, 4.1, 4.4], [1, 3.7, 3.8]],
  forearm: [[0, 3.8, 3.9], [0.25, 4.4, 4.5], [0.7, 3.4, 3.4], [1, 2.7, 2.7]],
} satisfies Record<string, Profile>;

/** Front and back silhouettes are wider than the side-view depths. */
export const FRONT_PROFILES = {
  thigh: [[0, 12.5, 12.5], [0.3, 12, 12], [0.65, 9.5, 9.5], [0.9, 6.6, 6.6], [1, 6, 6]],
  shin: [[0, 6, 6], [0.2, 8.4, 8.4], [0.5, 7, 7], [0.85, 4.8, 4.8], [1, 4.2, 4.2]],
  torso: [[0, 21, 21], [0.1, 22, 22], [0.3, 18.5, 18.5], [0.5, 19, 19], [0.75, 23, 23], [0.92, 25.5, 25.5], [0.99, 20, 20]],
  upperArm: [[0, 7.4, 7.4], [0.3, 7.4, 7.4], [0.7, 5.6, 5.6], [1, 4.6, 4.6]],
  forearm: [[0, 5, 5], [0.25, 5.6, 5.6], [0.7, 4.3, 4.3], [1, 3.4, 3.4]],
} satisfies Record<string, Profile>;

export type SegmentName = keyof typeof PROFILES;

/** Side-view regions drawn in a segment's own frame. Glutes and delts are circles, built in the scene. */
export const REGIONS: Record<
  Exclude<SideRegion, 'glutes' | 'frontDelts' | 'sideDelts' | 'rearDelts'>,
  { seg: SegmentName; profile: Profile; caps: [number, number]; layer: 'body' | 'arm' }
> = {
  hamstrings: { seg: 'thigh', profile: [[0, 12, -1], [0.06, 12, -1], [0.3, 12, -2.5], [0.6, 12, -1.5], [0.9, 12, 1.2]], caps: [6, 2], layer: 'body' },
  quads: { seg: 'thigh', profile: [[0.08, -1, 12], [0.3, -2.5, 12], [0.65, -1.5, 12], [0.92, 1, 12]], caps: [2, 2], layer: 'body' },
  calves: { seg: 'shin', profile: [[0.1, 12, -1], [0.3, 12, -2.2], [0.55, 12, -1], [0.78, 12, 1]], caps: [2, 2], layer: 'body' },
  lowerBack: { seg: 'torso', profile: [[0, 12, -1], [0.05, 12, -1], [0.3, 12, -2], [0.55, 12, -0.5]], caps: [6, 2], layer: 'body' },
  upperBack: { seg: 'torso', profile: [[0.5, 12, -1], [0.72, 12, -2.5], [0.94, 12, -0.5]], caps: [2, 2], layer: 'body' },
  lats: { seg: 'torso', profile: [[0.3, 12, -1], [0.5, 12, -3.5], [0.75, 12, -3], [0.9, 12, -0.5]], caps: [2, 2], layer: 'body' },
  chest: { seg: 'torso', profile: [[0.5, -1, 12], [0.72, -2.5, 12], [0.92, -0.5, 12]], caps: [2, 2], layer: 'body' },
  abs: { seg: 'torso', profile: [[0.06, -1, 12], [0.28, -2.5, 12], [0.5, -1, 12]], caps: [2, 2], layer: 'body' },
  // The side of the waist: a band straddling the torso axis, between the abs and the lower back.
  obliques: { seg: 'torso', profile: [[0.08, 3.5, 3], [0.3, 5.5, 5], [0.55, 3.5, 3]], caps: [2, 2], layer: 'body' },
  biceps: { seg: 'upperArm', profile: [[0.12, -1, 12], [0.45, -2.2, 12], [0.85, -1, 12]], caps: [2, 2], layer: 'arm' },
  triceps: { seg: 'upperArm', profile: [[0.12, 12, -1], [0.45, 12, -2.2], [0.85, 12, -1]], caps: [2, 2], layer: 'arm' },
  forearms: { seg: 'forearm', profile: [[0.08, 12, 12], [0.9, 12, 12]], caps: [2, 1], layer: 'arm' },
};

export const MUSCLE_NAMES: Record<Region, string> = {
  chest: 'Chest',
  abs: 'Abs',
  obliques: 'Obliques',
  quads: 'Quads',
  adductors: 'Adductors',
  biceps: 'Biceps',
  frontDelts: 'Front delts',
  sideDelts: 'Side delts',
  rearDelts: 'Rear delts',
  forearms: 'Forearms',
  traps: 'Traps',
  calves: 'Calves',
  upperBack: 'Upper back',
  lowerBack: 'Lower back',
  lats: 'Lats',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  triceps: 'Triceps',
};

/** Which muscles the Today body map can show on each figure. */
export const MAP_FRONT: Region[] = ['chest', 'abs', 'obliques', 'quads', 'adductors', 'biceps', 'frontDelts', 'sideDelts', 'forearms', 'traps', 'calves'];
export const MAP_BACK: Region[] = ['upperBack', 'lowerBack', 'lats', 'glutes', 'hamstrings', 'calves', 'rearDelts', 'sideDelts', 'triceps', 'traps', 'forearms'];
