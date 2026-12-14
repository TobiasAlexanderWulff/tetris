/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchTap } from './watchTap';

describe('First result tap after a swipe', () => {
  let panel: HTMLElement;
  let button: HTMLButtonElement;
  let stop: () => void;
  const activate = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    panel = document.createElement('section');
    button = document.createElement('button');
    panel.append(button);
    document.body.append(panel);
    button.addEventListener('click', activate);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => button,
    });
    stop = watchTap(panel);
  });

  afterEach(() => {
    stop();
    panel.remove();
    Reflect.deleteProperty(document, 'elementFromPoint');
    activate.mockClear();
    vi.useRealTimers();
  });

  /** jsdom lacks PointerEvent. Include the pointer fields used by the guard. */
  function finger(type: string, x = 20) {
    button.dispatchEvent(
      Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: 20 }), {
        isPrimary: true,
        pointerType: 'touch',
        pointerId: 7,
      }),
    );
  }

  it('lets the browser click win without replaying it', () => {
    finger('pointerdown');
    finger('pointerup');
    button.click();
    vi.advanceTimersByTime(200);
    expect(activate).toHaveBeenCalledOnce();
  });

  it('recovers the missing click once, discards the delayed duplicate and accepts another tap', () => {
    finger('pointerdown');
    finger('pointerup');
    vi.advanceTimersByTime(100);
    expect(activate).toHaveBeenCalledOnce();
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(activate).toHaveBeenCalledOnce();
    finger('pointerdown');
    finger('pointerup');
    button.click();
    expect(activate).toHaveBeenCalledTimes(2);
  });

  it('ignores a release from the board, a returning swipe, cancellation and a replaced view', () => {
    finger('pointerup');
    vi.advanceTimersByTime(100);
    finger('pointerdown');
    finger('pointermove', 36);
    finger('pointerup');
    vi.advanceTimersByTime(100);
    finger('pointerdown');
    finger('pointercancel');
    finger('pointerup');
    vi.advanceTimersByTime(100);
    finger('pointerdown');
    finger('pointerup');
    stop();
    vi.advanceTimersByTime(100);
    expect(activate).not.toHaveBeenCalled();
  });
});
