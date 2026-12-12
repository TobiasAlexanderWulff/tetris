import { useState } from 'react';

const TOUCH_ONBOARDING_KEY = 'tetris:touch-onboarding:v1';

/** Track the first touch start without requiring storage access or a second tap. */
export function useTouchHint(enabled: boolean) {
  const [seen, setSeen] = useState(() => {
    try {
      return localStorage.getItem(TOUCH_ONBOARDING_KEY) === 'dismissed';
    } catch {
      return false;
    }
  });

  /** Acknowledge only after the player actually starts with the hint visible. */
  function acknowledge() {
    if (!enabled || seen) return;
    setSeen(true);
    try {
      localStorage.setItem(TOUCH_ONBOARDING_KEY, 'dismissed');
    } catch {
      // Continue with the in-memory flag when storage is unavailable.
    }
  }
  return { show: enabled && !seen, acknowledge };
}

/** A short primer inside the start menu. Full gestures stay available in Help. */
export function TouchOnboarding(): JSX.Element {
  return (
    <aside className="touch-onboarding" aria-label="touch-onboarding">
      Tap to rotate. Drag to move.
      <br />
      Flick down to drop. Flick up to hold.
    </aside>
  );
}
