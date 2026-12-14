import { Engine, type InputEvent } from '@tetris/core';

/** Hold a prepared board until the first command, while leaving its audio clock running. */
export class Opening extends Engine {
  protected waiting = true;

  /** Fast-forward recorded inputs before the next player-controlled drop. */
  protected prepare(inputs: Map<number, InputEvent['type']>, first: number, last: number) {
    for (let tick = first; tick <= last; tick++) {
      const type = inputs.get(tick);
      if (type) super.enqueueInput({ type, at: 0 });
      super.update(1000 / 60);
    }
    this.waiting = true;
  }

  /** A flick begins as a soft drop. Keep its start and release on the same opening tick. */
  override enqueueInput(input: InputEvent): void {
    if (input.type !== 'SoftDropStart') this.waiting = false;
    super.enqueueInput(input);
  }

  /** Hold gravity only while waiting at the opening position. */
  override update(ms: number): void {
    if (!this.waiting) super.update(ms);
  }
}
