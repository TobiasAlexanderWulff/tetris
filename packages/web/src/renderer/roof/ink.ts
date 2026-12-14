const { round } = Math;
/** Fixed seed for repeatable artwork, independent of frame time. */
export function rng(seed: number) {
  let n = seed;
  return (max = 1) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return (n * max) / 4294967296;
  };
}
/** Bound the input to a normalised interval. */
function sat(a: number) {
  return Math.max(0, Math.min(1, a));
}
/** Cubic ease between two times. */
export function ease(t: number, a: number, b: number) {
  const x = sat((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
/** Single rise, sustain and release. */
export function swell(t: number, a: number, b: number, c: number, d: number) {
  return ease(t, a, b) * (1 - ease(t, c, d));
}

/** Scope the pixel brushes and temporary planes to a single roof canvas. */
export function createInk(ctx: CanvasRenderingContext2D) {
  let g = ctx;
  /** Select the destination and preserve nearest-neighbour scaling. */
  function use(ctx: CanvasRenderingContext2D) {
    g = ctx;
    g.imageSmoothingEnabled = false;
    return ctx;
  }
  /** Cache one painted plane at its native pixel density. */
  function plane(draw: () => void, w: number, h = 360) {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    const old = g;
    use(a.getContext('2d')!);
    try {
      draw();
    } finally {
      use(old);
    }
    return a;
  }
  /** Render an integer rectangle. */
  function r(x: number, y: number, w: number, h: number, c: string | CanvasGradient) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  /** Paint a pixel-snapped line by its dominant axis. */
  function line(x: number, y: number, endX: number, endY: number, c: string, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - endX), Math.abs(y - endY))));
    for (let i = 0; i <= n; i++) r(x + ((endX - x) * i) / n, y + ((endY - y) * i) / n, w, w, c);
  }
  /** An ellipse rasterised in rows with crisp sprite edges. */
  function oval(x: number, y: number, rx: number, ry: number, c: string) {
    for (let j = -ry; j <= ry; j++) {
      const h = round(rx * Math.sqrt(1 - (j / (ry + 0.25)) ** 2));
      r(x - h, y + j, 2 * h + 1, 1, c);
    }
  }
  /** Stepped gradient control points at specified vertical offsets. */
  function sky(y: number, h: number, stops: (string | [number, string])[], x: number, w: number) {
    const gr = g.createLinearGradient(0, y, 0, y + h);
    stops.forEach((v, i) =>
      Array.isArray(v) ? gr.addColorStop(v[0], v[1]) : gr.addColorStop(i / (stops.length - 1), v),
    );
    r(x, y, w, h, gr);
  }
  /** Temporarily attenuate a group of pixels. */
  function fade(a: number, fn: () => void) {
    if (a <= 0) return;
    const old = g.globalAlpha;
    g.globalAlpha *= sat(a);
    fn();
    g.globalAlpha = old;
  }
  /** Local coloured light with a bright core and long falloff. */
  function lit(x: number, y: number, rx: number, ry: number, c: string, amount = 1) {
    if (amount <= 0.002) return;
    g.save();
    g.globalAlpha *= sat(amount);
    g.globalCompositeOperation = 'lighter';
    g.translate(x, y);
    g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [u, a] of [
      [0, 'ff'],
      [0.24, '94'],
      [0.55, '38'],
      [1, '00'],
    ] as const)
      gr.addColorStop(u, c + a);
    g.fillStyle = gr;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  /** Soft texturing for the cabin and dark portions of the sky. */
  function speckle(seed: number, count: number, x: number, y: number, w: number, h: number) {
    const rand = rng(seed);
    for (let i = 0; i < count; i++)
      r(x + rand(w), y + rand(h), rand(1.7) + 0.4, 1, rand() > 0.5 ? '#c297ec0b' : '#00021f18');
  }

  use(ctx);
  return {
    /** Return the currently selected drawing plane. */
    get g() {
      return g;
    },
    use,
    plane,
    r,
    line,
    oval,
    sky,
    fade,
    lit,
    speckle,
  };
}
/** Brushes shared by the independent layers of one scene. */
export type Ink = ReturnType<typeof createInk>;
