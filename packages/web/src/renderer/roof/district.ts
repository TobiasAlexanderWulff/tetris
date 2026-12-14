import { createMiniatures } from './little';
import type { RoofLayout } from './layout';
import { rng } from './ink';
import type { Ink } from './ink';
const { round } = Math;
/** Cache the apartment blocks and expose the four animated windows separately. */
export function createDistrict(brush: Ink) {
  const { r, lit, line, plane, sky, fade } = brush;
  const { tinyRooms } = createMiniatures(brush);

  /** Three depths of skyline with rooftop aerials, narrow service shafts and isolated rooms. */
  function blocks(width: number, seed: number, tier: number, y0: number) {
    const q = rng(seed);
    const [front, side, top] = (
      [
        ['#5b2b66', '#8f3b69', '#fc8267'],
        ['#33215c', '#492162', '#bd4a73'],
        ['#1b1342', '#2a174e', '#723265'],
        ['#100c2d', '#170f37', '#2d1b4e'],
      ] as const
    )[tier]!;
    for (let x = -15; x < width; ) {
      const y = round(y0 + q(28)),
        w = 13 + round(q(18) + tier * 6);
      r(x, y, w, 362 - y, front);
      r(x, y, round(w / 6), 362 - y, side);
      r(x, y, w, 1, top);
      if (q() > 0.32) {
        const h = 2 + round(q(7));
        r(x + 4, y - h, round(w * 0.32), h + 1, front);
        r(x + 4, y - h, round(w * 0.32), 1, top);
      }
      if (q() > 0.51) {
        const a = x + w - 6,
          b = y - 8 - round(q(13));
        r(a, b, 1, y - b, front);
        r(a - 3, b + 4, 7, 1, front);
        if (q() > 0.64) r(a, b - 1, 1, 2, '#ffbb78');
      }
      for (let a = x + 5 + tier; a < x + w - 4; a += 6 + 2 * tier) {
        for (let b = y + 6; b < 359; b += 8 + tier * 2) {
          const f = q();
          if (
            f < 0.54 + tier * 0.045 ||
            (b > 313 &&
              x < width * 0.5 &&
              a >= Math.max(0, width * 0.5 - 194) &&
              a < width * 0.5 - 82)
          )
            continue;
          const tone =
            f > 0.94 ? '#ffe096' : f > 0.83 ? '#ffa551' : f > 0.745 ? '#d86479' : '#805cb255';
          r(a, b, tier + 1, tier + 2, tone);
          if (f > 0.87) {
            r(a, b, tier + 1, 1, '#ffdf95');
            lit(a + 1, b + 1, 6, 6, '#ff751e', 0.27);
          }
        }
      }
      x += w - 1;
    }
  }

  /** Put a quiet apartment tower opposite the cat, reserving four dark windows for the T. */
  function flats() {
    r(1, 235, 52, 250, '#211440');
    r(3, 236, 4, 125, '#432058');
    r(45, 236, 8, 250, '#180f34');
    r(0, 233, 54, 4, '#291446');
    r(1, 232, 52, 1, '#ff9679');
    r(4, 238, 41, 1, '#361c4b');
    r(9, 229, 13, 4, '#201238');
    r(34, 226, 10, 8, '#261640');
    line(15, 230, 15, 212, '#1c103c');
    r(11, 216, 9, 1, '#251637');
    line(9, 230, 15, 221, '#361949');
    r(15, 211, 1, 2, '#ffd174');
    lit(15, 212, 5, 5, '#ff8864', 0.5);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 3; i++) {
        const x = 10 + 12 * i,
          y = 245 + 13 * j;
        r(x - 1, y - 1, 9, 10, '#100d2b');
        r(x, y, 7, 8, '#352052');
        r(x - 1, y + 8, 9, 1, '#532954');
        if (
          (j === 0 && i !== 1) ||
          (j === 5 && i === 2) ||
          (j === 6 && i === 1) ||
          (j === 7 && i === 0)
        ) {
          r(x, y, 7, 7, '#fb924a');
          r(x, y, 7, 3, '#ffca6c');
          r(x + 3, y, 1, 7, '#a75249');
          lit(x + 3, y + 3, 11, 11, '#ff6c17', 0.26);
        } else r(x, y, 7, 2, '#281a44');
      }
  }

  /** Match the anchored facade to the visible margin. Scale only the small house on narrow screens. */
  function tower({ width, span }: RoofLayout, draw: () => void) {
    if (span < 18) return;
    const scale = Math.min(1, (span - 2) / 54);
    const x = round(width - span * 0.51 - 27 * scale);
    brush.g.save();
    brush.g.translate(x, round(302 - 302 * scale));
    brush.g.scale(scale, scale);
    draw();
    brush.g.restore();
  }

  /** Cache the still city as a transparent plane. The four moving lights sit on top. */
  function district(layout: RoofLayout) {
    const { width } = layout;
    return plane(() => {
      blocks(width, 124, 0, 262);
      blocks(width, 708, 1, 269);
      blocks(width, 559, 2, 284);
      sky(284, 76, ['#18103b00', '#16103960', '#120d30'], 0, width);
      blocks(width, 932, 3, 324);
      tower(layout, flats);
      // Closer rooftops break up the base of the tower without covering its answering rooms.
      const corner = round(Math.min(layout.span * 0.32, 42));
      r(width - corner, 323, corner, 37, '#100c2c');
      r(width - corner + 3, 319, corner - 3, 5, '#100c2c');
      r(width - corner, 323, corner, 1, '#342050');
      if (corner > 16) {
        r(width - corner + 6, 331, 3, 4, '#ed8754');
        r(width - corner + 13, 331, 3, 4, '#ffd370');
      }
    }, width);
  }
  /** Light the occupied rooms with a small inset, a sill and reflected amber light. */
  function rooms(layout: RoofLayout, windows: number[]) {
    if (layout.span < 18) {
      tinyRooms(layout, windows);
      return;
    }
    if (!windows.some(Boolean)) return;
    tower(layout, () => {
      for (const [i, x] of [10, 22, 34, 22].entries()) {
        const y = i === 3 ? 284 : 271;
        fade(windows[i]!, () => {
          r(x, y, 7, 8, '#ffb638');
          r(x, y, 7, 2, '#ffefa9');
          r(x + 3, y, 1, 8, '#ee694b8c');
          r(x, y + 6, 7, 2, '#ff8b3a');
          lit(x + 3, y + 3, 16, 15, '#ff8b19', 0.58);
        });
      }
    });
  }

  return { district, rooms };
}
