import { useLayoutEffect, useRef, useState } from 'react';
import { clearHighscores, exportHighscores } from '../highscore';
import { HighscoreImport } from './HighscoreImport';
import { DialogLayer } from './DialogLayer';
import '../styles/highscores.css';

/** Actions that require a decision or a manual copy. */
type Panel = 'import' | 'clear' | 'manual';

/** Manage local scores without letting keystrokes reach the paused game. */
export function HighscoreControls({ onChange }: { onChange?: () => void }): JSX.Element {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [copying, setCopying] = useState(false);
  const [backup, setBackup] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const message = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (!panel && !copying) {
      trigger.current?.focus();
      trigger.current = null;
      message.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [panel, copying, notice]);

  /** Remember the initiating control even when a native dialog is unmounted. */
  function start(button: HTMLButtonElement, action: 'import' | 'clear' | 'export') {
    trigger.current = button;
    setNotice(undefined);
    if (action === 'export') void copy();
    else setPanel(action);
  }

  /** Dismiss a pending action without committing changes. */
  function cancel() {
    setPanel(null);
    setBackup('');
  }

  /** Refresh the HUD from storage even if a partial failure was reported. */
  function finish(text: string, error = false) {
    cancel();
    setNotice({ text, error });
    onChange?.();
  }

  /** Await clipboard permission and retain the actual export for manual copying. */
  async function copy() {
    let json: string;
    try {
      json = exportHighscores();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Export failed.', error: true });
      return;
    }
    setCopying(true);
    try {
      await navigator.clipboard.writeText(json);
      setNotice({ text: 'Highscores copied to clipboard.' });
    } catch {
      setBackup(json);
      setPanel('manual');
    } finally {
      setCopying(false);
    }
  }

  /** Delete only after the separate confirmation action. */
  function clear() {
    const result = clearHighscores();
    if (result.ok) finish('All highscores cleared.');
    else finish(result.error, true);
  }

  return (
    <section className="highscores" aria-label="Highscores">
      <h3>Highscores</h3>
      <div className="highscores-actions">
        <button
          type="button"
          aria-label="export-highscores"
          disabled={copying}
          onClick={(event) => start(event.currentTarget, 'export')}
        >
          {copying ? 'Copying…' : 'Export (copy)'}
        </button>
        <button
          type="button"
          aria-label="import-highscores"
          disabled={copying}
          onClick={(event) => start(event.currentTarget, 'import')}
        >
          Import
        </button>
        <button
          type="button"
          aria-label="clear-highscores"
          className="danger"
          disabled={copying}
          onClick={(event) => start(event.currentTarget, 'clear')}
        >
          Clear All
        </button>
      </div>
      {notice && (
        <p ref={message} role={notice.error ? 'alert' : 'status'}>
          {notice.text}
        </p>
      )}
      {panel && (
        <DialogLayer labelledBy="highscores-title" onDismiss={cancel}>
          {panel === 'import' && <HighscoreImport onCancel={cancel} onFinish={finish} />}
          {panel === 'clear' && (
            <>
              <h3 id="highscores-title">Clear all highscores?</h3>
              <p>This permanently deletes saved scores for every mode.</p>
              <div className="highscores-actions">
                <button type="button" onClick={cancel}>
                  Cancel
                </button>
                <button type="button" className="danger" onClick={clear}>
                  Confirm deletion
                </button>
              </div>
            </>
          )}
          {panel === 'manual' && (
            <>
              <h3 id="highscores-title">Copy highscores manually</h3>
              <p>Clipboard unavailable. Select and copy the JSON below.</p>
              <textarea
                aria-label="Highscores JSON"
                readOnly
                rows={6}
                value={backup}
                onFocus={(event) => event.target.select()}
              />
              <div className="highscores-actions">
                <button type="button" onClick={cancel}>
                  Done
                </button>
              </div>
            </>
          )}
        </DialogLayer>
      )}
    </section>
  );
}
