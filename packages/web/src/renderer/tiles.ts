/** Blend in display space so that the seven families retain their hue on the darker bevel. */
function blend(color: string, tint: number[], weight: number) {
  const values = color
    .slice(1)
    .match(/../g)!
    .map((hex, i) => Math.round(parseInt(hex, 16) * (1 - weight) + tint[i]! * weight));
  return 'rgb(' + values.join(',') + ')';
}

/** Satin facets are shared between the canvas atlas and the SVG previews. */
type Facet = readonly [fill: string, path: string];
const cache = new Map<string, readonly Facet[]>();
/** Use a 40-unit square to keep the highlights identical at different sizes. */
export function facets(c: string): readonly Facet[] {
  const prior = cache.get(c);
  if (prior) return prior;
  /** Reflect light off an upper facet. */
  const light = (w: number) => blend(c, [255, 255, 255], w);
  /** Darken an edge towards the colour of the grid. */
  const shade = (w: number) => blend(c, [14, 3, 44], w);

  const parts: Facet[] = [
    [shade(0.64), 'M1 1H39V39H1Z'],
    [c, 'M1 1H39V37H1Z'],
    [light(0.2), 'M1 1H38L33 6H6V32L1 37Z'],
    [light(0.41), 'M1 1H39L34 5H5Z'],
    [shade(0.17), 'M38 3V37L33 32V7Z'],
    [shade(0.36), 'M1 37L6 32H33L38 37Z'],
    [shade(0.5), 'M2 37H38V39H2Z'],

    [light(0.105), 'M7 6H32V7H7Z'],
    [light(0.555), 'M2 2H36V3H2Z'],
    [light(0.71), 'M4 4H12V6H9V8H7V11H4Z'],
    [light(0.36), 'M4 11H6V12H4ZM12 4H14V5H12Z'],
  ];
  cache.set(c, parts);
  return parts;
}

/** One raster per colour and role at the current backing-store scale. */
interface Sprite {
  canvas: HTMLCanvasElement;
  pad: number;
}
export type TileRole = 'ghost' | 'locked' | 'active';
/** Keep one atlas per active canvas cell size. Resizing discards the previous scale. */
export class TileAtlas {
  private size = 0;
  private sprites = new Map<string, Sprite>();

  /** Cache pixel-aligned glass, glow and landing silhouettes at the display pixel ratio. */
  get(color: string, size: number, role: TileRole) {
    if (size !== this.size) {
      this.size = size;
      this.sprites.clear();
    }
    const key = role + color;
    const prior = this.sprites.get(key);
    if (prior) return prior;
    const canvas = document.createElement('canvas');
    const pad = Math.ceil(size * 0.38);
    canvas.width = canvas.height = size + 2 * pad;
    const c = canvas.getContext('2d')!;
    c.translate(pad, pad);
    if (role === 'ghost') {
      const gap = Math.max(1, Math.round(size * 0.035)),
        rim = Math.max(1, Math.round(size * 0.063));
      c.fillStyle = color;
      c.fillRect(gap, gap, size - 2 * gap, size - 2 * gap);
      c.fillStyle = '#201d31';
      c.fillRect(gap + rim, gap + rim, size - 2 * (gap + rim), size - 2 * (gap + rim));
      c.fillStyle = '#968ba4';
      c.fillRect(gap, size - gap - 1, size - 2 * gap, 1);
    } else {
      const moving = role === 'active';
      c.shadowBlur = size * (moving ? 0.3 : 0.21);
      c.shadowColor = color + (moving ? 'a8' : '6b');
      c.fillStyle = color;
      c.fillRect(size * 0.065, size * 0.065, size * 0.87, size * 0.87);
      c.shadowBlur = 0;
      c.shadowColor = 'transparent';
      c.scale(size / 40, size / 40);
      for (const [fill, path] of facets(color)) {
        c.fillStyle = fill;
        c.fill(new Path2D(path));
      }
    }
    const sprite = { canvas, pad };
    this.sprites.set(key, sprite);
    return sprite;
  }
}
