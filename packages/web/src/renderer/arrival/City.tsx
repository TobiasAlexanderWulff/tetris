import { useEffect, useRef } from 'react';
import { createInk, rng, type Ink } from '../roof/ink';
const { round } = Math;

/** Soft dusk behind the ten pieces of the final skyline. */
function twilight({ sky, lit, r }: Ink) {
  sky(
    0,
    120,
    [
      [0, '#1b103200'],
      [0.25, '#39225caa'],
      [0.51, '#8e417e'],
      [0.78, '#ee777d'],
      [1, '#37193e'],
    ],
    0,
    180,
  );
  lit(92, 88, 84, 38, '#ff9944', 0.4);
  const q = rng(613);
  for (let i = 0; i < 42; i++) r(q(180), 15 + q(70), 1, 1, i % 3 ? '#ac719d' : '#ffd699');
  for (let x = 0; x < 180; ) {
    const y = round(69 + q(31)),
      width = round(3 + q(9));
    r(x, y, width, 120 - y, '#482352');
    r(x, y, width, 1, '#9b4e76');
    if (q() > 0.45) r(x + 1, y - 4, 2, 4, '#592650');
    for (let n = y + 2; n < 118; n += 4) if (q() > 0.43) r(x + 1, n, 1, 1, '#f99e79');
    x += width + 1;
  }
}

/** Muted stone faces, with a bright parapet only on the highest block in a column. */
function tower({ lit, r }: Ink, x: number, y: number, roof: boolean, n: number) {
  const tone = ['#2d2857', '#322550', '#38285f', '#222350', '#2d295e'][n % 5]!;
  r(x, y, 18, 18, '#130e2f');
  r(x + 1, y + 1, 16, 15, tone);
  r(x + 1, y + 1, 1, 15, '#504579');
  r(x + 2, y + 2, 1, 12, '#42376e');
  r(x + 16, y + 1, 1, 15, '#211943');
  r(x + 1, y + 1, 16, 1, roof ? '#bb89bc' : '#514379');
  r(x + 1, y + 16, 16, 1, '#1e163b');
  if (roof) {
    r(x + 1, y, 16, 1, '#7c589f');
    r(x + 2, y + 2, 13, 1, '#60477e');
    r(x + 2, y, 4, 1, '#ffb997');
    if (n === 4 || n === 8) {
      r(x + 11, y - 6, 1, 6, '#31204d');
      r(x + 9, y - 4, 5, 1, '#31204d');
      r(x + 11, y - 7, 1, 1, '#ffab70');
      lit(x + 11, y - 7, 4, 4, '#ff8b42', 0.58);
    }
  }
}

/** Light a few paired panes in staggered groups, retaining the silhouette at all times. */
function room({ fade, lit, r }: Ink, x: number, y: number, strength: number) {
  fade(strength, () => {
    lit(x + 9, y + 8, 15, 16, '#fc5b18', 0.28);
    r(x + 4, y + 4, 10, 9, '#301740');
    r(x + 5, y + 5, 8, 7, '#ff813b');
    for (const i of [5, 10]) {
      r(x + i, y + 5, 3, 6, '#ffce65');
      r(x + i, y + 5, 3, 3, '#fff2a1');
    }
    r(x + 8, y + 5, 2, 7, '#813639');
    lit(x + 9, y + 8, 9, 10, '#ff9927', 0.36);
  });
}

/** Animate once from left to right, then stop drawing. Returning from the list keeps the lights on. */
export function City({ heights, move }: { heights: readonly number[]; move: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current?.clientWidth) return;
    const ctx = ref.current.getContext('2d');
    if (!ctx) return;
    const brush = createInk(ctx);
    const roofs = heights.map((h) => (h === 0 ? 0 : Math.max(1, Math.round(h / 4))));
    const start = performance.now();
    let frame = 0;
    /** Draw an independent pixel plane, never retaining any live board cells. */
    function paint(now: number) {
      const time = move ? (now - start) / 1000 : 2;
      brush.g.clearRect(0, 0, 180, 120);
      twilight(brush);
      roofs.forEach((h, i) => {
        for (let j = 0; j < h; j++) tower(brush, i * 18, 102 - j * 18, j === h - 1, i);
      });
      roofs.forEach((h, i) => {
        if (!h) return;
        const first = Math.min(h - 1, [1, 2, 1, 0, 3, 0, 1, 2, 0, 1][i]!);
        const group = (i * 2) % 5;
        if (i !== 3 && i !== 8)
          room(brush, 18 * i, 102 - first * 18, (time - 0.09 - group * 0.139) / 0.19);
        if (h >= 4 && (i === 1 || i === 4 || i === 8))
          room(brush, 18 * i, 102 - 18 * (first > 1 ? 0 : 2), (time - 0.87) / 0.22);
      });
      if (time < 1.12) frame = requestAnimationFrame(paint);
    }
    paint(start);
    return () => cancelAnimationFrame(frame);
  }, [heights, move]);
  return (
    <div className="last-city" aria-hidden="true">
      <canvas width="180" height="120" ref={ref} />
    </div>
  );
}
