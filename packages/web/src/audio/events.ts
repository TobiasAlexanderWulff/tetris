import type { EngineEvent } from '@tetris/core';
import type { IAudio } from './types';

/**
 * Create a handler that maps EngineEvents to audio calls.
 * The session forwards each tick to audio and UI in the same order.
 */
export function audioEventHandler(audio: Pick<IAudio, 'playSfx'>) {
  return (e: EngineEvent): void => {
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
      case 'LinesCleared': {
        if (e.count === 4 || e.b2b) {
          // Keep the familiar clear transient underneath the four-line accent.
          audio.playSfx('line_clear', { gain: 0.4 });
          audio.playSfx('tetris');
        } else {
          audio.playSfx('line_clear');
        }
        break;
      }
      case 'LevelChanged':
        audio.playSfx('level_up');
        break;
      case 'GameOver':
        audio.playSfx('game_over');
        break;
      default:
        break;
    }
  };
}

/**
 * Attach audio to an engine without a web session. Dispose the returned subscription
 * before attaching another audio handler to avoid playing each effect twice.
 */
export function attachAudioToEngine(
  engine: { subscribe(listener: (e: EngineEvent) => void): () => void },
  audio: Pick<IAudio, 'playSfx'>,
): () => void {
  const handler = audioEventHandler(audio);
  return engine.subscribe(handler);
}
