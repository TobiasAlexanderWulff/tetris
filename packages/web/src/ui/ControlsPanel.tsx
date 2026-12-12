import React from 'react';
import type { InputAction } from '../input/types';
import { useSettings } from '../state/settings';
import { updateBindings } from '../input/updateBindings';

import { ACTIONS, ACTION_LABEL, keysFor } from './bindings';

/** Modifier keys can be assigned on release, leaving shortcuts such as Shift+Tab usable. */
function isModifier(code: string): boolean {
  return /^(Shift|Control|Alt|Meta)(Left|Right)$/.test(code);
}

/** Assign a unique key to one action at a time, scoped to the focused button. */
export function ControlsPanel(): JSX.Element {
  const { settings, setSettings } = useSettings();
  const [capturing, setCapturing] = React.useState<InputAction | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  /** Listen only on the active button. Losing focus or leaving settings cancels capture. */
  function capture(event: React.KeyboardEvent<HTMLButtonElement>, action: InputAction) {
    if (capturing !== action) return;
    const trigger = isModifier(event.code) ? 'keyup' : 'keydown';
    if (event.type !== trigger) return;
    if (event.key === 'Tab' || event.code === 'Tab') {
      setCapturing(null);
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    setCapturing(null);
    if (event.key === 'Escape' || event.code === 'Escape') return;
    if (!event.code || event.code === 'Unidentified') {
      setError('Unsupported key. Try another.');
      return;
    }
    setSettings({ bindings: updateBindings(settings.bindings, action, event.code) });
  }

  return (
    <div role="group" aria-labelledby="controls-heading" className="controls-bindings">
      <h3 id="controls-heading">Controls</h3>
      <div className="controls-binding-row controls-binding-row--header">
        <span>Action</span>
        <span>Binding</span>
      </div>
      {ACTIONS.map((action) => (
        <div className="controls-binding-row" key={action}>
          <span>{ACTION_LABEL[action]}</span>
          <kbd aria-live="polite">
            {capturing === action ? 'Press key…' : keysFor(settings.bindings, action)}
          </kbd>
          <button
            type="button"
            aria-label={`${capturing === action ? 'Cancel rebind' : 'Rebind'} ${ACTION_LABEL[action]}`}
            aria-pressed={capturing === action}
            onClick={(event) => {
              event.currentTarget.focus();
              setError(null);
              setCapturing(capturing === action ? null : action);
            }}
            onKeyDown={(event) => capture(event, action)}
            onKeyUp={(event) => capture(event, action)}
            onBlur={() => {
              if (capturing === action) setCapturing(null);
            }}
          >
            {capturing === action ? 'Cancel' : 'Rebind'}
          </button>
        </div>
      ))}
      {error && <div role="alert">{error}</div>}
      <small>Press Escape to cancel rebinding.</small>
    </div>
  );
}
