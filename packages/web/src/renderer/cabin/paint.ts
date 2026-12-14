import { createInk, rng, swell } from '../roof/ink';
import type { RoofLayout } from '../roof/layout';
import type { Painter } from '../background';
import { interior } from './interior';
import { city } from './river';

const { round, sin } = Math;

/** Retain both windows at the edges and shade them wherever the HUD needs the space. */
export function paintCabin(ctx: CanvasRenderingContext2D, layout: RoofLayout): Painter {
  // The train crosses a 640-pixel carriage. Keep the two panes at the edges on wider screens.
  // Narrow displays crop upholstery and the outer part of each window before covering the rails.
  const { width, margin, portrait } = layout;
  const room = portrait ? margin : margin - 112;
  const crop = Math.max(0, Math.min(92, 113 - room));
  const stage = width === 640 && crop === 0 ? undefined : document.createElement('canvas');
  if (stage) {
    stage.width = 640;
    stage.height = 360;
    ctx.imageSmoothingEnabled = false;
  }
  const brush = createInk(stage?.getContext('2d', { alpha: false }) ?? ctx);
  const { g, r, fade, lit } = brush;
  const landscape = city(brush);
  const table = !portrait && room >= 32;
  const shell = interior(brush, table);
  /** Trails accelerate as moisture beads join, then replenish from the top. */
  function rain(seed: number, t: number) {
    const q = rng(seed);
    for (let i = 0; i < 110; i++) {
      const x = round(q(114)),
        length = 5 + q(61),
        v = 0.023 + q(0.085);
      const u = (q() + t * v) % 1;
      const top = i < 46 ? 56 : q(164) + 60;
      const y = top + u * u * length;
      const color = i % 4 === 0 ? '#fac8ba' : '#cdc4ff';
      const alpha = sin(Math.PI * u) ** 0.5;
      fade(0.75 * alpha, () => {
        const h = round(length * u * u);
        if (h > 1) {
          r(x, top, 1, h, color + '4b');
          r(x, y - h * 0.41, 1, h * 0.31, color + '6e');
        }
        r(x, y, 1, 2, color);
        r(x - 1, y + 1, 1, 1, '#7d71bb');
        r(x, y + 2, 1, 1, '#443071');
      });
    }
    const f = rng(seed + 922);
    for (let i = 0; i < 260; i++) {
      const a = f(),
        x = f(113),
        y = 54 + f(206);
      r(x, y, 1, 1, a > 0.86 ? '#ffffddae' : '#cec2ff52');
    }
  }

  /** Crop the native artwork symmetrically, keeping a solid centre behind the board. */
  function present(image: HTMLCanvasElement) {
    ctx.fillStyle = '#150e20';
    ctx.fillRect(0, 0, width, 360);
    const span = Math.min(320 - crop, Math.ceil(width / 2));
    ctx.drawImage(image, crop, 0, span, 360, 0, 0, span, 360);
    ctx.drawImage(image, 640 - crop - span, 0, span, 360, width - span, 0, span, 360);
    if (room < 38) {
      ctx.fillStyle = portrait ? '#09051e38' : '#09051e7a';
      ctx.fillRect(0, 0, width, 360);
    }
  }

  /** Compose both views in native coordinates so the train crosses them at a constant speed. */
  return function draw(t, rowAge, trainAge, _delay, _hush, sight) {
    const react = rowAge < 2.09 || trainAge < 6.79;
    r(0, 0, 640, 360, '#0c091b');
    landscape(t, trainAge, sight ? { ...sight, age: t - sight.start } : undefined);
    for (let j = 0; j < 2; j++) {
      g.save();
      if (j) {
        g.translate(640, 0);
        g.scale(-1, 1);
      }
      r(0, 53, 113, 209, '#1e2b7223');
      rain(345 + j * 312, t);
      lit(82, 58, 43, 22, '#ff6c30', 0.23);
      const flash = react ? swell(rowAge, 0, 0.44, 0.65, 2.09) : 0;
      for (let i = 0; i < 9; i++) {
        const x = i * 12 + 3,
          h = 4 + round(10 * (0.5 + 0.45 * sin(i * 3 + j * 3)));
        const c = ['#ffc151', '#9660ff', '#31deed', '#ec629c'][i % 4]!;
        r(x, 258 - h, 10, h, c + '45');
        lit(x + 5, 257, 13, 19, c, 0.22);
        if (flash) {
          fade(flash * 0.42, () => r(x, 258 - h - (i % 3) * 3, 10, h + (i % 3) * 3, '#ff991b'));
          lit(x, 258, 23, 21, '#ff8014', flash * 0.27);
        }
      }
      g.restore();
    }
    g.drawImage(shell, 0, 0);
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? 82 : 558;
      lit(x, 28, 48, 35, '#ffa52c', 0.14 + 0.025 * sin(t * 1.51));
      if (react)
        lit(
          x,
          264,
          75,
          25,
          '#fe8928',
          0.22 * swell(rowAge, 0, 0.48, 0.64, 1.96) +
            0.15 *
              swell(trainAge, i ? 0.14 : 3.94, i ? 1.04 : 4.54, i ? 1.84 : 5.34, i ? 2.54 : 6.64),
        );
    }
    if (table)
      for (let v = 0; v < 3; v++)
        for (let i = 0; i < 19; i++) {
          const u = (i / 57 + t * 0.23 + v / 3) % 1;
          fade(0.19 * sin(Math.PI * u), () =>
            r(520 + v * 2 + sin(7 * u + v + t * 1.7) * 3, 304 - u * 22, 2, 1, '#edc3aa'),
          );
        }

    if (stage) present(stage);
  };
}
