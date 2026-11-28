import { describe, expect, it } from 'vitest';
import v2 from '../../figures-v2.md?raw';
import { EXERCISE_BY_ID } from '../data/exercises';
import { checkAnimation, checkGolden } from './check';
import { ANIMATIONS, getAnimation } from './exercises';
import { lerpAngles } from './skeleton';
import { fractionAt, loopLength, progressAt } from './timeline';

// Run with: npm run check:figures
describe('figure checks', () => {
  it('deadlift golden test locks the solver math', () => {
    expect(checkGolden()).toEqual([]);
  });

  const ids = new Set(Object.keys(EXERCISE_BY_ID));
  for (const anim of ANIMATIONS) {
    it(`${anim.id} passes every automated check`, () => {
      expect(checkAnimation(anim, ids)).toEqual([]);
    });
  }
});

describe('coverage', () => {
  it('every planner exercise has a figure or is listed in figures-v2.md', () => {
    const missing = Object.keys(EXERCISE_BY_ID).filter((id) => !getAnimation(id) && !v2.includes('`' + id + '`'));
    expect(missing).toEqual([]);
  });

  it('nothing is both authored and listed as skipped', () => {
    const both = ANIMATIONS.map((a) => a.id).filter((id) => v2.includes('| `' + id + '`'));
    expect(both).toEqual([]);
  });
});

describe('timeline', () => {
  it('holds at start, moves to end, holds, moves back (4.5 s loop)', () => {
    expect(loopLength({ holdStart: 500, toEnd: 1500, holdEnd: 600, toStart: 1900 })).toBe(4500);
    expect(progressAt(250)).toBe(0);
    expect(progressAt(500 + 750)).toBeCloseTo(0.5);
    expect(progressAt(500 + 1500 + 300)).toBe(1);
    expect(progressAt(500 + 1500 + 600 + 950)).toBeCloseTo(0.5);
    expect(progressAt(4500)).toBe(0);
  });

  it('eases in and out with cubic easing', () => {
    expect(fractionAt(500, {})).toBe(0);
    expect(fractionAt(500 + 750, {})).toBeCloseTo(0.5);
    expect(fractionAt(500 + 150, {})).toBeLessThan(0.01); // slow start
  });

  it('uses the via pose at the midpoint', () => {
    const a = { start: { thigh: 0, shin: 0, torso: 0, neck: 0, upperArm: 0, forearm: 0 }, via: { thigh: 40, shin: 0, torso: 0, neck: 0, upperArm: 0, forearm: 0 }, end: { thigh: 10, shin: 0, torso: 0, neck: 0, upperArm: 0, forearm: 0 } };
    expect(lerpAngles(a, 0.5).thigh).toBe(40);
    expect(lerpAngles(a, 0).thigh).toBe(0);
    expect(lerpAngles(a, 1).thigh).toBe(10);
  });
});
