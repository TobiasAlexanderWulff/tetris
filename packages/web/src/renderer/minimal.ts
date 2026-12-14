import { createInk, swell, type Ink } from './roof/ink';
import type { RoofLayout } from './roof/layout';
import type { Painter } from './background';
const { round } = Math;

/** A quiet ink-blue screen. A few four-point pixels pick up the colors along the bezel. */
export function spark({ r, lit }: Ink, x: number, y: number, hue: string, size: number) {
  r(x - size, y, 2 * size + 1, 1, hue);
  r(x, y - size, 1, 2 * size + 1, hue);
  r(x, y, 1, 1, '#eee4ff');
  lit(x, y, 5 + size, 5 + size, hue, 0.17);
}

/** Draw the bezel at the real viewport edges, outside all twenty rows. */
function corner({ g, r }: Ink, x: number, y: number, sx: number, sy: number, tint: string) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  r(0, 0, 23, 1, tint);
  r(0, 0, 1, 23, tint);
  r(3, 3, 7, 1, tint);
  r(3, 3, 1, 7, tint);
  r(1, 1, 2, 2, tint);
  for (let i = 0; i < 3; i++) {
    r(27 + 5 * i, 0, 2, 1, tint);
    r(0, 27 + 5 * i, 1, 2, tint);
  }
  g.restore();
}

/** Cache the still field. Only a level change or a long combo earns a single soft glint. */
export function paintMinimal(
  ctx: CanvasRenderingContext2D,
  { width, margin }: RoofLayout,
): Painter {
  const brush = createInk(ctx);
  const { plane, sky, lit, fade } = brush;
  const frame = plane(() => {
    sky(
      0,
      360,
      [
        [0, '#100d26'],
        [0.47, '#0b0a1a'],
        [1, '#100e24'],
      ],
      0,
      width,
    );
    for (const side of [0, 1] as const) {
      const { g } = brush;
      g.save();
      if (side) {
        g.translate(width, 360);
        g.scale(-1, -1);
      }
      const c = side ? '#5496b7' : '#9e67d3';
      lit(0, 0, Math.min(width * 0.55, 300), 245, c, 0.125);
      if (margin >= 7 && margin <= 42) {
        // Leave the entire top rail clear. Two quiet points fit even beside a phone board.
        fade(0.52, () => spark(brush, round(margin * 0.46), 112, c, 1));
        fade(0.36, () => spark(brush, round(margin * 0.66), 198, c, 1));
      }
      if (margin > 42) {
        corner(brush, 12, 12, 1, 1, side ? '#33486a' : '#553770');
        corner(brush, 12, 348, 1, -1, '#30254c');
        const extent = Math.max(22, Math.min(margin - 111, 132));
        for (const [x, y, a, size] of [
          [0.45, 51, 0.7, 2],
          [0.74, 84, 0.37, 1],
          [0.21, 165, 0.34, 1],
          [0.57, 244, 0.46, 1],
          [0.3, 302, 0.3, 1],
        ] as const) {
          fade(a, () => spark(brush, round(x * extent), y, c, size));
        }
      }
      g.restore();
    }
  }, width);
  /** Hide even the edge accent if compact portrait play leaves no room. */
  return function minimal(t, _row, level, _delay, _hush, sight) {
    ctx.drawImage(frame, 0, 0);
    if (margin < 7) return;
    const glow = Math.max(
      swell(level, 0, 0.53, 0.73, 1.96),
      sight ? swell(t - sight.start, 0, 0.45, 0.86, 2.1) : 0,
    );
    fade(0.8 * glow, () => {
      if (margin < 43) {
        const x = round(margin * 0.46);
        spark(brush, x, 112, '#efc1ff', 2);
        spark(brush, width - 1 - x, 247, '#93ecff', 2);
        return;
      }
      corner(brush, 12, 12, 1, 1, '#efc1ff');
      corner(brush, width - 12, 348, -1, -1, '#93ecff');
      lit(14, 14, 47, 45, '#ad69ff', 0.27);
      lit(width - 14, 346, 47, 45, '#66cfff', 0.27);
    });
  };
}
