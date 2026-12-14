import { DialogLayer } from './DialogLayer';
import { useSettings } from '../state/settings';
import { ACTIONS, ACTION_LABEL } from './bindings';
import { Pages } from './menus/Pages';
import { Lesson, Keycap } from './menus/Guide';
import type { Settings } from '../state/settings';
const lessons = [
  ['Clear a line', 'Fill a row from edge to edge to clear it. Every ten lines, the level goes up.'],
  [
    'Find your landing',
    'The outline shows where your piece will land. Hard Drop sends it straight there.',
  ],
  [
    'Save a piece',
    'Use Hold to keep a piece for later. Place your current piece before swapping again.',
  ],
];
/** Start with three actions and an example of each using the regular tile renderer. */
function Basics() {
  const { settings } = useSettings();
  return (
    <div className="lessons">
      {lessons.map(([title, text], i) => (
        <article key={title}>
          <Lesson id={i} theme={settings.theme} />
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
/** Follow current bindings, including multiple clockwise keys and inactive half turns. */
function Keys({ settings }: { settings: Settings }) {
  const labels: Record<string, string> = {
    RotateCW: 'Rotate right',
    RotateCCW: 'Rotate left',
    Rotate180: 'Rotate 180°',
  };
  return (
    <>
      <dl className="hotkeys">
        {[...ACTIONS, 'Pause' as const].map((action) => {
          const codes =
            action === 'Pause'
              ? ['Escape']
              : settings.bindings.filter((b) => b.action === action).map((b) => b.code);
          return (
            <div key={action}>
              <dt>{labels[action] || ACTION_LABEL[action]}</dt>
              <dd>
                {action === 'Rotate180' && !settings.allow180
                  ? 'Off'
                  : codes.length
                    ? codes.map((code) => <Keycap code={code} key={code} />)
                    : 'Unbound'}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="hint">
        Change keys in Settings → Input → Keyboard. The 180° turn works with J, L and T.
      </p>
    </>
  );
}
const touch = [
  ['Move', 'Drag left or right.'],
  ['Rotate', 'Tap the left half to turn left, the right half to turn right.'],
  ['Soft Drop', 'Drag down slowly and hold. Release to stop.'],
  ['Hard Drop', 'Flick down quickly.'],
  ['Hold', 'Flick up quickly.'],
  ['Pause', 'Tap the pause button.'],
];
const mouse = [
  ['Move', 'Move across the board.'],
  ['Rotate', 'Scroll up to turn left, down to turn right.'],
  ['Rotate 180°', 'Middle click when enabled.'],
  ['Soft Drop', 'Hold the right button.'],
  ['Hard Drop', 'Click the left button.'],
  ['Hold', 'Press both buttons together.'],
];
/** Pair short gesture descriptions with their visible outcomes and surface disabled inputs. */
function Gestures({ settings, screen }: { settings: Settings; screen: boolean }) {
  const off = screen ? settings.touchControlsMode === 'off' : !settings.mouseControls;
  return (
    <>
      {off && (
        <p className="hint disabled">
          {screen ? 'Touch' : 'Mouse'} controls are off. Enable them in Settings → Input → Mouse
          &amp; touch.
        </p>
      )}
      <dl className="moves">
        {(screen ? touch : mouse).map(([label, guide]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{guide}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
/** Match actual scoring, including streaks, individual dropped cells and active time. */
function Points() {
  return (
    <>
      <div className="values">
        {[100, 300, 500, 800].map((score, i) => (
          <div key={score}>
            <span aria-hidden="true">
              {Array.from({ length: i + 1 }, (_, j) => (
                <i key={j} />
              ))}
            </span>
            <b>
              {i + 1} {i ? 'lines' : 'line'}
            </b>
            <strong>{score}</strong>
          </div>
        ))}
      </div>
      <dl className="moves">
        <div>
          <dt>Combo</dt>
          <dd>Clear lines on consecutive pieces for a growing bonus of 50 points per step.</dd>
        </div>
        <div>
          <dt>Back to back</dt>
          <dd>
            Two four-line clears with no smaller clear between them give 1,200 points for the
            second.
          </dd>
        </div>
        <div>
          <dt>Drop</dt>
          <dd>Soft Drop earns 1 point per cell. Hard Drop earns 2.</dd>
        </div>
        <div>
          <dt>Ties</dt>
          <dd>Less active time wins. Pauses don’t count.</dd>
        </div>
      </dl>
    </>
  );
}
/** Open a read-only guide from either the title or the pause screen. */
export function HelpModal({ onClose }: { onClose: () => void }) {
  const { settings } = useSettings();
  return (
    <DialogLayer className="station" labelledBy="help-title" label="help" onDismiss={onClose}>
      <Pages title="Help" sections={['Basics', 'Keys', 'Touch', 'Mouse', 'Points']} exit={onClose}>
        {(key) => {
          if (key === 'Basics') return <Basics />;
          if (key === 'Keys') return <Keys settings={settings} />;
          if (key === 'Points') return <Points />;
          return <Gestures settings={settings} screen={key === 'Touch'} />;
        }}
      </Pages>
    </DialogLayer>
  );
}
