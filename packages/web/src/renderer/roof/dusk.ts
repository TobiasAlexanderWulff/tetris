import { rng } from './ink';
import type { Ink } from './ink';
const { round, sin } = Math;
/** A cached cloud and its drift in native pixels per second. */
interface Cloud {
  art: HTMLCanvasElement;
  x: number;
  y: number;
  speed: number;
}
/** Paint the evening light and slow drift independently of the piece sequence. */
export function createDusk(brush: Ink, width: number) {
  const { r, sky, fade, lit, plane, speckle } = brush;

  /** Paint a broken silhouette in horizontal terraces, with light catching its lower edge. */
  function vapor(seed: number, w: number, h: number, near: boolean) {
    const random = rng(seed);
    return plane(
      () => {
        const lumps: [number, number, number][] = Array.from({ length: 11 }, (_, i) => [
          w * (0.08 + 0.084 * i),
          w * (0.06 + random(0.16)),
          (0.3 + random(0.7)) * (1 - Math.abs(5 - i) * 0.14),
        ]);
        const shade = near
          ? ['#3c1f63', '#612e7e', '#823e91', '#ac598e']
          : ['#672969', '#9b376c', '#d74e70', '#ff8a64'];
        for (let x = 0; x < w; x += 2) {
          const peak = Math.max(
            0,
            ...lumps.map(([center, span, p]) => p * (1 - ((x - center) / span) ** 2)),
          );
          const ht = round(peak * h);
          if (!ht) continue;
          r(x, h + 1 - ht, 2, ht, shade[0]!);
          r(x, h - ht, 2, Math.max(1, ht * 0.58), shade[1]!);
          r(x, h - ht, 2, Math.min(3, ht * 0.28), shade[2]!);
          if (ht > 4 && x % 4 === 0) r(x, h - round(ht * 0.42), 1, 1, shade[1]!);
          if (near && x % 4 === 2) r(x, h + 1, 1, 1, shade[0]!);
        }
        for (let j = 0; j < 12; j++) {
          const x = round(random(w * 0.8)),
            y = h + round(random(5)) - 2;
          r(
            x,
            y,
            random(0.17 * w) + 2,
            1,
            j === 0 || (!near && j % 3 === 0) ? shade[3]! : shade[j % 3]!,
          );
        }
      },
      w,
      h + 4,
    );
  }

  /** Slowly loop the same clouds across any aspect ratio, with the seam beyond the viewport. */
  function drift(width: number, t: number, clouds: Cloud[]) {
    for (const { art, x, y, speed } of clouds) {
      const period = width + art.width + 8;
      const xx = ((((x + art.width - speed * t) % period) + period) % period) - art.width;
      brush.g.drawImage(art, round(xx), y);
    }
  }

  /** Keep the middle of the sky dim, with a warm strip of sunset at the horizon. */

  const random = rng(8430);
  const air = plane(() => {
    sky(
      0,
      360,
      [
        [0, '#0e0a28'],
        [0.28, '#17103a'],
        [0.48, '#281552'],
        [0.57, '#432064'],
        [0.65, '#923271'],
        [0.725, '#fd6552'],
        [0.77, '#ffb25d'],
        [1, '#442255'],
      ],
      0,
      width,
    );
    for (const x of [width * 0.16, width * 0.84]) lit(x, 265, width * 0.36, 60, '#ff6227', 0.33);
    speckle(7, width * 6, 0, 0, width, 245);
  }, width);
  const stars: [number, number, number, boolean][] = Array.from(
    { length: round(width * 0.128) },
    () => [round(random(width)), round(8 + random(197)), random(7), random() > 0.895],
  );
  // Control the brightest pinpoints explicitly so there is space around the HUD.
  const sparks: [number, number][] = [
    [30, 22],
    [width - 52, 47],
    [79, 165],
    [width - 24, 172],
    [48, 116],
    [width - 91, 134],
  ];
  const banks: Cloud[] = (
    [
      [-27, 53, 128, 20],
      [width - 105, 85, 125, 22],
    ] as const
  ).map(([x, y, w, h], j) => ({ art: vapor(1287 + j, w, h, true), x, y, speed: 0.56 + j * 0.13 }));
  for (let i = 0; i < Math.ceil(width / 40); i++) {
    const h = 4 + round(random(10));
    banks.push({
      art: vapor(337 + i, 55 + round(random(92)), h, false),
      x: round(i * 40 - random(48)),
      y: 212 + round(random(40)),
      speed: 0.22 + random(0.32),
    });
  }
  /** Animate only starlight and the cloud strips between the two cached planes. */
  return function drawSky(t: number) {
    brush.g.drawImage(air, 0, 0);
    for (const [x, y, a, b] of stars) {
      fade((b ? 0.65 : 0.27) + 0.18 * sin(t * 1.35 + a), () => {
        r(x, y, 1, 1, '#fff9de');
        if (b) {
          r(x - 1, y, 3, 1, '#dbadff');
          r(x, y - 1, 1, 3, '#fff6dc');
        }
      });
    }
    for (const [x, y] of sparks) {
      fade(0.72 + 0.18 * sin(1.44 * t + x), () => {
        lit(x, y, 7, 7, '#e696ff', 0.37);
        r(x - 2, y, 5, 1, '#ffe9db');
        r(x, y - 2, 1, 5, '#fff8cd');
        r(x, y, 1, 1, '#fff');
      });
    }
    drift(width, t, banks);
  };
}
