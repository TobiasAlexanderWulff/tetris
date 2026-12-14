import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createInk } from '../roof/ink';
import { district, passing } from './district';
import { heavens, figures } from './sky';
import { guest } from './guest';

/** Cache the skyline, paint the passing train behind the blocks and the cat in front. */
export function Arrival({
  children,
  motion,
  selection,
}: {
  children: ReactNode;
  motion: boolean;
  selection: number;
}) {
  const behind = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const update = useRef<(i: number) => void>();
  useLayoutEffect(() => {
    const back = behind.current!,
      foreground = front.current!;
    if (!back.clientWidth) return;
    const ctx = back.getContext('2d'),
      face = foreground.getContext('2d');
    if (!ctx || !face) return;
    const brush = createInk(ctx),
      cat = createInk(face);
    const sky = brush.plane(() => heavens(brush), 180, 96);
    const street = brush.plane(() => district(brush), 180);
    const start = performance.now();
    let last = -Infinity,
      frame = 0,
      changed = -Infinity,
      chosen = -1,
      room = 78;
    /** Keep the menu at 24 frames per second, with no background loop in still mode. */
    function draw(now: number) {
      const t = motion ? (now - start) / 1000 : 0;
      const g = brush.g;
      g.clearRect(0, 0, 180, 360);
      g.drawImage(street, 0, 0);
      if (room >= 32) {
        g.save();
        g.scale(1, room / 78);
        g.drawImage(sky, 0, 0);
        figures(brush, chosen);
        g.restore();
      }
      if (motion) passing(brush, t);
      cat.g.clearRect(0, 0, 180, 360);
      guest(cat, t, t - changed);
      last = now;
    }
    /** Avoid drawing over the title when the screen is short. */
    function resize() {
      const title = back.closest('.game-layout')?.querySelector<HTMLElement>('.marquee');
      room = title ? Math.min(78, (180 * title.offsetTop) / back.clientWidth) : 78;
      draw(performance.now());
    }
    /** Let the browser suspend the animation in background tabs. */
    function loop(now: number) {
      if (now - last >= 40) draw(now);
      frame = requestAnimationFrame(loop);
    }
    update.current = (index) => {
      const now = performance.now();
      if (chosen >= 0 && index !== chosen && motion) changed = (now - start) / 1000;
      chosen = index;
      draw(now);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(back);
    resize();
    if (motion) frame = requestAnimationFrame(loop);
    return () => {
      update.current = undefined;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [motion]);
  useLayoutEffect(() => update.current?.(selection), [selection, motion]);
  return (
    <>
      <canvas width={180} height={360} className="menu-film" ref={behind} aria-hidden="true" />
      {children}
      <canvas width={180} height={360} className="menu-film" ref={front} aria-hidden="true" />
    </>
  );
}
