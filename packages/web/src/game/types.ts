import type { InputEvent, Snapshot } from '@tetris/core';

/**
 * Interface for a renderer that can resize and draw snapshots.
 */
export interface IRenderer {
  /** Update drawing dimensions and scale after the host resizes the backing store. */
  resize(width: number, height: number, dpr: number): void;
  /** Draw a full frame from the engine snapshot. */
  draw(snapshot: Snapshot): void;
  /** Release any resources. */
  dispose(): void;
}

/**
 * Interface for an input source that can be attached to an element
 * and polled for normalized InputEvents.
 */
export interface IInputSource {
  /** Start capturing device input for the active round. */
  attach(el: HTMLElement | Window): void;
  /** Remove listeners while paused or after the round ends. */
  detach(): void;
  /**
   * Poll any queued inputs to deliver for the next update tick.
   * The `nowMs` value is provided for timing-based sources.
   */
  poll(nowMs: number): InputEvent[];
  /** Optional: reset any pending state (e.g., repeats) */
  reset?(): void;
}
