import { swell, rng, type Ink } from './ink';
import type { Sight } from './Sights';
import type { RoofLayout } from './layout';
import { createBalloon } from './balloon';
import { createFireworks } from './fireworks';

/** Bind the three sky performances to one set of brushes. */
export function createEncore(brush: Ink) {
  const { g, r, line, lit, fade } = brush;
  const { round } = Math;
  const { catBalloon, lanterns } = createBalloon(brush);
  const flower = createFireworks(brush);
  /** A short meteor shower with tapered, fading tails above the open rooftops. */
  function stars(t: number, random: ReturnType<typeof rng>, side: number) {
    const hues = ['#97f6ff', '#b394ff', '#ffbf91', '#ffe7fc'];
    for (let i = 0; i < 6; i++) {
      const age = t - 0.56 * i - side * 0.24,
        origin = random(53) - 44,
        altitude = random(80) + 16;
      if (age <= 0 || age >= 1.55) continue;
      const x = origin + age * 114,
        y = altitude + age * 70;
      const hue = hues[(side + i) % 4]!;
      fade(swell(age, 0, 0.22, 0.85, 1.55), () => {
        for (let j = 12; j > 0; j--) {
          const u = x - 3 * j,
            v = y - j * 1.84;
          fade((1 - j / 13) ** 2, () => line(u, v, u + 3, v + 2, hue));
        }
        lit(x, y, 11, 11, hue, 0.7);
        r(x - 2, y, 5, 1, hue);
        r(x, y - 2, 1, 5, hue);
        r(x, y, 1, 1, '#ffffff');
      });
    }
  }

  /** Reuse the game's shuffled rewards in open sky, with no rectangular train-window mask. */
  return function encore({ width, margin, portrait }: RoofLayout, sight: Sight, age: number) {
    if (margin < 4) return;
    const { flip, seed, kind } = sight;
    const span = Math.max(24, Math.min(margin - 78, Math.max(136, width * 0.21)));
    const scale = portrait ? Math.min(1, margin / 100) : Math.min(1.35, Math.max(0.24, span / 138));
    for (let edge = 0; edge < 2; edge++) {
      const side = Number(Boolean(edge) !== flip),
        random = rng(seed + side * 7817);
      g.save();
      if (edge) {
        g.translate(width, 0);
        g.scale(-1, 1);
      }
      g.beginPath();
      g.rect(0, 0, margin, 360);
      g.clip();
      g.translate(0, round((portrait ? 162 : 116) * (1 - scale)));
      g.scale(scale, scale);
      fade(0.8 * swell(age, 0, 0.32, 3.8, 4.92), () => {
        if (kind === 'stars') stars(age, random, side);
        else if (kind === 'fireworks') {
          const colors = ['#ffc670', '#f989b7', '#86dcff', '#b89aff'];
          for (let i = 0; i < 3; i++) {
            const when = 0.48 + i * 1.1 + side * 0.36;
            flower(
              age - when,
              35 + (i % 2) * 41 + random(12),
              72 + random(62),
              22 + random(12),
              colors[(side * 2 + i) % 4]!,
              random(1e8),
            );
          }
        } else {
          g.translate(0, 35);
          lanterns(age, random);
          if (!side) catBalloon(age);
        }
      });
      g.restore();
    }
  };
}
