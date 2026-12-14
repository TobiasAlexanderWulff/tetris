import { useLayoutEffect, useRef, useState } from 'react';
import { watchTap } from './menus/watchTap';
import { useMenuSound } from '../audio/AudioProvider';
import { City } from '../renderer/arrival/City';
import type { HighscoreEntry, MaybeSubmitResult } from '../highscore';
import type { NewHighscoreEntry } from '../highscore/types';
import { DialogLayer } from './DialogLayer';
import { Frame, MenuList } from './menus/MenuList';
import { Summary, Standings } from './menus/Summary';
import '../styles/menus/pause.css';
import '../styles/menus/result.css';
import '../styles/menus/ranks.css';
import '../styles/menus/result-compact.css';

/** One immutable view of the last tick and the local table after the sole submission. */
export interface FinalResult extends MaybeSubmitResult {
  entry: NewHighscoreEntry;
  heights: readonly number[];
  top: readonly HighscoreEntry[];
  practice: boolean;
}

/** Keep the summary alive under Highscores. Neither view can submit a result. */
export function GameOverOverlay({
  result,
  onRestart,
  onHome,
  motion,
  contrast,
}: {
  result: FinalResult;
  onRestart: () => void;
  onHome: () => void;
  motion: boolean;
  contrast: boolean;
}) {
  const [page, setPage] = useState<'summary' | 'scores' | 'returned'>('summary');
  const list = page === 'scores';
  const ring = useMenuSound();
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => watchTap(panel.current!), [list]);
  /** Returning from the table restores the Highscores action and the fully lit city. */
  function back() {
    ring('open');
    setPage('returned');
  }
  /** Leave the finished session without starting the active clock. */
  function home() {
    ring('open');
    onHome();
  }
  return (
    <DialogLayer
      key={String(list)}
      className="intermission result-dialog"
      label={list ? 'highscores' : 'game-over'}
      labelledBy="finish-heading"
      onDismiss={list ? back : home}
    >
      <section ref={panel} className="result-screen" data-list={list} data-motion={motion}>
        <Frame />
        {!list && !contrast && (
          <City heights={result.heights} move={motion && page === 'summary'} />
        )}
        {list ? <Standings data={result} /> : <Summary data={result} />}
        <MenuList className="pause-list finish-actions">
          {list ? (
            <button type="button" data-initial-focus onClick={back}>
              Back
            </button>
          ) : (
            <>
              <button
                type="button"
                data-initial-focus={page === 'summary' || undefined}
                onClick={() => {
                  ring('start');
                  onRestart();
                }}
              >
                Play Again
              </button>
              <button
                type="button"
                data-initial-focus={page === 'returned' || undefined}
                onClick={() => {
                  ring('open');
                  setPage('scores');
                }}
              >
                Highscores
              </button>
              <button type="button" onClick={home}>
                Main Menu
              </button>
            </>
          )}
        </MenuList>
      </section>
    </DialogLayer>
  );
}
