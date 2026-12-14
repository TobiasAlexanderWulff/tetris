import { rng, type Ink } from '../roof/ink';
const { round } = Math;
/** Cut a crescent out of the lit disk, matching the pale yellow of the carriage lamps. */
function moon({ r, lit }: Ink, x: number, y: number, radius: number) {
  lit(x, y, 30, 30, '#f19576', 0.26);
  for (let i = -radius; i <= radius; i++) {
    for (let j = -radius; j <= radius; j++) {
      const d = i * i + j * j;
      const cut = (i - 4) ** 2 + (j + 3) ** 2;
      if (d > radius ** 2 + 0.4 * radius || cut < (radius - 0.6) ** 2) continue;
      r(x + i, y + j, 1, 1, d > (radius - 1) ** 2 ? '#ffbf90' : j > 5 ? '#ffdfaa' : '#fff5cd');
    }
  }
  lit(x - 3, y + 5, 10, 10, '#ffb05f', 0.2);
}

/** Light one of four connected stars without filling in the piece. */
function star({ r, lit, fade }: Ink, x: number, y: number, power: number, tint = '#ffe4b9') {
  lit(x, y, 5, 5, '#c895ef', 0.22 * power);
  r(x, y, 1, 1, tint);
  if (power > 0.52) {
    fade(power, () => {
      r(x - 1, y, 3, 1, tint);
      r(x, y - 1, 1, 3, tint);
      if (power > 0.8) r(x, y - 2, 1, 5, tint);
    });
  }
}

/** Sparse stars fixed to the roof of the title screen. */
export function heavens(brush: Ink) {
  const { r, sky } = brush;
  const q = rng(127);
  sky(
    0,
    89,
    [
      [0, '#100e32'],
      [0.36, '#251c53'],
      [0.6, '#312061'],
      [0.86, '#190f31'],
      [1, '#0d0a2000'],
    ],
    0,
    180,
  );
  for (let i = 0; i < 33; i++) {
    const x = round(q(180)),
      y = round(q(65));
    if ((x - 135) ** 2 + (y - 18) ** 2 < 190) continue;
    r(x, y, 1, 1, ['#8575bb', '#f6b6d2', '#8967b0', '#594788'][Math.floor(q(4))]!);
  }
  moon(brush, 135, 21, 8);
}
/** Leave the selected four-star constellation above the title. */
export function figures(brush: Ink, option: number) {
  const groups = [
    [
      [23, 18],
      [29, 18],
      [35, 18],
      [29, 24],
    ],
    [
      [68, 36],
      [74, 36],
      [80, 36],
      [80, 30],
    ],
    [
      [102, 13],
      [108, 13],
      [102, 19],
      [108, 19],
    ],
  ] as const;
  for (const [x, y] of groups[option] ?? groups[0]) star(brush, x, y, 0.7);
}
