import type { Background } from '../state/background';
import React from 'react';
import { Frame } from './menus/MenuList';
import { Icon } from './Icon';
import '../styles/playfield.css';
import '../styles/frame.css';
import '../styles/rails.css';
import '../styles/playfield-compact.css';

/** Props defining the visual regions around the game canvas. */
export interface GameLayoutProps {
  phase?: 'start' | 'playing' | 'paused' | 'game-over';
  background?: Background;
  sceneryRef?: React.RefObject<HTMLCanvasElement>;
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
  phase = 'playing',
  sceneryRef,
  background,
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
      data-phase={phase}
      data-place={background}
      data-touch-controls={String(touchControlsEnabled)}
      aria-label="game-layout"
    >
      <canvas ref={sceneryRef} aria-hidden="true" className="game-layout__scenery" />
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
        <Frame />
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
