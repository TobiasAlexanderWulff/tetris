import type { ReactNode } from 'react';
import { DialogLayer } from './DialogLayer';

/** Shared game menu with a scrollable body and persistent title and actions. */
export function GameDialog({
  name,
  title,
  width,
  onDismiss,
  actions,
  children,
  scrollableByKeyboard = false,
}: {
  name: string;
  title: string;
  width: number;
  onDismiss?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  scrollableByKeyboard?: boolean;
}): JSX.Element {
  return (
    <DialogLayer
      key={name}
      label={name}
      labelledBy={`${name}-title`}
      className="game-dialog"
      onDismiss={onDismiss}
    >
      <div
        className="game-dialog__panel"
        style={{ maxWidth: width, minWidth: 0, boxSizing: 'border-box' }}
      >
        <h2 id={`${name}-title`}>{title}</h2>
        <div
          className="game-dialog__content"
          aria-label={name === 'pause-overlay' ? 'pause-content' : `${name}-content`}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Text-only scroll regions need focus for keyboard scrolling.
          tabIndex={scrollableByKeyboard ? 0 : undefined}
          style={{ overflowY: 'auto' }}
        >
          {children}
        </div>
        {actions && <div className="game-dialog__actions">{actions}</div>}
      </div>
    </DialogLayer>
  );
}
