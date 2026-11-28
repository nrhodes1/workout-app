import { describe, expect, it } from 'vitest';
import v2 from '../../figures-v2.md?raw';
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { bodyMap } from './bodyMap';
import { lerpPose } from './frontScene';
import { checkAnimation, checkGolden } from './check';
import { ANIMATIONS, getAnimation } from './exercises';
import { PLANNER_MUSCLES, dayMuscles, exerciseMuscles } from './muscles';
import { flatten } from './nodes';
import { MAP_BACK, MAP_FRONT } from './regions';
import { sideFrame } from './sideScene';
import { solve } from './skeleton';
import { fractionAt, loopLength, progressAt } from './timeline';

// Run with: npm run check:figures
describe('illustrated figure checks', () => {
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

describe('side-view equipment and far limbs', () => {
  const base = getAnimation('db-curl');
  if (!base || base.front) throw new Error('db-curl should be a side-view figure');
  const anim = {
    ...base,
    bench: { x0: 20, x1: 120, top: 190 },
    farArm: { start: { upperArm: 90, forearm: 90 }, end: { upperArm: 0, forearm: -90 } },
  };

  it('draws the bench behind the far limbs and the body', () => {
    const parts = flatten(sideFrame(anim, 0, 't')).map((n) => n.part);
    expect(parts.indexOf('bench')).toBeGreaterThan(-1);
    expect(parts.indexOf('bench')).toBeLessThan(parts.indexOf('far-limbs'));
    expect(parts.indexOf('far-limbs')).toBeLessThan(parts.indexOf('body'));
  });

  it('poses the far arm on its own, at fixed lengths', () => {
    const top = solve(anim, 1);
    expect(top.farArm).not.toBeNull();
    expect(top.farArm!.hand).not.toEqual(top.joints.hand);
    expect(top.farArm!.elbow[0] - top.joints.shoulder[0]).toBeCloseTo(38);
  });
});

describe('coverage', () => {
  /** Exercise ids in the table rows of figures-v2.md. */
  const listed = [...v2.matchAll(/^\| [^|]*\| `([a-z0-9-]+)` \|/gm)].map((m) => m[1]);

  it('figures-v2.md lists exactly the exercises without an illustrated figure', () => {
    const missing = EXERCISES.map((e) => e.id).filter((id) => !getAnimation(id));
    expect([...listed].sort()).toEqual(missing.sort());
  });
});

describe('timeline', () => {
  it('holds at start, moves to end, holds, moves back (4.5 s loop)', () => {
    expect(loopLength([500, 1500, 600, 1900])).toBe(4500);
    expect(progressAt(250)).toBe(0);
    expect(progressAt(500 + 750)).toBeCloseTo(0.5);
    expect(progressAt(500 + 1500 + 300)).toBe(1);
    expect(progressAt(500 + 1500 + 600 + 950)).toBeCloseTo(0.5);
    expect(progressAt(4500)).toBe(0);
  });

  it('passes front-view poses through the via pose at the midpoint', () => {
    const pose = (upper: number) => ({ lean: 0, scale: 1, shrug: 0, pelvis: [0, 0] as [number, number], feet: [-14, 14] as [number, number], arm: [upper, 0] as [number, number] });
    const a = { start: pose(0), via: pose(40), end: pose(10) };
    expect(lerpPose(a, 0.5).arm[0]).toBe(40);
    expect(lerpPose(a, 0.25).arm[0]).toBe(20);
    expect(lerpPose(a, 1).arm[0]).toBe(10);
  });

  it('eases in and out with cubic easing', () => {
    expect(fractionAt(500)).toBe(0);
    expect(fractionAt(500 + 750)).toBeCloseTo(0.5);
    expect(fractionAt(500 + 150)).toBeLessThan(0.01); // slow start
  });
});

describe('today muscle map', () => {
  it('can read every muscle word the planner uses', () => {
    const words = EXERCISES.flatMap((e) => [...e.muscles, ...e.secondary]);
    expect(words.filter((w) => !(w in PLANNER_MUSCLES))).toEqual([]);
  });

  it('gives every exercise at least one primary muscle', () => {
    expect(EXERCISES.filter((e) => exerciseMuscles(e.id).primary.length === 0).map((e) => e.id)).toEqual([]);
  });

  it('unions the day, and primary wins over secondary', () => {
    // The row's primary lats and upper back, plus the push-up's chest, which the overhead press lists as secondary.
    const day = dayMuscles(['db-bent-row', 'pushup', 'db-ohp']);
    expect(day.primary).toEqual(['lats', 'upperBack', 'chest', 'triceps', 'frontDelts']);
    expect(day.secondary).toEqual(['biceps', 'rearDelts', 'abs']);
  });

  it('tints only the muscles visible from each side', () => {
    const tints = (back: boolean, muscle: 'glutes' | 'chest') =>
      flatten(bodyMap([muscle], [], back, 't'))
        .filter((n) => n.part === 'muscles')
        .reduce((total, n) => total + (n.children?.length ?? 0), 0);
    expect(MAP_FRONT).not.toContain('glutes');
    expect(MAP_BACK).not.toContain('chest');
    expect(tints(false, 'glutes')).toBe(0);
    expect(tints(true, 'glutes')).toBeGreaterThan(0);
    expect(tints(false, 'chest')).toBeGreaterThan(0);
    expect(tints(true, 'chest')).toBe(0);
  });
});
