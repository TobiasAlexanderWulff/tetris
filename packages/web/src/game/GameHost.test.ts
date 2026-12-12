/* @vitest-environment jsdom */
import { describe, it, expect } from 'vitest';
import { GameHost } from './GameHost';
import { createEngine } from '@tetris/core';
import type { IInputSource, IRenderer } from './types';
import type { InputEvent } from '@tetris/core';
import type { Engine } from '@tetris/core';

/** Record sizing calls without allocating a canvas context. */
class TestRenderer implements IRenderer {
  width = 0;
  height = 0;
  dpr = 1;
  /** Store the logical dimensions and backing scale. */
  resize(w: number, h: number, dpr: number): void {
    this.width = w;
    this.height = h;
    this.dpr = dpr;
  }
  /** Skip drawing in host-only tests. */
  draw(): void {}
  /** The test renderer has no external resources. */
  dispose(): void {}
}

/** An idle input source for controlled simulation steps. */
class TestInput implements IInputSource {
  /** No DOM handlers are required. */
  attach(): void {}
  /** There are no handlers to remove. */
  detach(): void {}
  /** Supply no input unless a test overrides the poll method. */
  poll(): InputEvent[] {
    return [];
  }
}

describe('GameHost', () => {
  it('advances engine with fixed steps via injected raf/time', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { get: () => 300 });
    Object.defineProperty(container, 'clientHeight', { get: () => 600 });
    document.body.appendChild(container);
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const engine = createEngine({ gravityTable: { 0: 60 } });
    const renderer = new TestRenderer();
    const input = new TestInput();

    let now = 0;
    const nowFn = () => now;
    let cb: ((t: number) => void) | null = null;
    const raf = (fn: (t: number) => void) => {
      cb = fn;
      return 1;
    };
    const host = new GameHost(canvas, engine, renderer, input, raf, nowFn);
    host.start();

    const y0 = engine.getSnapshot().active!.position.y;
    // simulate ~5 frames at 60Hz
    for (let i = 0; i < 5; i++) {
      now += 16.6667;
      if (cb) (cb as (t: number) => void)(now);
    }
    const y1 = engine.getSnapshot().active!.position.y;
    expect(y1).toBe(y0 + 5);
    host.dispose();
  });

  it('forwards Hold and a half turn in the same frame to the newly active piece', () => {
    const engine = createEngine({ allow180: true }, 2435);
    expect(engine.getSnapshot().active?.id).toBe('I');
    const input = new TestInput();
    input.poll = () => [
      { type: 'Hold', at: 1 },
      { type: 'Rotate180', at: 2 },
    ];
    let time = 0;
    let frame: FrameRequestCallback;
    const host = new GameHost(
      document.createElement('canvas'),
      engine,
      new TestRenderer(),
      input,
      (callback) => {
        frame = callback;
        return 1;
      },
      () => time,
    );
    host.start();
    time = 17;
    frame!(time);
    expect(engine.getSnapshot().active).toMatchObject({ id: 'J', rotation: 2 });
    host.dispose();
  });

  it('resizes renderer on handleResize', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { get: () => 400 });
    Object.defineProperty(container, 'clientHeight', { get: () => 200 });
    document.body.appendChild(container);
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const engine = createEngine();
    const renderer = new TestRenderer();
    const input = new TestInput();
    let called = false;
    const rafOnce = (fn: (t: number) => void) => {
      if (!called) {
        called = true;
        fn(0);
      }
      return 1;
    };
    const host = new GameHost(canvas, engine, renderer, input, rafOnce, () => 0);
    host.start();
    expect(renderer.width).toBe(400);
    expect(renderer.height).toBe(200);
    host.dispose();
  });

  it('sets backing store size based on DPR', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { get: () => 400 });
    Object.defineProperty(container, 'clientHeight', { get: () => 200 });
    document.body.appendChild(container);
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    // Simulate high-DPI display
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });

    const engine = createEngine();
    const renderer = new TestRenderer();
    const input = new TestInput();
    let called = false;
    const rafOnce = (fn: (t: number) => void) => {
      if (!called) {
        called = true;
        fn(0);
      }
      return 1;
    };
    const host = new GameHost(canvas, engine, renderer, input, rafOnce, () => 0);
    host.start();
    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(400);
    expect(renderer.width).toBe(400);
    expect(renderer.height).toBe(200);
    host.dispose();
  });

  it('pauses updates when setPaused(true)', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { get: () => 200 });
    Object.defineProperty(container, 'clientHeight', { get: () => 400 });
    document.body.appendChild(container);
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const engine = createEngine({ gravityTable: { 0: 60 } });
    const renderer = new TestRenderer();
    const input = new TestInput();

    let now = 0;
    const nowFn = () => now;
    let cb: ((t: number) => void) | null = null;
    const raf = (fn: (t: number) => void) => {
      cb = fn;
      return 1;
    };
    const host = new GameHost(canvas, engine, renderer, input, raf, nowFn);
    host.start();
    // advance a few frames
    const y0 = engine.getSnapshot().active!.position.y;
    for (let i = 0; i < 3; i++) {
      now += 16.6667;
      if (cb) (cb as (t: number) => void)(now);
    }
    const y1 = engine.getSnapshot().active!.position.y;
    expect(y1).toBe(y0 + 3);
    // pause and advance more frames
    host.setPaused(true);
    for (let i = 0; i < 5; i++) {
      now += 16.6667;
      if (cb) (cb as (t: number) => void)(now);
    }
    const y2 = engine.getSnapshot().active!.position.y;
    expect(y2).toBe(y1);
    host.dispose();
  });

  it('preserves a reset-generated soft drop stop for resume', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { get: () => 200 });
    Object.defineProperty(container, 'clientHeight', { get: () => 400 });
    document.body.appendChild(container);
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const renderer = new TestRenderer();
    const enqueued: InputEvent[] = [];
    const engine = {
      enqueueInput(event: InputEvent) {
        enqueued.push(event);
      },
      clearPendingInputs() {
        enqueued.length = 0;
      },
      update() {},
      getSnapshot() {
        return { active: null };
      },
    } as unknown as Engine;
    const input: IInputSource = {
      attach() {},
      detach() {},
      reset() {
        pending = [{ type: 'SoftDropStop', at: 0 }];
      },
      poll() {
        const events = pending;
        pending = [];
        return events;
      },
    };
    let pending: InputEvent[] = [];
    const host = new GameHost(
      canvas,
      engine,
      renderer,
      input,
      () => 1,
      () => 25,
    );

    host.start();
    host.setPaused(true);
    host.setPaused(false);

    expect(enqueued.map((event) => event.type)).toEqual(['SoftDropStop']);
    host.dispose();
  });
});
