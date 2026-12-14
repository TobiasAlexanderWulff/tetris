import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useMenuSound } from '../../audio/AudioProvider';

/** Decorative frame shared with the board. Its corners never receive pointer events. */
export function Frame() {
  return (
    <div className="glass-frame" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

/** Keep visual selection, focus and plucks together. Buttons share a single activation path. */
export function MenuList({
  className,
  children,
  onSelect,
  label,
}: {
  className: string;
  children: ReactNode;
  onSelect?: (index: number) => void;
  label?: string;
}) {
  const ring = useMenuSound();
  const timer = useRef<number>();
  const moving = useRef<'move' | 'hover'>();
  /** A click, touch or key cancels an unfinished mouse hover. */
  function clear() {
    window.clearTimeout(timer.current);
    moving.current = undefined;
  }
  useEffect(() => clear, []);
  /** Arrow keys wrap within this column. The dialog owns Escape and Tab wrapping. */
  function key(e: KeyboardEvent<HTMLDivElement>) {
    clear();
    if (e.ctrlKey || e.altKey || e.metaKey || e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.stopPropagation();
      if (e.repeat) e.preventDefault();
      return;
    }
    if (e.key === 'Tab') {
      moving.current = 'move';
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const buttons = Array.from(e.currentTarget.querySelectorAll('button'));
    const current = buttons.findIndex((b) => b === document.activeElement);
    const target =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? buttons.length - 1
          : (current + buttons.length + (e.key === 'ArrowDown' ? 1 : -1)) % buttons.length;
    moving.current = 'move';
    buttons[target]?.focus({ preventScroll: true });
    clear();
  }
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Delegate navigation between the native buttons without adding another tab stop.
    <div
      role="group"
      className={className}
      aria-label={label}
      onKeyDown={key}
      onPointerDown={clear}
      onPointerLeave={clear}
      onPointerOver={(e) => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        clear();
        const button = (e.target as Element).closest('button');
        if (!button || button === document.activeElement) return;
        timer.current = window.setTimeout(() => {
          if (!button.isConnected || !button.matches(':hover')) return;
          moving.current = 'hover';
          button.focus({ preventScroll: true });
          clear();
        }, 60);
      }}
      onFocus={(e) => {
        const index = Array.from(e.currentTarget.children).indexOf(e.target);
        if (index < 0) return;
        if (moving.current) ring(moving.current, index);
        onSelect?.(index);
        clear();
      }}
    >
      {children}
    </div>
  );
}
