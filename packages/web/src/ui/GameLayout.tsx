import React from 'react';
import { Icon } from './Icon';
import '../styles/playfield.css';
import '../styles/playfield-compact.css';

/** Props defining the visual regions around the game canvas. */
export interface GameLayoutProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  touchControlsEnabled: boolean;
  pauseDisabled: boolean;
  onPause: () => void;
  hud: React.ReactNode;
  hold: React.ReactNode;
  next: React.ReactNode;
  status?: React.ReactNode;
  decoration?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Organizes the board, compact HUD, previews, touch actions, and overlays.
 */
export function GameLayout({
  canvasRef,
  touchControlsEnabled,
  pauseDisabled,
  onPause,
  hud,
  hold,
  next,
  status,
  decoration,
  children,
}: GameLayoutProps): JSX.Element {
  return (
    <div
      className="game-layout"
      data-touch-controls={String(touchControlsEnabled)}
      aria-label="game-layout"
    >
      <aside className="game-layout__left-rail" aria-label="left-game-controls">
        {hud}
        <aside className="game-layout__hold">{hold}</aside>
        <button
          className="game-layout__pause-button"
          type="button"
          disabled={pauseDisabled}
          onClick={onPause}
          onKeyDown={(event) => {
            // A focused Pause button owns Space and Enter, even with custom bindings.
            if (event.key !== 'Escape') event.stopPropagation();
          }}
          aria-label="Pause game"
        >
          <Icon name="pause" />
          <span>Pause</span>
          {!touchControlsEnabled && <kbd>Esc</kbd>}
        </button>
      </aside>
      <main className="game-layout__board" aria-label="board-region">
        <canvas
          tabIndex={-1}
          ref={canvasRef}
          className="game-layout__canvas"
          aria-label="Tetris board"
        />
        {decoration}
      </main>
      <aside className="game-layout__right-rail" aria-label="right-game-controls">
        <aside className="game-layout__next">{next}</aside>
        {status}
      </aside>
      <div className="game-layout__overlays">{children}</div>
    </div>
  );
}
