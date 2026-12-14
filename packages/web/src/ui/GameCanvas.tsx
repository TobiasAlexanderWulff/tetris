import type { Engine } from '@tetris/core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AudioProvider, useAudio } from '../audio/AudioProvider';
import { audioEventHandler } from '../audio/events';
import { createGameSession, type GameSession, type HudState } from '../game/GameSession';
import { getHighscores, maybeSubmit } from '../highscore';
import { getPalette } from '../renderer/colors';
import { SettingsProvider, useSettings } from '../state/settings';
import { GameLayout } from './GameLayout';
import { Arrival } from '../renderer/arrival/Arrival';
import { GameOverOverlay, type FinalResult } from './GameOverOverlay';
import { HoldBox } from './HoldBox';
import { HUD } from './HUD';
import { NextQueue } from './NextQueue';
import { PauseOverlay } from './PauseOverlay';
import { StartArt } from './StartArt';
import { StartOverlay } from './StartOverlay';
import { ComboLights, StatusToasts, useLineClear } from './StatusToasts';
import { useTouchControlsEnabled } from './useTouchControlsEnabled';

/** Only the playing phase accepts gameplay input and counts toward the result. */
type GamePhase = 'start' | 'playing' | 'paused' | 'game-over';

/** Development-only openings can request a new round through the regular restart path. */
type Opening = (restart: () => void) => Engine;

/** Replace the complete round on restart while retaining player settings and audio. */
export function GameCanvas({ practice }: { practice?: Opening } = {}): JSX.Element {
  const [round, setRound] = useState({ id: 0, auto: false });
  const restart = useCallback(() => setRound(({ id }) => ({ id: id + 1, auto: true })), []);
  const home = useCallback(() => setRound(({ id }) => ({ id: id + 1, auto: false })), []);
  return (
    <SettingsProvider>
      <AudioProvider>
        <GameRound
          key={round.id}
          onHome={home}
          practice={practice}
          autoStart={round.auto}
          onRestart={restart}
        />
      </AudioProvider>
    </SettingsProvider>
  );
}

/** Connect the session to menus, score storage and the visible board for a single round. */
function GameRound({
  practice,
  autoStart,
  onRestart,
  onHome,
}: {
  /** Injected only by the standalone rehearsal. Its scores never enter the ranking. */
  practice?: Opening;
  autoStart: boolean;
  onRestart: () => void;
  onHome: () => void;
}): JSX.Element {
  const sceneryRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<GameSession | null>(null);
  const [phase, setPhase] = useState<GamePhase>(autoStart ? 'playing' : 'start');
  const playing = phase === 'playing';
  const [hud, setHud] = useState<HudState>({
    score: 0,
    level: 0,
    linesClearedTotal: 0,
    next: [],
    hold: null,
    canHold: true,
  });
  const { score, level, linesClearedTotal: lines } = hud;
  const [result, setResult] = useState<FinalResult>();
  const [selection, setSelection] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    /** Honour changes without resetting a live round. */
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  const [topHighscores, setTopHighscores] = useState(() => getHighscores('marathon'));
  const { reward, setReward } = useLineClear(playing);
  const audio = useAudio();
  const { settings } = useSettings();
  const touchControlsEnabled = useTouchControlsEnabled(settings.touchControlsMode);
  const palette = useMemo(() => getPalette(settings.theme), [settings.theme]);

  const motion = settings.animations && !palette.highContrast && !reduced;

  /** Reload the local table after an import, reset or completed game. */
  function refreshHighscores() {
    setTopHighscores(getHighscores('marathon'));
  }

  useEffect(() => {
    const session = createGameSession(
      canvasRef.current!,
      {
        onHud: setHud,
        onAudio: audioEventHandler(audio),
        /** A new success takes priority. An empty lock ends a running series. */
        onPlacement(event) {
          if (event.clear) setReward(event);
          else setReward((previous) => (previous?.clear?.combo ? undefined : previous));
        },
        /** The session has stopped the clock and captured the last tick before this callback. */
        onFinish(entry, heights) {
          const saved = practice ? { added: false } : maybeSubmit(entry);
          const scores = getHighscores('marathon');
          setTopHighscores(scores);
          setResult({ ...saved, entry, heights, top: scores.slice(0, 10), practice: !!practice });
          setPhase('game-over');
        },
      },
      { sceneryCanvas: sceneryRef.current!, engine: practice?.(onRestart) },
    );
    sessionRef.current = session;
    return () => {
      session.dispose();
      sessionRef.current = null;
    };
  }, [audio, setReward, practice, onRestart]);

  useEffect(() => {
    sessionRef.current?.configure(settings, touchControlsEnabled, palette);
  }, [settings, touchControlsEnabled, palette]);

  useEffect(() => {
    sessionRef.current?.setPlaying(playing);
    if (playing) canvasRef.current?.focus({ preventScroll: true });
  }, [playing]);

  useEffect(() => {
    const scene = phase === 'game-over' && result?.personalBest ? 'record' : phase;
    audio.crossfade(
      phase === 'playing' ? 'theme_main' : 'menu_ambient',
      phase === 'playing' ? 0.8 : 0.6,
      scene,
    );
  }, [audio, phase, result?.personalBest]);

  // Theme -> update renderer and body class without recreating host
  useEffect(() => {
    document.body.classList.add(`theme-${settings.theme}`);
    return () => document.body.classList.remove(`theme-${settings.theme}`);
  }, [settings.theme]);

  useEffect(() => {
    if (!playing) return;
    /** Menu dialogs handle their own cancellation and shortcuts. */
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      if (event.code === 'Escape' || event.key === 'Escape') {
        event.preventDefault();
        setPhase('paused');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing]);

  return (
    <GameLayout
      phase={phase}
      background={settings.background}
      canvasRef={canvasRef}
      sceneryRef={sceneryRef}
      touchControlsEnabled={touchControlsEnabled}
      pauseDisabled={!playing}
      onPause={() => setPhase('paused')}
      hud={<HUD score={score} level={level} lines={lines} pb={topHighscores[0]?.score} />}
      next={<NextQueue next={hud.next} palette={palette} />}
      hold={<HoldBox hold={hud.hold} canHold={hud.canHold} palette={palette} />}
      status={<StatusToasts reward={reward} />}
      decoration={
        phase === 'start' ? (
          palette.highContrast ? (
            <StartArt palette={palette} />
          ) : (
            <Arrival motion={motion} selection={selection}>
              <StartArt palette={palette} />
            </Arrival>
          )
        ) : (
          <ComboLights reward={reward} animate={settings.animations && !palette.highContrast} />
        )
      }
    >
      <StartOverlay
        motion={motion}
        onSelect={setSelection}
        visible={phase === 'start'}
        onStart={() => setPhase('playing')}
        touch={touchControlsEnabled}
        onHighscoresChanged={refreshHighscores}
      />
      <PauseOverlay
        motion={motion}
        visible={phase === 'paused'}
        onResume={() => setPhase('playing')}
        onRestart={onRestart}
        onHighscoresChanged={refreshHighscores}
      />
      {phase === 'game-over' && result && (
        <GameOverOverlay
          result={result}
          motion={motion}
          contrast={!!palette.highContrast}
          onRestart={onRestart}
          onHome={onHome}
        />
      )}
    </GameLayout>
  );
}
