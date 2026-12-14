import { useState, useRef, useLayoutEffect } from 'react';
import { Album } from './gallery/Album';
import { backgroundNames } from '../state/background';
import { useMenuSound } from '../audio/AudioProvider';
import { DialogLayer } from './DialogLayer';
import { useSettings, ARR_MAX_MS, ARR_MIN_MS, DAS_MAX_MS, DAS_MIN_MS } from '../state/settings';
import { HighscoreControls } from './HighscoreControls';
import { HighscoreTable } from './HighscoreTable';
import { getHighscores } from '../highscore';
import { ControlsPanel } from './ControlsPanel';
import { Mark, Pages } from './menus/Pages';
import { VolumeSlider } from './VolumeSlider';
import { Samples } from './menus/Guide';
import type { Settings } from '../state/settings';
import '../styles/settings.css';

/** Retain native controls, engine settings, import safeguards and the current pause boundary. */
export function SettingsModal({
  onClose,
  onHighscoresChanged,
}: {
  onClose: () => void;
  onHighscoresChanged?: () => void;
}) {
  const { settings, setSettings } = useSettings();
  const [gallery, setGallery] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const ring = useMenuSound();
  useLayoutEffect(() => {
    if (!gallery) trigger.current?.focus({ preventScroll: true });
  }, [gallery]);
  const pages = ['Sound', 'Display', 'Input', 'Scores'] as const;
  return (
    <DialogLayer
      className="station"
      labelledBy="settings-title"
      label="settings"
      onDismiss={onClose}
    >
      <Pages title="Settings" sections={pages} exit={onClose}>
        {(key) => {
          if (key === 'Sound')
            return (
              <>
                <div className="meters">
                  {(['master', 'music', 'sfx'] as const).map((id, i) => (
                    <VolumeSlider
                      key={id}
                      id={id}
                      label={['Master Volume', 'Music Volume', 'SFX Volume'][i]!}
                      value={settings.audio[id]}
                      onChange={(v) => setSettings({ audio: { ...settings.audio, [id]: v } })}
                    />
                  ))}
                </div>
                <div className="choices">
                  <label className="lever">
                    <span>Mute All</span>
                    <input
                      id="mute"
                      type="checkbox"
                      checked={settings.audio.muted}
                      onChange={(e) =>
                        setSettings({ audio: { ...settings.audio, muted: e.target.checked } })
                      }
                    />
                  </label>
                  <label className="lever">
                    <span>T &amp; O music motifs</span>
                    <input
                      type="checkbox"
                      checked={settings.pieceMotifs}
                      onChange={(e) => setSettings({ pieceMotifs: e.target.checked })}
                    />
                  </label>
                </div>
              </>
            );
          if (key === 'Display')
            return (
              <>
                <div className="setting">
                  <label htmlFor="theme">Theme</label>
                  <select
                    value={settings.theme}
                    id="theme"
                    onChange={(e) => setSettings({ theme: e.target.value as Settings['theme'] })}
                  >
                    <option value="default">Default</option>
                    <option value="dark">Dark</option>
                    <option value="high-contrast">High Contrast</option>
                    <option value="color-blind">Color-blind Friendly</option>
                  </select>
                </div>
                <button
                  ref={trigger}
                  className="look-switch place-toggle"
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={'Background, ' + backgroundNames[settings.background]}
                  onClick={() => {
                    ring('open');
                    setGallery(true);
                  }}
                >
                  <span>Background</span>
                  <strong>{backgroundNames[settings.background]}</strong>
                </button>
                <label className="lever">
                  <span>Animations</span>
                  <input
                    id="animations"
                    type="checkbox"
                    checked={settings.animations}
                    onChange={(e) => setSettings({ animations: e.target.checked })}
                  />
                </label>
                <Samples theme={settings.theme} />
              </>
            );
          if (key === 'Input') return <InputPage {...{ settings, setSettings }} />;
          if (key === 'Scores') return <Scores changed={onHighscoresChanged} />;
          return null;
        }}
      </Pages>
      {gallery && (
        <Album
          onClose={() => {
            ring('open');
            setGallery(false);
          }}
        />
      )}
    </DialogLayer>
  );
}
/** Refresh after import or confirmation without replacing the open score controls. */
function Scores({ changed }: { changed?: () => void }) {
  const [list, setList] = useState(() => getHighscores('marathon'));
  return (
    <>
      <HighscoreTable entries={list} />
      <HighscoreControls
        onChange={() => {
          setList(getHighscores('marathon'));
          changed?.();
        }}
      />
    </>
  );
}
/** The original input fields preserve their limits, key capture and conditional sensitivity rules. */
function InputPage({ settings, setSettings }: ReturnType<typeof useSettings>) {
  return (
    <div className="input-page">
      <details className="input-group">
        <summary>
          <Mark name="Keys" />
          Keyboard<small>Change the keys for moving, turning and dropping pieces.</small>
        </summary>
        <ControlsPanel />
      </details>
      <details className="input-group">
        <summary>
          <Mark name="Input" />
          Movement
          <small>
            Repeat after {settings.das} ms, then every {settings.arr} ms. 180° rotation{' '}
            {settings.allow180 ? 'on' : 'off'}.
          </small>
        </summary>
        <div className="setting">
          <div>
            <label htmlFor="das">DAS (ms)</label>
            <small id="das-help">Delay before a held direction repeats.</small>
          </div>
          <input
            id="das"
            aria-describedby="das-help"
            type="number"
            min={DAS_MIN_MS}
            max={DAS_MAX_MS}
            step={1}
            value={settings.das}
            onChange={(e) => setSettings({ das: clampInt(e.target.value, DAS_MIN_MS, DAS_MAX_MS) })}
          />
        </div>
        <div className="setting">
          <div>
            <label htmlFor="arr">ARR (ms)</label>
            <small id="arr-help">Time between repeated moves.</small>
          </div>
          <input
            id="arr"
            aria-describedby="arr-help"
            type="number"
            min={ARR_MIN_MS}
            max={ARR_MAX_MS}
            step={1}
            value={settings.arr}
            onChange={(e) => setSettings({ arr: clampInt(e.target.value, ARR_MIN_MS, ARR_MAX_MS) })}
          />
        </div>
        <div className="setting">
          <label htmlFor="allow180">Allow 180° Rotation</label>
          <input
            id="allow180"
            type="checkbox"
            checked={settings.allow180}
            onChange={(e) => setSettings({ allow180: e.target.checked })}
          />
        </div>
      </details>
      <details className="input-group">
        <summary>
          <Mark name="Mouse" />
          Mouse &amp; touch
          <small>
            Mouse {settings.mouseControls ? 'on' : 'off'} · Touch {settings.touchControlsMode}
          </small>
        </summary>
        <div className="setting">
          <label htmlFor="mouseControls">Enable Mouse Controls</label>
          <input
            id="mouseControls"
            type="checkbox"
            checked={settings.mouseControls}
            onChange={(e) => setSettings({ mouseControls: e.target.checked })}
          />
        </div>
        {settings.mouseControls ? (
          <>
            <div className="setting">
              <label htmlFor="mouseAutoSens">Auto Mouse Sensitivity</label>
              <input
                id="mouseAutoSens"
                type="checkbox"
                checked={settings.mouseSensitivityPxPerCell === 'auto'}
                onChange={(e) =>
                  setSettings({
                    mouseSensitivityPxPerCell: e.target.checked
                      ? 'auto'
                      : Math.max(
                          8,
                          typeof settings.mouseSensitivityPxPerCell === 'number'
                            ? settings.mouseSensitivityPxPerCell
                            : 24,
                        ),
                  })
                }
              />
            </div>
            {settings.mouseSensitivityPxPerCell !== 'auto' ? (
              <div className="setting">
                <label htmlFor="mouseSens">Mouse Sensitivity (px/cell)</label>
                <input
                  id="mouseSens"
                  type="number"
                  min={4}
                  max={128}
                  step={1}
                  value={
                    typeof settings.mouseSensitivityPxPerCell === 'number'
                      ? settings.mouseSensitivityPxPerCell
                      : 24
                  }
                  onChange={(e) =>
                    setSettings({ mouseSensitivityPxPerCell: clampInt(e.target.value, 4, 128) })
                  }
                />
              </div>
            ) : null}
          </>
        ) : null}
        <div className="setting">
          <label htmlFor="touchControlsMode">Touch Controls</label>
          <select
            id="touchControlsMode"
            value={settings.touchControlsMode}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
              setSettings({
                touchControlsMode: event.target.value as 'auto' | 'on' | 'off',
              })
            }
          >
            <option value="auto">Auto</option>
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </div>
      </details>
    </div>
  );
}

/** Clamp a numeric setting to its supported range. */
function clampInt(val: string, min: number, max: number): number {
  const n = Math.floor(Number(val));
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}
