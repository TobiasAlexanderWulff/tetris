import { rng, type Ink } from '../roof/ink';
const { round } = Math;

/** Build both window frames and the foreground once on a transparent plane. */
export function interior(brush: Ink, table: boolean) {
  const { r, sky, lit, oval, speckle, plane } = brush;
  /** Rounded, stepped inside corners of the window, mirrored around the aisle. */
  function panel(x: number, y: number, w: number, h: number, curve: number, c: string) {
    r(x, y + curve, w, h - curve * 2, c);
    for (let i = 0; i < curve; i++) {
      const cut = curve - round(Math.sqrt(curve * curve - (curve - i - 0.25) ** 2));
      r(x, y + i, w - cut, 1, c);
      r(x, y + h - 1 - i, w - cut, 1, c);
    }
  }
  /** Draw cabin metalwork and the lamp, leaving a transparent opening. */
  function trim() {
    const { g } = brush;
    sky(0, 360, ['#201425', '#130e23', '#190e19', '#150f22', '#100c1e'], 0, 231);
    for (const y of [0, 15, 28, 282, 296] as const) {
      r(0, y, 229, 1, '#080616');
      r(0, y + 1, 229, 1, '#63304088');
      r(0, y + 2, 229, 1, '#281928');
    }
    for (const x of [22, 56, 108, 136, 208] as const) {
      r(x, 0, 1, 16, '#0c0918');
      r(x + 1, 1, 1, 13, '#392432');
      oval(x + 6, 10, 2, 2, '#0d0913');
      r(x + 5, 9, 2, 1, '#863e36');
    }
    for (const [d, c] of [
      [11, '#18101e'],
      [10, '#4e2830'],
      [9, '#99503b'],
      [8, '#492638'],
      [6, '#281522'],
      [5, '#0f0b1c'],
      [2, '#341d31'],
      [1, '#a4543d'],
    ] as const) {
      panel(-26, 54 - d, 138 + d, 206 + 2 * d, 18 + d, c);
    }
    for (const [x, y, a, b] of [
      [75, 43, 69, 18],
      [79, 270, 77, 12],
      [114, 240, 10, 49],
      [117, 89, 13, 39],
      [35, 275, 60, 8],
      [100, 285, 32, 31],
    ] as const) {
      lit(x, y, a, b, '#ff630d', 0.54);
    }
    r(46, 45, 43, 1, '#fb924c');
    r(55, 269, 34, 1, '#ffb74e');
    r(76, 272, 18, 1, '#f87827');
    speckle(211, 12000, 0, 2, 224, 350);
    // Lamp housing and a pool of warm light.
    lit(80, 30, 82, 39, '#ff6616', 0.4);
    r(55, 0, 55, 18, '#100913');
    r(56, 0, 52, 16, '#3b1b20');
    sky(2, 14, ['#271522', '#5c2c26'], 57, 51);
    r(58, 15, 49, 5, '#ab4321');
    r(60, 16, 45, 8, '#782519');
    r(62, 17, 41, 7, '#ff971a');
    r(64, 18, 37, 5, '#ffe574');
    r(66, 19, 33, 3, '#fffada');
    r(60, 5, 2, 2, '#210f17');
    r(61, 5, 1, 1, '#99513a');
    r(102, 5, 2, 2, '#210f17');
    lit(82, 25, 45, 14, '#ff7621', 0.84);
    lit(82, 38, 34, 10, '#ff8715', 0.84);
    r(65, 35, 34, 1, '#ffb936');
    r(74, 38, 18, 1, '#ffe19f');
    const wall = g.createLinearGradient(115, 0, 231, 0);
    for (const [u, c] of [
      [0, '#150f2000'],
      [0.16, '#150e20b8'],
      [0.66, '#150e20db'],
      [1, '#150e20'],
    ] as const)
      wall.addColorStop(u, c);
    r(115, 0, 116, 360, wall);
    g.save();
    g.globalCompositeOperation = 'destination-out';
    panel(-26, 54, 138, 206, 18, '#000');
    g.restore();
  }
  /** Foreground upholstery with piping, nap and a woven golden fleck. */
  function seat() {
    const q = rng(1101);
    for (let y = 0; y < 91; y++) {
      const b = round(57 + 23 * Math.sqrt(y / 90) - 0.0018 * (y - 62) ** 2);
      const x0 = round(Math.max(0, 61 - y * 8));
      r(x0, 280 + y, b - x0, 1, y < 2 ? '#54808c' : y < 5 ? '#2a5363' : '#0a1a2e');
      for (let i = x0; i < b - 1; i++) {
        const depth = y + (b - i) * 0.45;
        if ((i + round(y * 0.19)) % 7 === 1) r(i, 280 + y, 1, 1, '#0c0d23');
        if (q() < 0.14) r(i, 280 + y, 1, 1, '#2c607341');
        if ((i - round(y * 0.22)) % 9 <= 1 && (y + Math.floor(i / 9) * 3) % 9 < 2)
          r(i, 280 + y, 1, 1, depth < 27 ? '#ad7045' : '#674332');
      }
      r(b, 280 + y, 1, 1, y < 30 ? '#356472' : '#17314a');
    }
    lit(51, 280, 46, 16, '#fc942c', 0.19);
  }
  /** A cup at the lit edge of the little folding table. */
  function coffee() {
    for (let i = 0; i < 14; i++) {
      const w = 125 - i * 1.6;
      r(456 + i * 1.6, 331 + i, w, 1, i < 11 ? '#44212c' : '#210f1f');
    }
    r(476, 342, 83, 1, '#d26034');
    r(492, 342, 42, 1, '#ffa137');
    lit(511, 338, 42, 7, '#f56722', 0.52);
    oval(524, 337, 19, 2, '#160d20');
    for (let i = 0; i < 29; i++) {
      const w = 11 - Math.floor(i / 9);
      r(522 - w, 308 + i, 2 * w, 1, '#1c1120');
      r(522 - w + 1, 308 + i, w + 2, 1, '#9b4122');
      r(522 - w + 1, 308 + i, 3, 1, '#d06129');
      if (i > 7 && i < 24)
        for (let k = 0; k < 8; k++)
          r(523 - w + 2 * k, 308 + i, 1, 1, k < 4 ? '#6d271e' : '#341623');
    }
    for (const [y, w, c] of [
      [313, 14, '#1a0e20'],
      [312, 14, '#ffbe5a'],
      [310, 13, '#9b452e'],
      [308, 12, '#ffc862'],
      [307, 11, '#ffe2a2'],
      [306, 9, '#88442b'],
    ] as const)
      oval(522, y, w, 2, c);
    r(514, 306, 9, 1, '#ffc875');
    r(515, 336, 15, 1, '#823827');
    r(515, 336, 8, 1, '#ffa545');
  }
  return plane(() => {
    const { g } = brush;
    trim();
    g.save();
    g.translate(640, 0);
    g.scale(-1, 1);
    trim();
    g.restore();
    r(224, 0, 192, 360, '#150e20');
    if (table) coffee();
    seat();
    g.save();
    g.translate(640, 0);
    g.scale(-1, 1);
    seat();
    g.restore();
  }, 640);
}
