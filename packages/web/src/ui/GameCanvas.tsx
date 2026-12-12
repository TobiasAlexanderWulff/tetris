import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioProvider, useAudio } from '../audio/AudioProvider';
import { audioEventHandler } from '../audio/events';
import { createGameSession, type GameSession, type HudState } from '../game/GameSession';
import { getHighscores, maybeSubmit, type MaybeSubmitResult } from '../highscore';
import { getPalette } from '../renderer/colors';
import { SettingsProvider, useSettings } from '../state/settings';
import { GameLayout } from './GameLayout';
import { GameOverOverlay } from './GameOverOverlay';
import { HoldBox } from './HoldBox';
import { HUD } from './HUD';
import { NextQueue } from './NextQueue';
import { PauseOverlay } from './PauseOverlay';
import { StartArt } from './StartArt';
import { StartOverlay } from './StartOverlay';
import { StatusToasts, useLineClear } from './StatusToasts';
import { useTouchControlsEnabled } from './useTouchControlsEnabled';

/** Only the playing phase accepts gameplay input and counts toward the result. */
type GamePhase = 'start' | 'playing' | 'paused' | 'game-over';

/** Replace the complete round on restart while retaining player settings and audio. */
export function GameCanvas(): JSX.Element {
  const [round, setRound] = useState(0);
  return (
    <SettingsProvider>
      <AudioProvider>
        <GameRound key={round} autoStart={round > 0} onRestart={() => setRound((id) => id + 1)} />
      </AudioProvider>
    </SettingsProvider>
  );
}

/** Connect the session to menus, score storage and the visible board for a single round. */
function GameRound({
  autoStart,
  onRestart,
}: {
  autoStart: boolean;
  onRestart: () => void;
}): JSX.Element {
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
  const [submission, setSubmission] = useState<MaybeSubmitResult>();
  const [topHighscores, setTopHighscores] = useState(() => getHighscores('marathon'));
  const { clear, setClear } = useLineClear();
  const audio = useAudio();
  const { settings } = useSettings();
  const touchControlsEnabled = useTouchControlsEnabled(settings.touchControlsMode);
  const palette = useMemo(() => getPalette(settings.theme), [settings.theme]);

  /** Reload the local table after an import, reset or completed game. */
  function refreshHighscores() {
    setTopHighscores(getHighscores('marathon'));
  }

  useEffect(() => {
    const session = createGameSession(canvasRef.current!, {
      onHud: setHud,
      onAudio: audioEventHandler(audio),
      onClear: setClear,
      /** The session has stopped the clock and captured the last tick before this callback. */
      onFinish(entry) {
        setSubmission(maybeSubmit(entry));
        refreshHighscores();
        setPhase('game-over');
      },
    });
    sessionRef.current = session;
    return () => {
      session.dispose();
      sessionRef.current = null;
    };
  }, [audio, setClear]);

  useEffect(() => {
    sessionRef.current?.configure(settings, touchControlsEnabled, palette);
  }, [settings, touchControlsEnabled, palette]);

  useEffect(() => {
    sessionRef.current?.setPlaying(playing);
    if (playing) canvasRef.current?.focus({ preventScroll: true });
    if (playing) audio.crossfade('theme_main', 0.8);
    else audio.crossfade('menu_ambient', 0.6);
  }, [audio, playing]);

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
      canvasRef={canvasRef}
      touchControlsEnabled={touchControlsEnabled}
      pauseDisabled={!playing}
      onPause={() => setPhase('paused')}
      hud={<HUD score={score} level={level} lines={lines} pb={topHighscores[0]?.score} />}
      next={<NextQueue next={hud.next} palette={palette} />}
      hold={<HoldBox hold={hud.hold} canHold={hud.canHold} palette={palette} />}
      status={<StatusToasts clear={clear} />}
      decoration={phase === 'start' && <StartArt palette={palette} />}
    >
      <StartOverlay
        visible={phase === 'start'}
        onStart={() => setPhase('playing')}
        touch={touchControlsEnabled}
        onHighscoresChanged={refreshHighscores}
      />
      <PauseOverlay
        visible={phase === 'paused'}
        onResume={() => setPhase('playing')}
        onRestart={onRestart}
        onHighscoresChanged={refreshHighscores}
      />
      <GameOverOverlay
        visible={phase === 'game-over'}
        score={score}
        level={level}
        lines={lines}
        scoreError={submission?.error}
        entryId={submission?.entryId}
        personalBest={submission?.personalBest}
        rank={submission?.rank}
        top={topHighscores}
        onRestart={onRestart}
      />
    </GameLayout>
  );
}
