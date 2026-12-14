import type { Ink } from '../roof/ink';
const { sin } = Math;
const ink = '#20122e';
const fur = '#f59447';
const shade = '#bc4d38';
const apricot = '#ffca76';
const cream = '#fff0c1';
const sprite: Record<string, string> = {
  '@': ink,
  x: '#61263a',
  d: shade,
  t: fur,
  h: apricot,
  c: cream,
  p: '#f87868',
  w: '#fff9e8',
  b: '#41223c',
};
const sleeping = [
  ' @@            @@ ',
  ' @h@          @h@ ',
  ' @ht@@      @@ht@ ',
  ' @tptt@@@@@@ttpt@ ',
  ' @tpthtdttdthtpt@ ',
  '@tthhtddttddthhtt@',
  '@htttttttttttttth@',
  '@ttthhhhttthhhhtt@',
  '@dthhhtthhhtthhhd@',
  '@tttthhcccchhtttt@',
  '@tppccccbbccccppt@',
  ' @hcccxcxxcxccch@ ',
  '  @dhcccccccchd@  ',
  '   @@dhhhhchd@@   ',
  '     @@@@@@@@     ',
];

/** Stamp the hand drawn ears, mask and muzzle, with a second pose for a curious glance. */
function head(r: Ink['r'], x: number, y: number, wake: boolean) {
  sleeping.forEach((row, j) =>
    Array.from(row, (p, i) => {
      if (sprite[p]) r(x + i, y + j, 1, 1, sprite[p]!);
    }),
  );
  for (const u of [x + 4, x + 12]) {
    if (wake) {
      r(u, y + 7, 2, 3, ink);
      r(u, y + 7, 1, 1, '#fffae5');
    } else {
      r(u - 1, y + 8, 1, 1, ink);
      r(u + 2, y + 8, 1, 1, ink);
      r(u, y + 9, 2, 1, ink);
    }
  }
  for (const u of [x - 1, x + 16]) {
    r(u, y + 10, 3, 1, '#9b513e');
    r(u, y + 12, 3, 1, '#9b513e');
  }
}

/** Curl up on the blue blocks. Look up when the player moves to another option. */
export function guest({ r }: Ink, t: number, changed: number) {
  const wake = changed < 0.92;
  const breath = sin(t * 1.72) > 0.4 ? 1 : 0;
  const x = 18,
    y = 306;
  r(x - 1, y - 1, 36, 3, '#21163477');
  r(x + 1, y - 6, 23, 6, ink);
  r(x + 3, y - 9 - breath, 19, 9 + breath, ink);
  r(x + 6, y - 11 - breath, 12, 4, ink);
  r(x + 4, y - 8 - breath, 17, 6 + breath, fur);
  r(x + 2, y - 5, 16, 4, shade);
  r(x + 7, y - 10 - breath, 11, 3, apricot);
  r(x + 4, y - 5 - breath, 17, 3, fur);
  for (const n of [8, 12, 16]) {
    r(x + n, y - 10 - breath, 2, 3, shade);
    r(x + n + 1, y - 8 - breath, 1, 2, shade);
  }
  // Draw from the tip back to the shoulder so the outline forms a single ribbon.
  for (const outer of [true, false]) {
    for (let i = 14; i >= 0; i--) {
      const u = x + 6 - Math.min(i, 4) + Math.max(i - 9, 0);
      const v = y - 4 + i - Math.max(0, i - 12);
      const color = i > 10 ? cream : i % 6 < 2 ? shade : fur;
      r(
        u - (outer ? 1 : 0),
        v - (outer ? 1 : 0),
        outer ? 6 : 4,
        outer ? 5 : 3,
        outer ? ink : color,
      );
    }
  }
  head(r, x + 16, y - 14 - (wake ? 3 : 0), wake);
  for (const u of [x + 14, x + 26]) {
    r(u, y - 1, 7, 3, ink);
    r(u + 1, y - 2, 5, 5, ink);
    r(u + 1, y - 1, 5, 3, cream);
    r(u + 3, y + 1, 1, 1, '#e8945c');
  }
}
