import type { Settings } from '../../state/settings';
import { backgrounds, type Background } from '../../state/background';
import { paintBackground } from '../background';
import { coordinates } from '../roof/layout';
import { createInk } from '../roof/ink';
import { spark } from '../minimal';
import { specimen } from './sample';

/** Crop each card from its own still scenery before adding the sample board. */
function postcard(id: Background, canvas: HTMLCanvasElement, thumb: HTMLCanvasElement) {
  const ctx = thumb.getContext('2d');
  if (!ctx) return;
  const ink = createInk(ctx);
  if (id === 'roof') ctx.drawImage(canvas, 0, 252, 204, 108, 0, 0, 204, 108);
  else if (id === 'cabin') ctx.drawImage(canvas, 530, 151, 110, 58, 0, 0, 204, 108);
  else {
    ctx.drawImage(canvas, 0, 0, 204, 108, 0, 0, 204, 108);
    spark(ink, 88, 65, '#8364cb', 2);
    spark(ink, 110, 46, '#77c5e0', 3);
    spark(ink, 145, 59, '#5e69ad', 1);
  }
}

/** Isolate every drawing surface, timer and listener from the paused game. */
export function project(
  canvas: HTMLCanvasElement,
  thumbs: Partial<Record<Background, HTMLCanvasElement | null>>,
  { theme, animations }: Pick<Settings, 'theme' | 'animations'>,
) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const layout = coordinates(640, 360, 240);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const stages = new Map(backgrounds.map((id) => [id, paintBackground(id, ctx, layout)]));
  for (const id of backgrounds) {
    const thumb = thumbs[id];
    if (!thumb) continue;
    stages.get(id)!(4.45, Infinity, 2.17, 0.26, Infinity);
    postcard(id, canvas, thumb);
  }
  let board = specimen(theme);
  let selected: Background | undefined;
  let frameId = 0,
    origin = 0,
    last = 0,
    closed = false;

  /** Give each selected scene the same point in the example level response. */
  function paint(time: number, moving: boolean) {
    if (!selected) return;
    const level = moving ? (time + 1.12) % 10 : Infinity;
    stages.get(selected)!(time + 3.4, Infinity, level, 0.26, Infinity);
    ctx!.drawImage(board, 0, 0);
  }
  /** Limit only the moving preview to approximately 24 Hz. */
  function frame(now: number) {
    if (now - last >= 40) {
      paint((now - origin) / 1000, true);
      last = now;
    }
    frameId = requestAnimationFrame(frame);
  }
  /** Rewind the preview without affecting the active time of the game. */
  function select(place: Background) {
    cancelAnimationFrame(frameId);
    selected = place;
    origin = last = performance.now();
    const moving = animations && !reduced?.matches && place !== 'minimal' && !document.hidden;
    paint(0, moving);
    if (moving) frameId = requestAnimationFrame(frame);
  }
  /** Follow system preferences and page visibility while the gallery is open. */
  function refresh() {
    if (selected && !closed) select(selected);
  }
  document.addEventListener('visibilitychange', refresh);
  reduced?.addEventListener?.('change', refresh);
  document.fonts?.ready.then(() => {
    if (!closed) {
      board = specimen(theme);
      refresh();
    }
  });
  return {
    select,
    /** Release the timers, observers and image caches with the modal. */
    dispose() {
      closed = true;
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', refresh);
      reduced?.removeEventListener?.('change', refresh);
      stages.clear();
    },
  };
}
