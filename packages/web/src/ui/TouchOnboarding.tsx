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

/** Show one brief, non-blocking gesture legend in the space reserved for the mobile HUD. */
export function TouchOnboarding() {
  return (
    <aside className="arrival-hint" id="arrival-hint" aria-label="touch-onboarding">
      <span>
        <b>Tap</b>Rotate
      </span>
      <span>
        <b>Drag</b>Move
      </span>
      <span>
        <b>
          Flick <i role="img" aria-label="down" className="down" />
        </b>
        Drop
      </span>
      <span>
        <b>
          Flick <i role="img" aria-label="up" className="up" />
        </b>
        Hold
      </span>
    </aside>
  );
}
