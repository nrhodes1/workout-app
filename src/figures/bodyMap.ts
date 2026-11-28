/** The Today muscle map: a still front or back figure with the day's muscles tinted. Pure. */
import { frontFrame } from './frontScene';
import type { FigNode } from './nodes';
import { MAP_BACK, MAP_FRONT } from './regions';
import type { FrontAnimation, FrontPose, Region } from './types';

/** Crop of the 380 × 272 canvas that holds one standing figure. */
export const BODY_MAP_VIEWBOX = '122 -4 136 262';

const STANCE: FrontPose = { lean: 0, scale: 1, shrug: 0, pelvis: [0, 0], feet: [-16, 16], arm: [9, 9] };

export function bodyMap(primary: Region[], secondary: Region[], back: boolean, uid: string): FigNode[] {
  const visible = back ? MAP_BACK : MAP_FRONT;
  const figure: FrontAnimation = {
    id: 'body-map',
    front: true,
    back,
    still: true,
    sdrop: 5,
    head: [0, -18],
    detailHands: true,
    view: { s: 1, tx: 0, ty: 0, ground: false },
    start: STANCE,
    end: STANCE,
    primary: primary.filter((r) => visible.includes(r)),
    secondary: secondary.filter((r) => visible.includes(r) && !primary.includes(r)),
    alt: '',
  };
  return frontFrame(figure, 0, uid);
}
