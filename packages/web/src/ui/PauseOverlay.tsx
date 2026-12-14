import { useState } from 'react';
import { DialogLayer } from './DialogLayer';
import { MenuList, Frame } from './menus/MenuList';
import { useMenuSound } from '../audio/AudioProvider';
import '../styles/menus/pause.css';

import { HelpModal } from './HelpModal';
import { SettingsModal } from './SettingsModal';

/** Each child page corresponds to the pause action that opens it. */
type PauseAction = 'settings' | 'help' | 'restart';

/** The menu remembers where to return focus when leaving a child page. */
type PauseView = { page: 'menu'; focus: PauseAction | 'resume' } | { page: PauseAction };

/** Callbacks for the boundary between the paused menu and the current game. */
interface PauseActions {
  motion?: boolean;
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
function PauseMenu({
  motion = false,
  onResume,
  onRestart,
  onHighscoresChanged,
}: PauseActions): JSX.Element {
  const ring = useMenuSound();
  const [view, setView] = useState<PauseView>({ page: 'menu', focus: 'resume' });

  /** Restore the invoking option after closing a child dialog. */
  function back() {
    ring('open');
    if (view.page !== 'menu') setView({ page: 'menu', focus: view.page });
  }
  if (view.page === 'settings')
    return <SettingsModal onClose={back} onHighscoresChanged={onHighscoresChanged} />;
  if (view.page === 'help') return <HelpModal onClose={back} />;
  const confirm = view.page === 'restart';
  const name = confirm ? 'confirm-restart' : 'pause-overlay';
  /** Resume on the original board, keeping the music clock intact. */
  function resume() {
    ring('open');
    onResume?.();
  }
  return (
    <DialogLayer
      key={name}
      className="intermission"
      label={name}
      labelledBy={name + '-heading'}
      onDismiss={confirm ? back : resume}
    >
      <section className="pause-card" data-motion={motion} data-confirm={confirm}>
        <Frame />
        <PauseMark />
        <h2 id={name + '-heading'}>{confirm ? 'Restart?' : 'Paused'}</h2>
        {confirm && <p>Your current game and score will be lost.</p>}
        <MenuList className="pause-list" label="pause-content">
          {view.page === 'menu' ? (
            <>
              <button
                type="button"
                aria-label="resume"
                data-initial-focus={view.focus === 'resume' || undefined}
                onClick={resume}
              >
                Resume
              </button>
              {(['settings', 'help', 'restart'] as const).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={page === 'restart' ? 'danger' : ''}
                  aria-label={page === 'restart' ? 'restart' : 'open-' + page}
                  data-initial-focus={view.focus === page || undefined}
                  onClick={() => {
                    ring('open');
                    setView({ page });
                  }}
                >
                  {page[0]!.toUpperCase() + page.slice(1)}
                </button>
              ))}
            </>
          ) : (
            <>
              <button type="button" data-initial-focus onClick={back}>
                Cancel
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => {
                  ring('start');
                  onRestart();
                }}
              >
                Confirm restart
              </button>
            </>
          )}
        </MenuList>
      </section>
    </DialogLayer>
  );
}
/** Two amber, pixel-cut bars with the same upper-left light as the satin pieces. */
function PauseMark() {
  return (
    <svg className="pause-mark" aria-hidden="true" viewBox="0 0 26 26" shapeRendering="crispEdges">
      {[0, 16].map((x) => (
        <g key={x} transform={'translate(' + x + ' 0)'}>
          <path fill="#a24b12" d="M1 1h8v1h1v22H9v2H1v-1H0V2h1z" />
          <path fill="#f58810" d="M0 1h10v22H9v1H1v-1H0z" />
          <path fill="#ffc222" d="M1 2h8v19H8v1H2v1H1z" />
          <path fill="#ffdb4a" d="M0 2h2v19H1v1H0z" />
          <path fill="#d87208" d="M9 3h1v20H9zM2 22h6v1h1v1H1v-1h1z" />
          <path fill="#ffe490" d="M0 1h9v2H3v1H1v1H0z" />
          <path fill="#fff5ce" d="M1 0h8v2H1zM0 3h2v2H0z" />
        </g>
      ))}
    </svg>
  );
}
