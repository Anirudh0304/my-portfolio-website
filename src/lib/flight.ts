// Shared geometry for the flight path. Components draw with it; the flight engine flies with it.

/** Hero art (plane.jpg, 1280 x 720) and where it sits in its cover box. */
export const ART = {
  w: 1280,
  h: 720,
  posX: 0.3, // matches md:[object-position:30%_50%], shifted right of 72% so the headline clears the printed path
  posY: 0.5,
  plane: { cx: 878, cy: 403, w: 439 }, // the plane in the art, in art pixels
  tail: { x: 784, y: 430 }, // where the art's dashed path meets the plane's tail
};

/**
 * The dashed path printed in each hero image, traced in art pixels so the intro can draw it on
 * blank paper before the photograph fades in. `a` runs from the top-left over the loop into the
 * plane; `b` is the loop's lower arc, from the crossing to the plane's tail.
 */
export type ArtSpec = {
  w: number;
  h: number;
  posX: number;
  posY: number;
  plane: { cx: number; cy: number; w: number };
  a: string;
  b: string;
};
export const INTRO: { desktop: ArtSpec; mobile: ArtSpec } = {
  desktop: {
    ...ART,
    a: "M 220 38 C 330 115 430 168 505 166 C 560 122 640 100 715 104 C 800 110 850 160 852 215 C 856 290 868 350 878 403",
    b: "M 507 172 C 485 240 520 320 600 368 C 660 402 720 418 786 430",
  },
  mobile: {
    w: 720,
    h: 1280,
    posX: 0.5,
    posY: 0.74, // matches [object-position:50%_74%], centring the plane in the strip below the CTA
    plane: { cx: 501, cy: 922, w: 335 },
    a: "M 65 625 C 110 680 190 722 245 718 C 285 690 330 672 385 673 C 450 676 495 718 500 765 C 505 820 505 880 501 922",
    b: "M 245 726 C 228 785 258 852 322 890 C 360 912 392 926 430 935",
  },
};
/** The paper and ink of the hero photographs, sampled, so the blank paper matches the print. */
export const PHOTO_PAPER = "linear-gradient(180deg, #C4D7E5 0%, #BFD5E3 55%, #B8D0E1 100%)";
export const PHOTO_INK = "#46679A";

/** How I work circle, in artboard units. */
export const LOOP = { cx: 470, cy: 500, r: 260 };
/** The sticky circle's viewBox: the circle plus its labels. */
export const LOOP_VB = { x: 90, y: 160, w: 790, h: 630 };
export const stopAngle = (i: number) => -90 + i * 72; // degrees, clockwise from 12 o'clock
export const LOOP_EVENT = "loop:stop";

/** plane_cut.png points its nose down and to the right, about 45 degrees. */
export const PLANE_HEADING = 45;

/**
 * Fired by the flight engine while the desktop hero is pinned: detail is true while the receding
 * blue field still covers the header, false once it does not, and null when no pinned hero runs.
 * The same value sits on the field as data-covers, for a reader that mounts later.
 */
export const HERO_COVER_EVENT = "hero:covers";
