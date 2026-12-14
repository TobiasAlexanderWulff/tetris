import type { CSSProperties } from 'react';
import { Mark } from './menus/Pages';

/** Props for the labelled volume slider. */
export interface VolumeSliderProps {
  /** DOM id linking the label to its range input. */
  id: string;
  /** Visible label text. */
  label: string;
  /** Current volume in the normalized 0..1 range. */
  value: number;
  /** Called with the new normalized volume when the slider moves. */
  onChange: (value: number) => void;
}

/** Keep the accessible range control over a matching segmented, color-coded meter. */
export function VolumeSlider({ id, label, value, onChange }: VolumeSliderProps) {
  const pct = Math.round(value * 100);
  return (
    <div className="meter" data-track={id} style={{ '--value': pct + '%' } as CSSProperties}>
      <label htmlFor={id}>
        <Mark name={id === 'master' ? 'Sound' : id === 'music' ? 'Music' : 'SFX'} />
        {label}
      </label>
      <div className="track">
        <span aria-hidden="true" />
        <input
          type="range"
          min="0"
          max="1"
          step=".01"
          id={id}
          aria-valuetext={pct + '%'}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
      <output htmlFor={id} aria-hidden="true">
        {pct}
        <small>%</small>
      </output>
    </div>
  );
}
