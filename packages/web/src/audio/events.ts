import type { Engine } from '@tetris/core';
import {
  comboStep,
  createPresentationHandler,
  type Placement,
  type PresentationEvent,
} from '../game/Placement';
import { Arrangement } from './Arrangement';
import type { IAudio } from './types';

type Sound = Pick<IAudio, 'playSfx' | 'playAnswer'>;

/** Choose a single immediate success sound, even when the level and the combo coincide. */
function accent(event: Placement) {
  if (event.accent === 'eight') return 'eight';
  if (event.accent === 'level') return 'level_up';
  const { clear } = event;
  if (!clear) return;
  if (clear.count === 4 || clear.b2b) return 'tetris';
  const step = comboStep(clear);
  return step ? 'combo_' + step : 'line_clear';
}

/** Keep impacts immediate. The optional countermelody alone can wait for a beat. */
export function audioEventHandler(audio: Sound) {
  const arrangement = new Arrangement();
  return (
    e: PresentationEvent,
    seconds = performance.now() / 1000,
    motifs = true,
  ): number | undefined => {
    switch (e.type) {
      case 'PieceSpawned':
        if (e.fromHold) audio.playSfx('hold');
        break;
      case 'PieceRotated':
        audio.playSfx('rotate');
        break;
      case 'HardDropped':
        audio.playSfx('hard_drop');
        break;
      case 'Locked':
        if (e.cause !== 'hardDrop') audio.playSfx('lock');
        break;
      case 'Placement': {
        const id = accent(e);
        if (id) audio.playSfx(id);
        const delay = arrangement.place(e, seconds, motifs, (kind) => audio.playAnswer?.(kind));
        return e.accent === 'level' ? delay : undefined;
      }
      // Game Over is scored once the final placement and the saved rank are both known.
    }
  };
}

/** Attach standalone sound to a live engine until the returned disposer runs. */
export function attachAudioToEngine(
  engine: Pick<Engine, 'subscribe' | 'getSnapshot'>,
  audio: Sound,
): () => void {
  const origin = performance.now();
  const emit = audioEventHandler(audio);
  return engine.subscribe(
    createPresentationHandler(
      (e) => emit(e, (performance.now() - origin) / 1000),
      engine.getSnapshot().active?.id,
    ),
  );
}
