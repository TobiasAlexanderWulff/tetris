import { type KeyboardEvent, useState } from 'react';
import { DialogLayer } from './DialogLayer';
import { SettingsModal } from './SettingsModal';
import { HelpModal } from './HelpModal';
import { MenuList } from './menus/MenuList';
import { useMenuSound } from '../audio/AudioProvider';
import { StartTitle } from './StartArt';
import { TouchOnboarding, useTouchHint } from './TouchOnboarding';
import '../styles/menus/start.css';
import '../styles/menus/start-compact.css';

/** Actions available before starting the game clock. */
interface StartProps {
  onStart: () => void;
  touch?: boolean;
  motion?: boolean;
  onSelect?: (i: number) => void;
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
function StartMenu({
  onStart,
  touch = false,
  onHighscoresChanged,
  motion = false,
  onSelect,
}: StartProps): JSX.Element {
  const [page, setPage] = useState<'home' | 'help' | 'settings'>('home');
  const [focus, setFocus] = useState<'start' | 'help' | 'settings'>('start');
  const ring = useMenuSound();
  const hint = useTouchHint(touch);

  /** A single gesture acknowledges the optional primer and starts the clock. */
  function begin() {
    ring('start');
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
      ring('open');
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
    <DialogLayer className="arrival" label="start-overlay">
      <div className="landing" data-motion={motion}>
        <header className="marquee">
          <div className="marathon">Marathon</div>
          <StartTitle />
        </header>
        {hint.show && <TouchOnboarding />}
        <MenuList onSelect={onSelect} className="launch-options">
          <button
            className="launch"
            type="button"
            aria-label="Start game"
            data-initial-focus={focus === 'start' || undefined}
            onKeyDown={shortcut}
            onClick={begin}
          >
            Start game
          </button>

          <button
            type="button"
            data-initial-focus={focus === 'settings' || undefined}
            onClick={() => {
              ring('open');
              setPage('settings');
            }}
          >
            Settings
          </button>
          <button
            type="button"
            data-initial-focus={focus === 'help' || undefined}
            onClick={() => {
              ring('open');
              setPage('help');
            }}
          >
            Help
          </button>
        </MenuList>
      </div>
    </DialogLayer>
  );
}
