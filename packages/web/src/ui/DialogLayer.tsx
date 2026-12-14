import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/** A native modal isolates background controls. The focused layer alone owns Escape and Tab. */
export function DialogLayer({
  label,
  labelledBy,
  className,
  onDismiss,
  children,
}: {
  label?: string;
  labelledBy?: string;
  className?: string;
  onDismiss?: () => void;
  children: ReactNode;
}): JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
    const initial =
      dialog.querySelector<HTMLElement>('[data-initial-focus]') ?? tabStops(dialog)[0];
    initial?.focus();
    return () => dialog.close?.();
  }, []);

  /** Wrap both ends of the tab order, including after a preview replaces its controls. */
  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape' || event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) onDismiss?.();
      return;
    }
    if (event.key !== 'Tab') return;
    event.stopPropagation();
    const stops = tabStops(event.currentTarget);
    const index = stops.findIndex((element) => element === document.activeElement);
    if (index < 0 || (event.shiftKey ? index === 0 : index === stops.length - 1)) {
      event.preventDefault();
      stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
    }
  }

  return (
    <dialog
      ref={ref}
      className={className}
      aria-modal="true"
      aria-label={label}
      aria-labelledby={labelledBy}
      onKeyDown={handleKey}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss?.();
      }}
    >
      {children}
    </dialog>
  );
}

/** Only include enabled controls in the current dialog, excluding nested modal content. */
function tabStops(dialog: HTMLDialogElement): HTMLElement[] {
  return Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button, input, select, textarea, summary, a[href], [tabindex]',
    ),
  ).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled, [type="hidden"]') &&
      !element.closest('[hidden], [inert]') &&
      (element.tagName === 'SUMMARY' || !element.closest('details:not([open])')) &&
      element.closest('dialog') === dialog,
  );
}
