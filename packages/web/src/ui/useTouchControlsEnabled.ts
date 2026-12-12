import React from 'react';
import { detectTouchEnvironment, shouldEnableTouchControls } from '../input/touchDetection';
import type { TouchControlsMode } from '../state/settings';

/**
 * Resolve touch-control visibility and keep auto mode synchronized with
 * viewport and coarse-pointer media-query changes.
 */
export function useTouchControlsEnabled(mode: TouchControlsMode): boolean {
  const [enabled, setEnabled] = React.useState(() =>
    shouldEnableTouchControls(mode, detectTouchEnvironment()),
  );

  React.useEffect(() => {
    /** Re-evaluate the effective mode after a screen or device change. */
    const update = () => {
      setEnabled(shouldEnableTouchControls(mode, detectTouchEnvironment()));
    };
    const coarsePointer = window.matchMedia?.('(pointer: coarse)');
    update();
    window.addEventListener('resize', update);
    coarsePointer?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      coarsePointer?.removeEventListener?.('change', update);
    };
  }, [mode]);

  return enabled;
}
