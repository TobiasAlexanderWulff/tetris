import '../styles/settings.css';
import { useSettings } from '../state/settings';
import { ACTIONS, ACTION_LABEL, keysFor } from './bindings';
import { GameDialog } from './GameDialog';

/** Show the current assignments and explain the gestures available on the board. */
export function HelpModal({ onClose }: { onClose: () => void }): JSX.Element {
  const { settings } = useSettings();
  return (
    <GameDialog
      name="help"
      title="Help"
      width={640}
      onDismiss={onClose}
      scrollableByKeyboard
      actions={
        <button type="button" className="overlay-action" onClick={onClose} aria-label="close-help">
          Close
        </button>
      }
    >
      <div className="game-help">
        <h3>Controls</h3>
        <p>
          Fill a row to clear it. Use Hold to save a piece for later. The outline shows where a Hard
          Drop will land.
        </p>
        <dl className="help-control-grid">
          {ACTIONS.map((action) => (
            <div key={action}>
              <dt>{ACTION_LABEL[action]}</dt>
              <dd>
                {action === 'Rotate180' && !settings.allow180
                  ? 'Off'
                  : keysFor(settings.bindings, action)}
              </dd>
            </div>
          ))}
          <div>
            <dt>Pause or resume</dt>
            <dd>Escape</dd>
          </div>
        </dl>
        <p>
          CW means clockwise. CCW means counterclockwise. When enabled, 180° rotation applies to J,
          L and T.
        </p>
        <h3>Touch Controls</h3>
        <dl className="help-control-grid">
          <div>
            <dt>Move</dt>
            <dd>Drag horizontally</dd>
          </div>
          <div>
            <dt>Rotate</dt>
            <dd>Tap the left board half for CCW or right half for CW</dd>
          </div>
          <div>
            <dt>Soft Drop</dt>
            <dd>Drag down slowly and hold. Release to stop.</dd>
          </div>
          <div>
            <dt>Hard Drop</dt>
            <dd>Flick down quickly</dd>
          </div>
          <div>
            <dt>Hold</dt>
            <dd>Flick up quickly</dd>
          </div>
          <div>
            <dt>Pause</dt>
            <dd>Tap the pause button</dd>
          </div>
        </dl>
        <h3>Mouse Controls</h3>
        {!settings.mouseControls && <p>Enable Mouse Controls in Settings to use these actions.</p>}
        <dl className="help-control-grid">
          <div>
            <dt>Move</dt>
            <dd>Move horizontally over the board</dd>
          </div>
          <div>
            <dt>Rotate</dt>
            <dd>Wheel up for CCW or down for CW</dd>
          </div>
          <div>
            <dt>Rotate 180°</dt>
            <dd>Middle click when enabled</dd>
          </div>
          <div>
            <dt>Soft Drop</dt>
            <dd>Hold the right button</dd>
          </div>
          <div>
            <dt>Hard Drop</dt>
            <dd>Left click</dd>
          </div>
          <div>
            <dt>Hold</dt>
            <dd>Press both buttons together</dd>
          </div>
        </dl>
        <h3>Scoring Basics</h3>
        <p>
          Clearing one, two, three or four lines earns 100, 300, 500 or 800 base points. Consecutive
          four-line clears and combos add bonuses. Each cell earns one extra point on a Soft Drop
          and two on a Hard Drop. When scores tie, the faster run ranks higher. New runs count only
          active play time and exclude pauses.
        </p>
      </div>
    </GameDialog>
  );
}
