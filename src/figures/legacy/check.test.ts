import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID } from '../../data/exercises';
import { checkAnimation, checkGolden } from './check';
import { ANIMATIONS } from './exercises';
import { lerpAngles } from './skeleton';

// The old-style figures keep their checks until each one is replaced.
describe('old-style figure checks', () => {
  it('deadlift golden test locks the old solver math', () => {
    expect(checkGolden()).toEqual([]);
  });

  const ids = new Set(Object.keys(EXERCISE_BY_ID));
  for (const anim of ANIMATIONS) {
    it(`${anim.id} passes every automated check`, () => {
      expect(checkAnimation(anim, ids)).toEqual([]);
    });
  }

  it('uses the via pose at the midpoint', () => {
    const pose = (thigh: number) => ({ thigh, shin: 0, torso: 0, neck: 0, upperArm: 0, forearm: 0 });
    const a = { start: pose(0), via: pose(40), end: pose(10) };
    expect(lerpAngles(a, 0.5).thigh).toBe(40);
    expect(lerpAngles(a, 0).thigh).toBe(0);
    expect(lerpAngles(a, 1).thigh).toBe(10);
  });
});
