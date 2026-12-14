import { swell, rng, type Ink } from '../roof/ink';
import type { Sight } from '../roof/Sights';
import { createBalloon } from '../roof/balloon';
import { createFireworks } from '../roof/fireworks';
const { sin, cos, round } = Math;
export type PassingSight = Sight & { age: number };
type Colours = readonly [string, string, string, string];
type Random = ReturnType<typeof rng>;
type WindowEffect = (age: number, side: number, random: Random, colours: Colours) => void;

/** Draw the same shuffled rewards as the rooftop, between the city and the rain. */
export function festival(brush: Ink) {
  const { g, r, line, lit, fade, sky } = brush;
  const flower = createFireworks(brush);
  const { lanterns, catBalloon } = createBalloon(brush);
  const gold = '#ffc15d',
    rose = '#ff69a9',
    blue = '#52e6ff',
    violet = '#ba8cff';
  const palettes: Record<Sight['kind'], Colours> = {
    fireworks: [gold, rose, blue, violet],
    stars: ['#5dffdd', '#89bfff', '#b9acff', '#ff9be4'],
    balloon: ['#ff9348', '#ffbc47', '#ff7759', '#fff1a7'],
  };

  /** Work in the 113-pixel coordinate space of each window, pointing in from the outer edge. */
  function panes(sight: PassingSight, paint: WindowEffect, intensity = 1) {
    const { age, flip, seed, kind } = sight;
    const opacity = intensity * swell(age, 0, 0.3, 3.94, 4.95);
    if (!opacity) return;
    for (let side = 0; side < 2; side++) {
      g.save();
      if (side) {
        g.translate(640, 0);
        g.scale(-1, 1);
      }
      g.beginPath();
      g.rect(0, 51, 114, 213);
      g.clip();
      const index = Number(Boolean(side) !== flip);
      fade(opacity, () => paint(age, index, rng(seed + index * 7127), palettes[kind]));
      g.restore();
    }
  }

  /** A stepped four-point glint with a pinpoint white centre. */
  function glint(x: number, y: number, size: number, c: string) {
    const d = round(size);
    r(x - d, y, d * 2 + 1, 1, c);
    r(x, y - d, 1, d * 2 + 1, c);
    if (d >= 3) r(x - 1, y - 1, 3, 3, c);
    r(x, y, 1, 1, '#fffad9');
  }

  /** Roll narrow ribbons of light over the distant sky. */
  function aurora(t: number, j: number, c: Colours) {
    fade(swell(t, 0, 0.4, 3.8, 4.72), () => {
      sky(51, 97, ['#100d49ed', '#2c175fe0', '#34278108'], 0, 114);
      for (let x = 0; x < 114; x += 2) {
        const y = 95 + 11 * sin(0.066 * x + t * 0.96 + j * 3) + 8 * sin(0.024 * x - t * 0.87);
        const h = 21 + 14 * (0.5 + 0.5 * cos(0.14 * x + t));
        const a = 0.56 + 0.24 * sin(0.18 * x - t * 1.6) + 0.13 * cos(0.6 * x + t);
        const grad = g.createLinearGradient(0, y - h, 0, y + 6);
        grad.addColorStop(0, '#8058ff00');
        grad.addColorStop(0.47, '#57dfff57');
        grad.addColorStop(0.86, '#36ffd9ed');
        grad.addColorStop(1, '#29eaff00');
        fade(a, () => r(x, y - h, 2, h + 6, grad));
        fade(a * 0.6, () => r(x, y + 3, 2, 1, c[0]));
        fade(a * 0.22, () => r(x, 106 + 12 * cos(0.053 * x - t + j), 2, 7, c[3]));
      }
    });
  }

  /** Leave coloured, tapered pixel trails behind stars crossing the two windows. */
  function meteors(t: number, side: number, q: Random, c: Colours) {
    aurora(t, side, c);
    for (let i = 0; i < 42; i++) {
      const x = q(111),
        y = 58 + q(67),
        size = 0.5 + 0.5 * sin(q(7) + t * 3);
      fade(size, () => glint(x, y, i % 7 ? 0 : 1.75, '#a5eaff'));
    }
    for (let i = 0; i < 9; i++) {
      const a = t - (i * 0.42 + side * 0.13 + q(0.11));
      const y0 = 56 + q(26),
        speed = 101 + q(76);
      if (a < 0 || a > 1.75) continue;
      const x = a * speed - 15,
        y = y0 + a * 57;
      const bright = i % 3 === 0;
      const hue = c[(i + side) % c.length]!;
      for (let k = 16; k >= 1; k--) {
        const u = x - k * 3,
          v = y - (k * 171) / speed;
        fade((1 - k / 17) ** 1.5, () =>
          line(u, v, u + 3, v + 171 / speed, k < 5 ? '#fffae5' : hue, bright ? 2 : 1),
        );
      }
      lit(x, y, bright ? 20 : 11, bright ? 14 : 7, hue, 0.7);
      glint(x, y, bright ? 4 : 2, '#caefff');
    }
  }

  /** Occlude distant lights with all three layers of moving buildings. */
  function drawSkies(sight: PassingSight) {
    panes(
      sight,
      (t, j, q, c) => {
        if (sight.kind === 'stars') return meteors(t, j, q, c);
        if (sight.kind === 'balloon') return lanterns(t, q);
        fade(0.62 * swell(t, 0, 0.4, 3.8, 4.84), () =>
          sky(52, 100, ['#150930', '#231146', '#391c5900'], 0, 114),
        );
        const starts = j ? [0.7, 1.56, 2.25, 3.21] : [0.42, 1.16, 2.09, 2.86];
        for (let i = 0; i < starts.length; i++) {
          const x = (i % 2 ? 70 : 31) + q(11) - 5,
            y = (i % 2 ? 108 : 91) + q(13) - 6;
          flower(t - starts[i]!, x, y, (i === 0 ? 32 : 21) + q(9), c[(i + j * 2) % 4]!, q(1e8));
        }
      },
      0.89,
    );
  }

  /** Catch the sky colour on the canal in broken horizontal strokes below the railway. */
  function drawReflections(sight: PassingSight) {
    panes(
      sight,
      (t, j, q, c) => {
        for (let i = 0; i < 3; i++) {
          const x = 12 + i * 37 + q(11);
          const wave = 0.61 + 0.37 * sin(t * 4.3 + i * 2.7 + j);
          const hue = c[(i + j) % c.length]!;
          lit(x, 228, 27, 42, hue, 0.38 * wave);
          for (let k = 0; k < 19; k++) {
            const width = 2 + q(8) + k * 0.22;
            const dx = sin(t * 3 + q(12)) * 5 + q(11) - 5;
            fade(wave * (0.3 + q(0.42)), () =>
              r(x + dx - width / 2, 207 + k * 2.48, width, 1, hue),
            );
          }
        }
      },
      0.82,
    );
  }

  /** The balloon sails in front of the rooftops but behind the track and raindrops. */
  function drawForeground(sight: PassingSight) {
    if (sight.kind !== 'balloon') return;
    panes(sight, (t, j) => {
      if (!j) catBalloon(t);
    });
  }
  return { drawSkies, drawForeground, drawReflections };
}
