import { useEffect, useState } from 'react';
import { comboStep, type Placement } from '../game/Placement';
import '../styles/combos.css';

const CLEAR_LABELS = ['', 'Single', 'Double', 'Triple', 'TETRIS!'];

/** Show the last success briefly. Interrupting a chain retires its multiplier immediately. */
export function useLineClear(playing: boolean) {
  const [reward, setReward] = useState<Placement>();
  useEffect(() => {
    if (!reward || !playing) return;
    const timeout = window.setTimeout(() => setReward(undefined), 1800);
    return () => window.clearTimeout(timeout);
  }, [reward, playing]);
  return { reward, setReward };
}

/** Bounded lamp pairs frame the lower corners without covering a single cell. */
export function ComboLights({ reward, animate }: { reward?: Placement; animate: boolean }) {
  const count = comboStep(reward?.clear);
  if (!count) return null;
  return (
    <div aria-hidden="true" className="combo-lights" data-motion={animate}>
      {Array.from({ length: count }, (_, index) => (
        <i key={index} />
      ))}
    </div>
  );
}

/** The multiplier counts locks. For an exceptional finish show the separate series total. */
export function StatusToasts({ reward }: { reward?: Placement }): JSX.Element {
  const clear = reward?.clear;
  const label =
    reward?.accent === 'eight'
      ? reward.seriesRows + ' Lines'
      : clear?.b2b
        ? 'Back-to-Back TETRIS!'
        : CLEAR_LABELS[clear?.count ?? 0];
  return (
    <div className="game-rewards" aria-live="polite" aria-atomic="true">
      {label && <span>{label}</span>}
      {!!clear?.combo && (
        <span className="combo-count">
          Combo <strong>×{clear.combo + 1}</strong>
        </span>
      )}
    </div>
  );
}
