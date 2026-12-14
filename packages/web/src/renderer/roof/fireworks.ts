import { swell, ease, rng, type Ink } from './ink';
const { round, PI, cos, sin } = Math;

/** Animate successive rings of sparks without drawing on the playfield. */
export function createFireworks({ r, lit, fade }: Ink) {
  /** A stepped four-point glint with a pinpoint white centre. */
  function glint(x: number, y: number, size: number, c: string) {
    const d = round(size);
    r(x - d, y, d * 2 + 1, 1, c);
    r(x, y - d, 1, d * 2 + 1, c);
    if (d >= 3) r(x - 1, y - 1, 3, 3, c);
    r(x, y, 1, 1, '#fffad9');
  }

  /** A gold ascent followed by two expanding rings of coloured, falling sparks. */
  function flower(age: number, x: number, y: number, radius: number, color: string, seed: number) {
    if (age < -0.42 || age > 1.61) return;
    const q = rng(seed);
    if (age < 0) {
      const h = y + 87 * (age / 0.42) ** 2;
      const u = x + 2 * sin(8 * age);
      for (let j = 0; j < 15; j++)
        fade(1 - j / 15, () => r(u + q(3) - 1, h + 1.4 * j, 1, 2, '#ffc15d'));
      lit(u, h, 13, 16, '#ffc15d', 0.52);
      glint(u, h, 2, '#fff5b4');
      return;
    }
    const open = 1 - Math.exp(-age * 3.1);
    lit(x, y, 42, 38, color, 0.42 * swell(age, 0, 0.09, 0.16, 0.75));
    lit(x, y, 14, 12, '#ffe8b1', 0.62 * (1 - ease(age, 0.04, 0.32)));
    for (let j = 0; j < 46; j++) {
      const theta = (2 * PI * j) / 29 + q(0.055);
      const a = radius * (j < 29 ? 0.88 + q(0.2) : 0.38 + q(0.32));
      const hue = j >= 29 ? '#ffde82' : color;
      const brightness = 1 - ease(age, 0.57 + q(0.31), 1.08 + q(0.52));
      if (!brightness) continue;
      const u = x + a * open * cos(theta) - age * 3;
      const v = y + a * open * sin(theta) + age * age * 10;
      fade(brightness, () => {
        for (let k = 1; k <= 5; k++) {
          const prev = Math.max(0, age - k * 0.029);
          const dist = a * (1 - Math.exp(-prev * 3.1));
          fade((6 - k) / 7, () =>
            r(
              x + dist * cos(theta) - prev * 3,
              y + dist * sin(theta) + prev * prev * 10,
              1,
              1,
              hue,
            ),
          );
        }
        if (j % 3 === 0) lit(u, v, 5, 5, hue, 0.23);
        if (j % 6 === 0 && age < 0.92) glint(u, v, 1.3, hue);
        else
          r(u, v, 1 + Number(j % 3 === 0), 1 + Number(j % 4 === 0), j % 3 === 0 ? '#fffbd7' : hue);
      });
    }
  }

  return flower;
}
