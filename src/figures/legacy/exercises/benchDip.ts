import type { ExerciseAnimation } from '../types';

export const benchDip: ExerciseAnimation = {
  id: 'bench-dip',
  pin: { joint: 'hand', at: [190, 195] },
  start: { thigh: 17.2, shin: 17.2, torso: -92, neck: -88, upperArm: 100, forearm: 100, foot: -35 },
  via: [
    { thigh: 16.6, shin: 16.6, torso: -91.8, neck: -88, upperArm: 108.5, forearm: 98.8, foot: -35 },
    { thigh: 15.7, shin: 15.7, torso: -91.5, neck: -88, upperArm: 117, forearm: 97.5, foot: -35 },
    { thigh: 14.4, shin: 14.4, torso: -91.3, neck: -88, upperArm: 125.5, forearm: 96.3, foot: -35 },
    { thigh: 12.7, shin: 12.7, torso: -91, neck: -88, upperArm: 134, forearm: 95, foot: -35 },
    { thigh: 10.8, shin: 10.8, torso: -90.8, neck: -88, upperArm: 142.5, forearm: 93.8, foot: -35 },
    { thigh: 8.7, shin: 8.7, torso: -90.5, neck: -88, upperArm: 151, forearm: 92.5, foot: -35 },
    { thigh: 6.4, shin: 6.4, torso: -90.3, neck: -88, upperArm: 159.5, forearm: 91.3, foot: -35 },
  ],
  end: { thigh: 4, shin: 4, torso: -90, neck: -88, upperArm: 168, forearm: 90, foot: -35 },
  props: [{ kind: 'bench', at: [130, 206] }],
  primary: ['triceps'],
  secondary: ['chest', 'frontDelts'],
  alt: 'Bench dip: hands on the bench behind you and legs out in front, lower until your elbows reach 90°, then press back up.',
};
