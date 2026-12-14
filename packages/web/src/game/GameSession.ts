import { TETROMINO_SHAPES, type Engine, type PieceState, type Snapshot } from '@tetris/core';
import { EffectScheduler } from '../effects/Effects';
import type { NewHighscoreEntry } from '../highscore/types';
import { KeyboardInput } from '../input/KeyboardInput';
import { MouseInput } from '../input/MouseInput';
import { MultiInput } from '../input/MultiInput';
import { TouchInput } from '../input/TouchInput';
import { Scenery } from '../renderer/Scenery';
import { defaultBackground, type Background } from '../state/background';
import { CanvasRenderer } from '../renderer/CanvasRenderer';
import type { Palette } from '../renderer/colors';
import type { Settings } from '../state/settings';
import { createDefaultEngine, GameHost } from './GameHost';
import { createPresentationHandler, type Placement, type PresentationEvent } from './Placement';
import { Round } from './Round';

/** The UI keeps only scalar values and the short preview queue across ticks. */
export type HudState = Pick<
  Snapshot,
  'score' | 'linesClearedTotal' | 'level' | 'hold' | 'canHold' | 'next'
>;

/** Callbacks for one session. The owner supplies the UI, storage and audio policy. */
interface SessionEvents {
  onHud: (state: HudState) => void;
  onAudio: (event: PresentationEvent, seconds: number, motifs: boolean) => number | void;
  onPlacement: (placement: Placement) => void;
  onFinish: (entry: NewHighscoreEntry, heights: number[]) => void;
}

/** Freeze the ten visible column heights before the engine reuses its board. */
export function columnHeights({
  board,
  width,
  heightVisible,
  bufferRows,
}: Pick<Snapshot, 'board' | 'width' | 'heightVisible' | 'bufferRows'>): number[] {
  return Array.from({ length: width }, (_, x) => {
    for (let y = 0; y < heightVisible; y++) {
      if (board[(y + bufferRows) * width + x]) return heightVisible - y;
    }
    return 0;
  });
}

/** Width in cells used to rearm mouse movement after a rotation or spawn. */
function pieceWidth(piece: PieceState): number {
  const columns = TETROMINO_SHAPES[piece.id][piece.rotation].map((cell) => cell.x);
  return Math.max(...columns) - Math.min(...columns) + 1;
}

/**
 * Own the engine, controls, rendering loop and notification subscription for one round.
 * Settings and pauses preserve the instance. Restart and unmount must dispose it.
 */
export function createGameSession(
  canvas: HTMLCanvasElement,
  events: SessionEvents,
  {
    round = new Round(),
    sceneryCanvas,
    engine = createDefaultEngine({}, round.seed),
  }: { round?: Round; sceneryCanvas?: HTMLCanvasElement; engine?: Engine } = {},
) {
  const initial = engine.getSnapshot();
  const scenery = sceneryCanvas ? new Scenery(sceneryCanvas, canvas) : undefined;
  const renderer = new CanvasRenderer(
    canvas,
    undefined,
    () => round.activeMs(),
    (time) => scenery?.draw(time),
  );
  const effects = new EffectScheduler();
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let motifs = true;
  let animations = true;
  let highContrast = false;
  let background: Background = defaultBackground;

  /** Apply changes from either the OS or settings without starting a new round. */
  function applyMotion() {
    const moving = animations && !reduced?.matches && !highContrast;
    effects.setMotion(moving);
    scenery?.configure(moving, highContrast, background);
  }
  reduced?.addEventListener('change', applyMotion);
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

  /** Share the completed placement with audio and visuals before advancing the HUD or finishing. */
  const present = createPresentationHandler((event) => {
    const time = round.activeMs();
    const delay = events.onAudio(event, time / 1000, motifs);
    switch (event.type) {
      case 'Placement': {
        scenery?.place(event, time / 1000, delay ?? undefined);
        events.onPlacement(event);
        if (event.clear) {
          effects.onLinesCleared(event.clear.rows, time);
        }
        break;
      }
      case 'PieceSpawned':
      case 'PieceRotated': {
        const state = engine.getSnapshot();
        if (event.type === 'PieceSpawned') publishHud(state);
        const piece = state.active;
        if (!piece) break;
        if (event.type === 'PieceSpawned' && event.id === piece.id) {
          effects.onPieceSpawned(piece, round.activeMs());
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
        events.onFinish(result, columnHeights(state));
        break;
      }
    }
  }, initial.active?.id);

  const unsubscribe = engine.subscribe(present);
  host.start(true);
  publishHud(initial);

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
      motifs = settings.pieceMotifs;
      background = settings.background;
      animations = settings.animations;
      highContrast = !!palette.highContrast;
      applyMotion();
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
      reduced?.removeEventListener('change', applyMotion);
      scenery?.dispose();
      host.dispose();
    },
  };
}

/** Operations available to React while the round is mounted. */
export type GameSession = ReturnType<typeof createGameSession>;
