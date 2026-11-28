import type { AnyAnimation } from '../types';
import { dbProneY } from './dbProneY';

/**
 * Old-style figures for the exercises that don't have an illustrated figure yet. Delete each entry once
 * the new one lands in ../../exercises.
 */
export const ANIMATIONS: AnyAnimation[] = [
  dbProneY,
];

const BY_ID: Record<string, AnyAnimation> = Object.fromEntries(ANIMATIONS.map((a) => [a.id, a]));

export function getAnimation(id: string): AnyAnimation | undefined {
  return BY_ID[id];
}
