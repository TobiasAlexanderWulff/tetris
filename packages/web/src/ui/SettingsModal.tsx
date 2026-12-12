import '../styles/settings.css';
import React from 'react';
import { useSettings, ARR_MAX_MS, ARR_MIN_MS, DAS_MAX_MS, DAS_MIN_MS } from '../state/settings';
import { HighscoreControls } from './HighscoreControls';
import { GameDialog } from './GameDialog';
import { ControlsPanel } from './ControlsPanel';
import { VolumeSlider } from './VolumeSlider';

/**
 * SettingsModal presents gameplay, audio, and control options.
 * Handles Escape to close itself without affecting underlying pause state.
 *
 * Responsive behavior: the panel is width/height constrained and the
 * main content becomes scrollable on short viewports while the action
 * row remains visible.
 */
export function SettingsModal({
  onClose,
  onHighscoresChanged,
}: {
  onClose: () => void;
  onHighscoresChanged?: () => void;
}): JSX.Element {
  const { settings, setSettings } = useSettings();
  return (
    <GameDialog
      name="settings"
      title="Settings"
      width={900}
      onDismiss={onClose}
      actions={
        <button
          type="button"
          className="overlay-action"
          onClick={onClose}
          aria-label="close-settings"
        >
          Close
        </button>
      }
    >
      <div className="settings-groups">
        <section>
          <ControlsPanel />
          <h3>Movement</h3>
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
              onChange={(e) =>
                setSettings({ das: clampInt(e.target.value, DAS_MIN_MS, DAS_MAX_MS) })
              }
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
              onChange={(e) =>
                setSettings({ arr: clampInt(e.target.value, ARR_MIN_MS, ARR_MAX_MS) })
              }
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
        </section>
        <section>
          <h3>Mouse &amp; touch</h3>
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
          <h3>Display</h3>
          <div className="setting">
            <label htmlFor="theme">Theme</label>
            <select
              id="theme"
              value={settings.theme}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSettings({
                  theme: e.target.value as 'default' | 'dark' | 'high-contrast' | 'color-blind',
                })
              }
            >
              <option value="default">Default</option>
              <option value="dark">Dark</option>
              <option value="high-contrast">High Contrast</option>
              <option value="color-blind">Color‑blind Friendly</option>
            </select>
          </div>
          <div className="setting">
            <label htmlFor="animations">Animations</label>
            <input
              id="animations"
              type="checkbox"
              checked={settings.animations}
              onChange={(e) => setSettings({ animations: e.target.checked })}
            />
          </div>
          <h3>Sound</h3>
          <VolumeSlider
            id="master"
            label="Master Volume"
            value={settings.audio.master}
            onChange={(master) => setSettings({ audio: { ...settings.audio, master } })}
          />
          <VolumeSlider
            id="music"
            label="Music Volume"
            value={settings.audio.music}
            onChange={(music) => setSettings({ audio: { ...settings.audio, music } })}
          />
          <VolumeSlider
            id="sfx"
            label="SFX Volume"
            value={settings.audio.sfx}
            onChange={(sfx) => setSettings({ audio: { ...settings.audio, sfx } })}
          />
          <div className="setting">
            <label htmlFor="mute">Mute All</label>
            <input
              id="mute"
              type="checkbox"
              checked={settings.audio.muted}
              onChange={(e) =>
                setSettings({ audio: { ...settings.audio, muted: e.target.checked } })
              }
            />
          </div>
          <HighscoreControls onChange={onHighscoresChanged} />
        </section>
      </div>
    </GameDialog>
  );
}

/** Clamp a numeric setting to its supported range. */
function clampInt(val: string, min: number, max: number): number {
  const n = Math.floor(Number(val));
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}
