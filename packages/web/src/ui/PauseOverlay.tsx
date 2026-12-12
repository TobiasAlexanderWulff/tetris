import { useState } from 'react';
import { Icon } from './Icon';
import { GameDialog } from './GameDialog';
import { HelpModal } from './HelpModal';
import { SettingsModal } from './SettingsModal';

/** Each child page corresponds to the pause action that opens it. */
type PauseAction = 'settings' | 'help' | 'restart';

/** The menu remembers where to return focus when leaving a child page. */
type PauseView = { page: 'menu'; focus: PauseAction | 'resume' } | { page: PauseAction };

/** Callbacks for the boundary between the paused menu and the current game. */
interface PauseActions {
  onResume?: () => void;
  onRestart: () => void;
  onHighscoresChanged?: () => void;
}

/** Unmount the entire menu tree on resume, restart or game over. */
export function PauseOverlay({
  visible,
  ...actions
}: PauseActions & { visible: boolean }): JSX.Element | null {
  return visible ? <PauseMenu {...actions} /> : null;
}

/** Mount exactly one pause page, keeping the host paused through all local transitions. */
function PauseMenu({ onResume, onRestart, onHighscoresChanged }: PauseActions): JSX.Element {
  const [view, setView] = useState<PauseView>({ page: 'menu', focus: 'resume' });

  if (view.page !== 'menu') {
    const focus = view.page;
    /** Return to the action that opened this page without resuming gameplay. */
    const back = () => setView({ page: 'menu', focus });

    if (view.page === 'settings') {
      return <SettingsModal onClose={back} onHighscoresChanged={onHighscoresChanged} />;
    }
    if (view.page === 'help') return <HelpModal onClose={back} />;
    return (
      <GameDialog
        name="confirm-restart"
        title="Restart game?"
        width={420}
        onDismiss={back}
        actions={
          <>
            <button type="button" className="overlay-action" onClick={back}>
              Cancel
            </button>
            <button
              type="button"
              className="overlay-action overlay-action--danger"
              onClick={onRestart}
            >
              Confirm restart
            </button>
          </>
        }
      >
        Your current game and score will be lost.
      </GameDialog>
    );
  }

  return (
    <GameDialog name="pause-overlay" title="Paused" width={360} onDismiss={onResume}>
      <div className="pause-menu">
        <button
          type="button"
          className="overlay-action overlay-action--primary"
          aria-label="resume"
          data-initial-focus={view.focus === 'resume' || undefined}
          onClick={onResume}
        >
          <Icon name="play" />
          Resume
        </button>
        <button
          type="button"
          className="overlay-action"
          aria-label="open-settings"
          data-initial-focus={view.focus === 'settings' || undefined}
          onClick={() => setView({ page: 'settings' })}
        >
          <Icon name="settings" />
          Settings
        </button>
        <button
          type="button"
          className="overlay-action"
          aria-label="open-help"
          data-initial-focus={view.focus === 'help' || undefined}
          onClick={() => setView({ page: 'help' })}
        >
          <Icon name="help" />
          Help
        </button>
        <button
          type="button"
          className="overlay-action pause-restart"
          aria-label="restart"
          data-initial-focus={view.focus === 'restart' || undefined}
          onClick={() => setView({ page: 'restart' })}
        >
          <Icon name="restart" />
          Restart
        </button>
      </div>
    </GameDialog>
  );
}
