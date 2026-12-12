import { useLayoutEffect, useRef, useState } from 'react';
import { previewHighscores } from '../highscore';
import type { ImportPreview, ImportStrategy } from '../highscore/transfer';

/** Collect JSON, preview both outcomes, then require a separate replacement decision. */
export function HighscoreImport({
  onCancel,
  onFinish,
}: {
  onCancel: () => void;
  onFinish: (text: string, error?: boolean) => void;
}): JSX.Element {
  const [json, setJson] = useState('');
  const [preview, setPreview] = useState<ImportPreview>();
  const [confirming, setConfirming] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  // Avoid carrying keyboard activation from Preview onto a write action.
  useLayoutEffect(() => {
    if (preview?.ok) title.current?.focus();
  }, [preview, confirming]);

  /** Apply only the reviewed data. Never present an unsuccessful write as a saved score. */
  function save(strategy: ImportStrategy) {
    if (!preview?.ok || (strategy === 'replace' && !confirming)) return;
    const result = preview.apply(strategy);
    if (!result.ok) onFinish(result.errors.join(' '), true);
    else onFinish(strategy === 'merge' ? 'Highscores merged.' : 'Selected lists replaced.');
  }

  if (!preview?.ok) {
    return (
      <>
        <h3 id="highscores-title">Import highscores</h3>
        <label htmlFor="highscores-json">Paste highscores JSON</label>
        <textarea
          id="highscores-json"
          rows={6}
          value={json}
          spellCheck={false}
          onChange={(event) => {
            setJson(event.target.value);
            setPreview(undefined);
          }}
        />
        {preview && <p role="alert">{preview.errors.join(' ')}</p>}
        <div className="highscores-actions">
          <button
            type="button"
            className="primary"
            disabled={!json.trim()}
            onClick={() => setPreview(previewHighscores(json))}
          >
            Preview
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h3 id="highscores-title" ref={title} tabIndex={-1}>
        {confirming ? 'Replace saved highscores?' : 'Review import'}
      </h3>
      <p>
        {confirming
          ? 'All existing scores in the listed modes will be overwritten. This cannot be undone.'
          : 'Merge keeps the best scores from both lists. Other modes stay unchanged.'}
      </p>
      <ul>
        {preview.modes.map(({ mode, current, incoming, merge, replace }) => (
          <li key={mode}>
            <strong>{mode}</strong> · {current} saved · {incoming} incoming
            <div>
              {confirming
                ? `${replace} after replacement`
                : `${merge} after merge · ${replace} after replacement`}
            </div>
            {!incoming && (
              <strong className="warning">Empty list. Replacing will clear this mode.</strong>
            )}
          </li>
        ))}
      </ul>
      <div className="highscores-actions" key={confirming ? 'confirm' : 'review'}>
        {confirming ? (
          <>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="danger" onClick={() => save('replace')}>
              Confirm replacement
            </button>
          </>
        ) : (
          <>
            <button type="button" className="primary" onClick={() => save('merge')}>
              Merge
            </button>
            <button type="button" onClick={() => setConfirming(true)}>
              Replace…
            </button>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </>
        )}
      </div>
    </>
  );
}
