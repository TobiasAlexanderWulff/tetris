import { TETROMINO_SHAPES, type EngineEvent, type PieceState, type Snapshot } from '@tetris/core';
import { EffectScheduler } from '../effects/Effects';
import type { NewHighscoreEntry } from '../highscore/types';
import { KeyboardInput } from '../input/KeyboardInput';
import { MouseInput } from '../input/MouseInput';
import { MultiInput } from '../input/MultiInput';
import { TouchInput } from '../input/TouchInput';
import { CanvasRenderer } from '../renderer/CanvasRenderer';
import type { Palette } from '../renderer/colors';
import type { Settings } from '../state/settings';
import { createDefaultEngine, GameHost } from './GameHost';
import { Round } from './Round';

/** The UI keeps only scalar values and the short preview queue across ticks. */
export type HudState = Pick<
  Snapshot,
  'score' | 'linesClearedTotal' | 'level' | 'hold' | 'canHold' | 'next'
>;

/** Callbacks for one session. The owner supplies the UI, storage and audio policy. */
interface SessionEvents {
  onHud: (state: HudState) => void;
  onAudio: (event: EngineEvent) => void;
  onClear: (event: Extract<EngineEvent, { type: 'LinesCleared' }>) => void;
  onFinish: (entry: NewHighscoreEntry) => void;
}

/** Width in cells used to rearm mouse movement after a rotation or spawn. */
function pieceWidth(piece: PieceState): number {
  const columns = TETROMINO_SHAPES[piece.id][piece.rotation].map((cell) => cell.x);
  return Math.max(...columns) - Math.min(...columns) + 1;
}

/** Optional particles stay off for small devices and reduced-motion preferences. */
function allowParticles(): boolean {
  return (
    !/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Own the engine, controls, rendering loop and notification subscription for one round.
 * Settings and pauses preserve the instance. Restart and unmount must dispose it.
 */
export function createGameSession(
  canvas: HTMLCanvasElement,
  events: SessionEvents,
  round = new Round(),
) {
  const engine = createDefaultEngine({}, round.seed);
  const renderer = new CanvasRenderer(canvas);
  const effects = new EffectScheduler();
  effects.setAllowParticles(allowParticles());
  renderer.setEffects(effects);
  const keyboard = new KeyboardInput();
  const mouse = new MouseInput();
  const touch = new TouchInput();
  mouse.setBoundsElement(canvas);
  touch.setBoundsElement(canvas);
  const host = new GameHost(canvas, engine, renderer, new MultiInput([keyboard, mouse, touch]));
  let last: HudState | undefined;

  /** Publish changed values only. Snapshots expose a new preview array on every read. */
  function publishHud({ score, level, linesClearedTotal, next, hold, canHold }: Snapshot): void {
    if (
      last &&
      last.score === score &&
      last.level === level &&
      last.linesClearedTotal === linesClearedTotal &&
      last.hold === hold &&
      last.canHold === canHold &&
      last.next.length === next.length &&
      last.next.every((id, i) => id === next[i])
    )
      return;
    last = { score, level, linesClearedTotal, next, hold, canHold };
    events.onHud(last);
  }

  // A placement updates points and lines before the next spawn or final GameOver.
  const unsubscribe = engine.subscribe((event) => {
    events.onAudio(event);
    switch (event.type) {
      case 'LinesCleared':
        events.onClear(event);
        effects.onLinesCleared(event.rows, performance.now());
        break;
      case 'PieceSpawned':
      case 'PieceRotated': {
        const state = engine.getSnapshot();
        if (event.type === 'PieceSpawned') publishHud(state);
        const piece = state.active;
        if (!piece) break;
        if (event.type === 'PieceSpawned' && event.id === piece.id) {
          effects.onPieceSpawned(piece.id, piece.position, piece.rotation, performance.now());
        }
        mouse.armStartDragThresholdForPiece(pieceWidth(piece));
        break;
      }
      case 'GameOver': {
        const state = engine.getSnapshot();
        const result = round.finish(state);
        if (!result) break;
        host.setPaused(true);
        publishHud(state);
        events.onFinish(result);
        break;
      }
    }
  });

  host.start(true);
  publishHud(engine.getSnapshot());

  return {
    /** Apply preferences without replacing the engine, clock or input listeners. */
    configure(settings: Settings, touchEnabled: boolean, palette: Palette): void {
      const { allow180, bindings, das, arr, mouseSensitivityPxPerCell } = settings;
      engine.setAllow180(allow180);
      keyboard.updateConfig({ DAS: das, ARR: arr, bindings, allow180 });
      mouse.updateConfig({
        enabled: settings.mouseControls,
        allow180,
        sensitivityPxPerCell:
          mouseSensitivityPxPerCell === 'auto' ? undefined : mouseSensitivityPxPerCell,
      });
      touch.updateConfig({ enabled: touchEnabled, allow180 });
      effects.setEnabled(settings.animations);
      renderer.setPalette(palette);
    },

    /** Keep input, simulation and the clock on the same side of each pause boundary. */
    setPlaying(playing: boolean): void {
      if (playing) round.resume();
      else round.pause();
      host.setPaused(!playing);
    },

    /** Detach the subscriber and cancel the frame and input sources owned by this round. */
    dispose(): void {
      unsubscribe();
      host.dispose();
    },
  };
}

/** Operations available to React while the round is mounted. */
export type GameSession = ReturnType<typeof createGameSession>;
