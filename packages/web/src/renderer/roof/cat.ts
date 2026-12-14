import { swell } from './ink';
import type { Pose } from './response';
import { beat } from '../../audio/timing';
import type { Ink } from './ink';
const { round, sin, cos } = Math;
/** Build the articulated foreground sprites on one set of brushes. */
export function createMusicians(brush: Ink) {
  const { r, line, oval, fade, lit } = brush;
  /** Draw one anchored pixel cat with an articulated tail, ears, eyelids and breathing chest. */
  const ink = '#160f2c',
    shade = '#c68cac',
    fur = '#ffe5bc',
    light = '#fff9d8',
    patch = '#ed9660';

  /** The tail drapes over the ledge. Its free end lags the base of the swing. */
  function tail(t: number, lift: number) {
    const knots: [number, number, number][] = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 23,
        phase = t * 1.78 - a * 1.55;
      const x = -7 - 6 * sin(a * 3.1) + a * a * (7 + 7 * sin(phase) + 5 * lift);
      const y = -4 + 20 * a - 5 * a * a * a * (0.75 + 0.48 * sin(phase) + lift * 0.5);
      knots.push([round(x), round(y), i]);
    }
    for (const [w, color] of [
      [4, ink],
      [3, shade],
      [2, fur],
    ] as const)
      for (const [x, y, i] of knots) {
        const d = i > 21 ? 1 : 0;
        oval(x, y - (color === fur ? 1 : 0), w - d, w - d, w < 4 && i > 17 ? patch : color);
      }
    const [xx, yy] = knots[knots.length - 2]!;
    r(xx - 1, yy - 3, 3, 1, '#ffca79');
  }
  /** Build a single upper-ear triangle at the same skull joint in every pose. */
  function ear(x: number, y: number, dir: number, alert: number) {
    const height = 7 + round(alert * 3);
    for (let i = 0; i < height; i++) {
      const w = 2 + round(i * (8 / height)),
        xx = x + round((height - i) * dir * 0.33);
      r(xx - Math.floor(w / 2), y + i - height, w, 1, ink);
      if (i > 1)
        r(xx - Math.floor(w / 2) + 1, y + i - height, w - 2, 1, dir === -1 ? patch : light);
      if (i > 3) r(xx - Math.floor(w / 2) + 2, y + i - height, w - 4, 1, '#f48982');
    }
  }
  /** Sit in profile and turn a few pixels towards the light at the level change. */
  function cat(t: number, listen: number) {
    const flick = swell(t % 7.5, 4.1, 4.23, 4.31, 4.5);
    const breathe = round(sin(t * 2.35) * 0.59);
    brush.g.save();
    brush.g.translate(65, 326);
    tail(t, listen);
    // Outer contour, haunches, paws and bib.
    oval(-2, -11, 11, 12, ink);
    oval(2, -17, 9, 10, ink);
    r(1, -17, 11, 17, ink);
    oval(8, -2, 6, 3, ink);
    oval(-2, -11, 10, 11, shade);
    oval(1, -15, 9, 10, fur);
    oval(-2, -10, 9, 9, fur);
    oval(-6, -9, 5, 6, shade);
    oval(-5, -10, 5, 5, fur);
    r(4, -17, 7, 15, light);
    r(0, -5, 2, 4, shade);
    r(-4, -2, 6, 2, fur);
    r(6, -3, 7, 3, fur);
    r(8, -3, 5, 2, light);
    r(9, -1, 1, 1, shade);
    oval(6, -15, 5, 6, light);
    r(9, -13, 4, 1, light);
    r(-6, -21, 16, 3, '#b5354d');
    r(-4, -21, 14, 1, '#ff7041');
    r(7, -19, 3, 3, '#c86425');
    r(7, -19, 2, 2, '#ffec68');
    brush.g.translate(round(listen * 1.5), breathe - round(listen * 3));
    oval(2, -29, 12, 10, ink);
    oval(8, -26, 7, 6, ink);
    ear(-6, -33, -1, Math.max(flick, listen));
    ear(10, -34, 1, listen);
    oval(2, -29, 11, 9, fur);
    oval(8, -26, 6, 5, light);
    oval(-5, -31, 4, 5, patch);
    r(-7, -36, 3, 2, patch);
    r(-5, -28, 3, 2, patch);
    r(-9, -27, 3, 2, shade);
    r(-8, -25, 3, 2, shade);
    r(-6, -23, 3, 1, shade);
    r(0, -38, 6, 1, light);
    r(2, -37, 6, 1, light);
    r(6, -35, 2, 1, light);
    const blink = t % 5.625 > 3.32 && t % 5.625 < 3.51;
    if (blink) r(7, -28, 4, 1, ink);
    else {
      r(8, -31, 3, 5, ink);
      r(8, -31, 1, 2, '#fff');
      r(9, -27, 1, 1, '#a9623b');
    }
    r(13, -27, 3, 2, '#5e2642');
    r(14, -27, 2, 1, '#f4866c');
    r(5, -26, 3, 1, '#ffba94');
    r(12, -24, 5, 1, '#fbdfbf');
    r(11, -22, 4, 1, '#cf95a1');
    brush.g.restore();
  }
  /** Radio dial and a restrained rising pair of semiquavers, synchronised to B. */
  function radio(t: number, { flash, onset, calm }: Pose) {
    const v = (0.5 + 0.5 * cos((t * 2 * Math.PI) / beat)) * (1 - calm);
    brush.g.save();
    brush.g.translate(91, 310);
    line(17, 0, 27, -16, ink, 2);
    line(18, 0, 28, -15, '#ffb867');
    r(27, -16, 3, 2, '#ffe68f');
    r(3, -4, 18, 4, ink);
    r(5, -3, 14, 4, '#b34c43');
    r(3, -5, 18, 1, '#ffcf6a');
    r(-1, 0, 25, 17, ink);
    r(1, -1, 21, 19, ink);
    r(0, 0, 23, 15, '#d65536');
    r(1, 0, 21, 13, '#ff9334');
    r(1, 0, 21, 1, '#ffe684');
    r(1, 1, 1, 13, '#ffd961');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) r(3 + 3 * i, 4 + j * 3, 2, 2, ink);
    oval(17, 9, 3, 3, ink);
    oval(17, 9, 2, 2, '#d49c9e');
    r(16, 7, 2, 2, light);
    r(14, 3, 7, 2, '#4f2149');
    r(15, 3, 2 + round(v * 3), 1, flash > 0.18 ? '#68ffff' : '#ffeba0');
    lit(
      17,
      3,
      9 + 12 * flash,
      6 + 9 * flash,
      flash > 0.18 ? '#32ffd7' : '#ffc841',
      0.35 + 0.19 * v + 0.4 * flash,
    );
    if (onset > 0) {
      for (let j = 0; j < 2; j++) {
        const u = (t / (4 * beat) + j * 0.5) % 1;
        fade(sin(Math.PI * u) * onset, () => {
          const x = 5 + round(5 * sin(6 * u)),
            y = -7 - round(20 * u);
          r(x, y - 5, 1, 6, light);
          r(x, y - 6, 4, 2, light);
          r(x - 2, y, 3, 2, light);
          r(x - 3, y + 1, 2, 1, light);
        });
      }
    }
    brush.g.restore();
  }

  return { cat, radio };
}
