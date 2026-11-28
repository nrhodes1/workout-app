import type { FrontAnimation } from '../types';

export const dbBenchFly: FrontAnimation = {
  id: 'db-bench-fly',
  view: 'front',
  partial: true,
  pin: { joint: 'shoulder', at: [190, 194.5] },
  props: [{ kind: 'bench', at: [190, 206] }],
  start: { torso: -90, neck: -90, neckLen: 9, armL: { upperArm: -92, forearm: -92 }, armR: { upperArm: -88, forearm: -88 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  end: { torso: -90, neck: -90, neckLen: 9, armL: { upperArm: -195, forearm: -200 }, armR: { upperArm: 15, forearm: 20 }, legL: { thigh: 90, shin: 90 }, legR: { thigh: 90, shin: 90 } },
  held: { kind: 'dumbbell' },
  primary: ['chest'],
  secondary: ['frontDelts'],
  alt: 'Dumbbell bench fly: lie on the bench with the dumbbells above your chest, open your arms in a wide arc until you feel a stretch, then hug them back up.',
};
