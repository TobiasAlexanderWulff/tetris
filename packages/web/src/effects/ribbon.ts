/** The palette warms with simultaneous clears. Each level keeps a distinct length and silhouette. */
export const colors = [
  ['#4767fe', '#42e8ff', '#b3fffd'],
  ['#7644f5', '#a282ff', '#d7cdff'],
  ['#9930dd', '#ff76ca', '#ffe0f5'],
  ['#ee4575', '#ffaf4c', '#ffe296'],
] as const;
/** Compute the fronts on a five-cell half board and retire both ends together. */
export function pulse(count: number, index: number, ms: number) {
  const age = ms - 15 * index;
  const length = 255 + 25 * (count - 1);
  if (age < 0 || age >= length) return;
  const t = age / length;
  return {
    front: 5.45 * (1 - (1 - Math.min(1, t / 0.8)) ** 1.48),
    tail: (1 - t) ** 1.45,
    strength: 1 - t ** 2,
    lift: t,
  };
}
/** Draw only integer-edged pixels. Mirrored runners pass lit panes and a single star at each end. */
export function ribbon(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  cell: number,
  count: number,
  layer: number,
  { front, tail, strength, lift }: NonNullable<ReturnType<typeof pulse>>,
) {
  const [edge, light, face] = colors[count - 1]!;
  const unit = cell / 16;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, 10 * cell, cell);
  ctx.clip();
  /** Snap neighboring corners independently to keep thin glints sharp on small boards. */
  function block(x: number, y: number, w: number, h: number, color: string, alpha: number) {
    if (alpha <= 0.005) return;
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.min(1, alpha);
    const px = Math.round(x * unit),
      py = Math.round(y * unit);
    ctx.fillRect(
      left + px,
      top + py,
      Math.max(1, Math.round((x + w) * unit) - px),
      Math.max(1, Math.round((y + h) * unit) - py),
    );
  }
  const trace = front * 16;
  for (const side of [-1, 1]) {
    /** Draw a strip mirrored about the middle of the playfield. */
    const strip = (x: number, y: number, w: number, h: number, color: string, opacity: number) => {
      block(side < 0 ? 80 - x - w : 80 + x, y, w, h, color, opacity);
    };
    for (let c = 0; c < 5; c++) {
      const x = c * 16;
      const local = Math.max(0, 1 - Math.abs(front - c - 0.5) / 1.8);
      const on = local * strength;
      strip(x, 0, 16, 16, edge, 0.54 * tail + 0.36 * on);
      strip(x + 1, 1, 14, 14, light, 0.59 * tail + 0.39 * on);
      strip(x + 2, 3, 12, 10, face, 0.5 * tail + 0.52 * on);
      strip(x + 1, 1, 14, 1, '#ffffff', tail * 0.68 + on * 0.32);
      strip(x + 1, 14, 14, 1, light, tail * 0.45 + on * 0.45);
      if (c % 2 === layer % 2) {
        const offset = layer % 2 ? 1 : -1;
        strip(x + 4, 7 + offset * lift * 9, 2, 2, face, on * 0.9);
        strip(x + 10, 7 - offset * lift * 10, 1, 1, '#fff', on);
      }
    }
    strip(0, 6, 80, 4, light, tail * 0.62);
    strip(0, 7, 80, 2, '#fffbea', 0.95 * tail);
    const tip = Math.min(77, trace);
    strip(Math.max(0, tip - 20), 5, Math.min(20, tip), 6, light, 0.6 * strength);
    strip(Math.max(0, tip - 22), 7, Math.min(22, tip), 2, face, 0.98 * strength);
    strip(Math.max(0, tip - 10), 7, Math.min(10, tip) + 3, 2, '#ffffff', strength);
    const radius = 3 + (count > 1 ? 1 : 0) + (count === 4 ? 1 : 0);
    strip(tip - 2, 6, 5, 4, face, 0.92 * strength);
    strip(tip - 1, 8 - radius, 3, radius * 2, '#fffde8', strength);
    strip(tip, 6 - radius, 1, 2 * radius + 4, '#ffffff', strength);
    strip(78, 2, 2, 12, face, (1 - Math.abs(lift - 0.64) / 0.36) * 0.95);
  }
  ctx.restore();
}
