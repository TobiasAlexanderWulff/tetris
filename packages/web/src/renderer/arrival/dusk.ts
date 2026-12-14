/** Paint the little station above the notebook. The same palette links it to the window seat. */
export function dusk(ctx: CanvasRenderingContext2D, guide: boolean) {
  let seed = 217;
  /** A fixed seed keeps each distant light in its window. */
  const rand = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const ink = '#0b0921',
    gold = '#ffd77c',
    peach = '#ff966c',
    lilac = '#e497e9';
  /** A rectangle aligned to one artwork pixel. */
  const r = (x: number, y: number, w: number, h: number, c: string | CanvasGradient) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  /** Halo behind a light source, kept clear of the main title. */
  function glow(x: number, y: number, radius: number, c: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    r(x - radius, y - radius, radius * 2, radius * 2, g);
  }
  /** Expand a tiny sprite with per-character palette entries. */
  function sprite(x: number, y: number, rows: string[], palette: Record<string, string>) {
    rows.forEach((s, j) =>
      [...s].forEach((k, i) => {
        if (palette[k]) r(x + i, y + j, 1, 1, palette[k]!);
      }),
    );
  }
  const g = ctx.createLinearGradient(0, 0, 0, 52);
  for (const [t, col] of [
    [0, '#141033'],
    [0.32, '#33205d'],
    [0.64, '#894378'],
    [0.84, '#ee777c'],
    [1, '#ffb378'],
  ] as const)
    g.addColorStop(t, col);
  r(0, 0, 350, 56, g);
  for (let i = 0; i < 60; i++)
    r(rand(350), rand(31), 1, 1, ['#ac80b8', '#9761c5', '#f3c4d8', '#ffefc2'][rand(4)]!);
  for (let i = 0; i < 42; i++)
    r(100 + rand(250), 21 + rand(15), rand(16) + 3, 1, rand(2) ? '#ee91b242' : '#ffb77b35');
  for (const [x, y] of [
    [172, 12],
    [127, 34],
    [247, 18],
    [283, 7],
    [326, 21],
    [114, 10],
  ] as const) {
    glow(x, y, 6, '#ffa56855');
    r(x - 1, y, 3, 1, gold);
    r(x, y - 2, 1, 5, gold);
    r(x, y, 1, 1, '#ffffdd');
  }
  glow(216, 15, 20, '#ffa86077');
  sprite(
    208,
    7,
    [
      '......aaa',
      '....aaaa',
      '...aaaa',
      '..aaaa',
      '..aaaa',
      '..aaa',
      '..aaa',
      '..aaaa',
      '..aaaa......a',
      '...aaaa...aa',
      '....aaaaaaa',
      '......aaa',
    ],
    { a: '#fff3ae' },
  );
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < 350; ) {
      const w = 4 + rand(11),
        y = (layer ? 39 : 31) + rand(10) - rand(6);
      const wall = (layer ? ['#1a143c', '#20193b', '#2d1f4d'] : ['#573068', '#54275e', '#723975'])[
        rand(3)
      ]!;
      r(x, y, w, 56 - y, wall);
      if (rand(3) === 0) r(x + 1, y - 2, 3, 2, wall);
      if (rand(4) === 0) {
        r(x + 2, y - 6, 1, 6, wall);
        r(x + 2, y - 7, 1, 1, peach);
      }
      for (let xx = x + 1; xx < x + w - 1; xx += 3)
        for (let y2 = y + 2; y2 < 50; y2 += 3)
          if (rand(4) === 0) r(xx, y2, rand(2) + 1, 1, [peach, gold, lilac, '#8e72cd'][rand(4)]!);
      x += w + rand(3);
    }
  }
  // The poles divide the landscape into uneven bays, like the train windows.
  for (const x of [154, 237, 336]) {
    r(x, 18, 2, 36, ink);
    r(x - 4, 20, 10, 2, ink);
    r(x + 1, 19, 1, 22, '#56407b');
  }
  for (const [l, end] of [
    [80, 154],
    [154, 237],
    [237, 336],
    [336, 377],
  ] as const) {
    for (let i = l; i < end; i++) {
      const u = (i - l) / (end - l);
      r(i, 20 + Math.sin(Math.PI * u) * 7, 1, 1, '#251637');
      r(i, 22 + Math.sin(Math.PI * u) * 9, 1, 1, '#221535');
    }
  }
  for (let x = 0; x < 350; x += 12) r(x, 42, 1, 10, ink);
  r(0, 42, 350, 2, ink);
  r(0, 50, 350, 6, ink);
  r(0, 50, 350, 1, '#70557f');
  for (const x of [186, 319]) {
    r(x, 30, 1, 20, ink);
    r(x - 2, 27, 5, 4, ink);
    r(x - 1, 26, 3, 1, ink);
    glow(x, 29, 9, '#ff8b3388');
    r(x - 1, 28, 3, 2, gold);
    r(x, 28, 1, 2, '#fff6dc');
  }
  const palette = {
    x: ink,
    b: '#1f1633',
    h: '#4b3253',
    p: '#efa3b4',
    y: gold,
    o: peach,
    w: '#fff1d2',
    d: '#8e4978',
    a: '#9fe5fa',
    f: '#684687',
  };
  // Sleeping on a low wall with a curled tail and a rim of warm backlight.
  const cat = [
    '...pp............p...',
    '...xhpp........ppx...',
    '...xxbhppppppppbxx...',
    '...xxbbhhhhhhbbbxx...',
    '...xxbbbbbbbbbbbxx...',
    '..xxbbbbbbbbbbbbbxx..',
    '..xxbbbbbbbbbbbbbxx..',
    '..xxbbbbbbbbbbbbbxx..',
    '..xxbyyybbbbbyyybxx..',
    '...xbbbbbbpbbbbbbx...',
    '....xxbbbhhhbbbxx....',
    '.....xxbbbbbbbxx.....',
    '.....xphbbbbbbxx.....',
    '....xxbhbbbbbbbxx....',
    '....xbbbhbbbbbbbx....',
    '....xbbbhbbbbbbbxx...',
    '...xxbbbhbbbbbbbbx...',
    '...xbbbbbhbbbbbbbx...',
    '...xbbbbbbybbbbbbx...',
    '...xbbbbbbbbbbbbbx...',
    '...xxxxhxxxxxhhxxx...',
  ];
  sprite(275, 29, cat, palette);
  sprite(
    292,
    40,
    [
      '.......hhx',
      '......phxx',
      '......x...',
      '......xx..',
      '.......xx.',
      '.......xx.',
      '.....xxx..',
      '...xxxx...',
      'hhxxx.....',
      'xxxx......',
    ],
    palette,
  );
  if (!guide) {
    sprite(
      275,
      25,
      [
        '........ooooo',
        '......ooyyyyyoo',
        '.....oyyxxxxxxyy',
        '....oyxx......xyy',
        '...oyx.........xyy',
        '..oyx...........xyx',
        '..yx.............xx',
        '..yx.............xx',
        '..yx.............xx',
        '.oooo...........oooo.',
        'xyyyox.........xyyyox',
        'xyyyox.........xyyyox',
        'xyyyox.........xyyyox',
        'xoyyox.........xoyyox',
        '.xxxx...........xxxx.',
      ],
      palette,
    );
    sprite(
      305,
      16,
      [
        '....yyyyyy',
        '....y...yy',
        '....y...yy',
        '....y...yy',
        '....y...yy',
        '....y.yyyy',
        '..yyy.yyyy',
        '.yyyy..yy.',
        '.yyy.',
      ],
      palette,
    );
    r(249, 37, 22, 13, ink);
    r(250, 38, 20, 11, '#aa678e');
    r(251, 39, 18, 9, '#3b214c');
    r(252, 40, 9, 7, '#100d26');
    for (let i = 1; i < 7; i += 2) r(253, 40 + i, 7, 1, '#60517b');
    r(263, 40, 5, 3, gold);
    r(266, 40, 1, 3, '#e26f57');
    r(263, 45, 2, 2, peach);
    r(266, 45, 2, 2, lilac);
    for (let i = 0; i < 10; i++) r(251 + i, 36 - i, 1, 1, '#f1aac4');
  } else {
    sprite(
      280,
      16,
      ['.yyyy.', 'yy..yy', '....yy', '...yy.', '..yy..', '..yy..', '......', '..ww..', '..ww..'],
      palette,
    );
    for (let x = 0; x < 25; x++) {
      const d = Math.floor(Math.abs(12 - x) / 4);
      r(273 + x, 44 - d, 1, 6, '#854b99');
      r(273 + x, 43 - d, 1, 5, x < 12 ? '#ffcfa1' : '#fffad3');
      if (x > 1 && x < 23 && x % 6 > 0) r(273 + x, 45 - d, 1, 1, '#e78a72');
    }
  }
  const shade = ctx.createLinearGradient(0, 0, 200, 0);
  shade.addColorStop(0, '#171132');
  shade.addColorStop(0.36, '#191231eb');
  shade.addColorStop(1, '#17113200');
  r(0, 0, 200, 56, shade);
}
