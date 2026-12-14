/* @vitest-environment jsdom */
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { Scenery } from './Scenery';
import { paintBackground, type Painter } from './background';
import { installCanvasContext } from '../test/canvas';
import type { Placement } from '../game/Placement';

vi.mock('./background', () => ({ paintBackground: vi.fn() }));

const level: Placement = {
  type: 'Placement',
  accent: 'level',
  level: 1,
  seriesRows: 1,
  piece: 'T',
};
const eight: Placement = { type: 'Placement', accent: 'eight', seriesRows: 8, piece: 'I' };

describe('Scenery on active time', () => {
  const draw = vi.fn<Parameters<Painter>, ReturnType<Painter>>();
  let view: Scenery;
  beforeEach(() => {
    installCanvasContext();
    vi.mocked(paintBackground).mockReturnValue(draw);
    const canvas = document.createElement('canvas'),
      board = document.createElement('canvas');
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1280, 720));
    vi.spyOn(board, 'getBoundingClientRect').mockReturnValue(new DOMRect(460, 0, 360, 720));
    view = new Scenery(canvas, board);
  });
  afterEach(() => {
    view.dispose();
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('preserves the train age, musical delay and sight when changing locations in a pause', () => {
    view.place({ ...eight, level: 1 }, 2, 0.17);
    view.draw(2670);
    const first = draw.mock.calls[0]!;
    expect(first[2]).toBeCloseTo(0.67);
    expect(first[3]).toBe(0.17);
    expect(first[5]?.start).toBe(2);
    view.draw(2670);
    expect(draw).toHaveBeenCalledOnce();
    view.configure(true, false, 'cabin');
    view.draw(2670);
    expect(draw.mock.calls[1]).toEqual(first);
    expect(vi.mocked(paintBackground).mock.calls.map(([id]) => id)).toEqual(['roof', 'cabin']);
    view.draw(8000);
    expect(draw.mock.calls[2]![5]).toBeUndefined();
  });

  it.each([level, eight])('lets Minimal settle after a single glint for $accent', (event) => {
    view.configure(true, false, 'minimal');
    view.draw(0);
    view.draw(1500);
    expect(draw).toHaveBeenCalledOnce();
    view.place(event, 2);
    view.draw(2600);
    view.draw(4300);
    view.draw(4800);
    expect(draw.mock.calls.map(([time]) => time)).toEqual([0, 2.6, 4.3]);
  });

  it('suppresses hidden artwork and drops old reactions on motion preference changes', () => {
    view.configure(true, false, 'cabin');
    view.place(eight, 1);
    view.draw(1260);
    view.configure(false, true, 'cabin');
    view.place(level, 2);
    view.draw(2100);
    expect(draw).toHaveBeenCalledOnce();
    view.configure(false, false, 'cabin');
    view.draw(2200);
    view.draw(2300);
    expect(draw).toHaveBeenCalledTimes(2);
    view.configure(true, false, 'cabin');
    view.draw(2400);
    expect(draw).toHaveBeenLastCalledWith(2.4, Infinity, Infinity, 0.34, Infinity, undefined);
  });
});
