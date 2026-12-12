import { type KeyboardEvent, useState } from 'react';
import { DialogLayer } from './DialogLayer';
import { SettingsModal } from './SettingsModal';
import { HelpModal } from './HelpModal';
import { Icon } from './Icon';
import { StartTitle } from './StartArt';
import { TouchOnboarding, useTouchHint } from './TouchOnboarding';
import '../styles/start.css';

/** Actions available before starting the game clock. */
interface StartProps {
  onStart: () => void;
  touch?: boolean;
  onHighscoresChanged?: () => void;
}

/** Mount the menu only while the host is waiting for its first start. */
export function StartOverlay({
  visible,
  ...props
}: StartProps & { visible: boolean }): JSX.Element | null {
  return visible ? <StartMenu {...props} /> : null;
}

/** Keep all start shortcuts local to the front page and return focus to the last menu action. */
function StartMenu({ onStart, touch = false, onHighscoresChanged }: StartProps): JSX.Element {
  const [page, setPage] = useState<'home' | 'help' | 'settings'>('home');
  const [focus, setFocus] = useState<'start' | 'help' | 'settings'>('start');
  const hint = useTouchHint(touch);

  /** A single gesture acknowledges the optional primer and starts the clock. */
  function begin() {
    hint.acknowledge();
    onStart();
  }

  /** Handle only the focused start button, before the gameplay listener can see the same key. */
  function shortcut(event: KeyboardEvent<HTMLButtonElement>) {
    if (!['Enter', 'Space'].includes(event.code) && !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (
      event.repeat ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    begin();
  }

  if (page !== 'home') {
    /** Restore the menu without starting a round. */
    const back = () => {
      setFocus(page);
      setPage('home');
    };
    return page === 'settings' ? (
      <SettingsModal onClose={back} onHighscoresChanged={onHighscoresChanged} />
    ) : (
      <HelpModal onClose={back} />
    );
  }

  return (
    <DialogLayer className="start-dialog" label="start-overlay">
      <div className="start-menu">
        <div className="start-mode">Marathon</div>
        <StartTitle />
        {hint.show && <TouchOnboarding />}
        <button
          className="start-prompt overlay-action overlay-action--primary"
          type="button"
          aria-label="Start game"
          data-initial-focus={focus === 'start' || undefined}
          onKeyDown={shortcut}
          onClick={begin}
        >
          <Icon name="play" />
          Start game
        </button>
        <div className="start-links">
          <button
            type="button"
            data-initial-focus={focus === 'settings' || undefined}
            onClick={() => setPage('settings')}
          >
            <Icon name="settings" />
            Settings
          </button>
          <button
            type="button"
            data-initial-focus={focus === 'help' || undefined}
            onClick={() => setPage('help')}
          >
            <Icon name="help" />
            Help
          </button>
        </div>
      </div>
    </DialogLayer>
  );
}
