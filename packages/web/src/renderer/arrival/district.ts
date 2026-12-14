import { rng, type Ink } from '../roof/ink';
const { round } = Math;
/** One skyline beyond the blocks, with a clear strip of night sky above the viaduct. */
export function district({ r, sky }: Ink) {
  const q = rng(521);
  sky(
    225,
    135,
    [
      [0, '#1c103c00'],
      [0.32, '#352057e3'],
      [0.52, '#965181'],
      [0.67, '#d77680'],
      [1, '#291942'],
    ],
    0,
    180,
  );
  for (let layer = 0; layer < 2; layer++) {
    const ink = layer ? '#291d48' : '#52326a';
    for (let x = -3; x < 180; ) {
      const w = round(6 + q(9)),
        y = round(268 + layer * 16 + q(20) + Math.sin((Math.PI * x) / 180) * 11);
      r(x, y, w, 360 - y, ink);
      r(x, y, w, 1, layer ? '#70416a' : '#905075');
      if (q() > 0.45) r(x + 1, y - 3, w - 4, 3, ink);
      if (q() > 0.74) {
        r(x + 3, y - 9, 1, 9, ink);
        r(x + 3, y - 9, 1, 1, '#ffb485');
      }
      for (let a = x + 2; a < x + w - 1; a += 3)
        for (let b = y + 3; b < 345; b += 4) {
          const room = q();
          if (room > 0.65)
            r(a, b, 1, 2, room > 0.952 ? '#fdaa76' : room > 0.875 ? '#b06988' : '#68508e');
        }
      x += w + round(q(2));
    }
  }
  r(0, 296, 180, 3, '#201535');
  r(0, 296, 180, 1, '#8e566d');
  for (let x = 14; x < 180; x += 31) {
    r(x, 298, 3, 60, '#231636');
    for (let j = 0; j < 4; j++) r(x - 4 + j, 299 + j, 11 - 2 * j, 1, '#201635');
  }
  sky(300, 60, ['#180e2600', '#1b1330ce'], 0, 180);
}

/** Let two small amber carriages pass through the gap between the rooftops. */
export function passing({ r, fade, lit }: Ink, t: number) {
  if (t < 4.2) return;
  const x = round(((t - 4.2) % 24) * 35) - 51;
  if (x > 180) return;
  fade(0.87, () => {
    for (const a of [x, x + 26]) {
      r(a, 289, 25, 7, '#291b43');
      r(a + 1, 289, 23, 1, '#bf8396');
      r(a + 3, 288, 6, 1, '#392549');
      r(a + 1, 294, 23, 1, '#c36566');
      for (let j = 0; j < 7; j++) {
        r(a + 2 + j * 3, 291, 2, 2, j === 1 || j === 5 ? '#b06a67' : '#ffb36b');
        if (j % 3 === 0) r(a + 2 + j * 3, 291, 2, 1, '#ffe099');
      }
    }
    r(x + 50, 294, 2, 1, '#ffedac');
    lit(x + 51, 294, 8, 4, '#ff9b52', 0.57);
    r(x, 293, 1, 1, '#ee7772');
  });
}
