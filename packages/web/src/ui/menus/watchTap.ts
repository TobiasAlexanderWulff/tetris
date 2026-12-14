/** A new finger contact must start and finish over the same enabled menu action. */
interface Contact {
  target: HTMLButtonElement;
  x: number;
  y: number;
  id: number;
}

/** Recover a click suppressed by the preceding board flick. Give native activation priority. */
export function watchTap(panel: HTMLElement) {
  let press: Contact | undefined;
  let timer: number | undefined;
  let handled: HTMLButtonElement | undefined;
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };

  /** Abandon a partial tap on navigation, another press, a slide or a context menu. */
  function clear() {
    window.clearTimeout(timer);
    press = undefined;
    handled = undefined;
  }

  /** Pointer capture can deliver a release even after moving outside and back in. */
  function move(e: PointerEvent) {
    if (press?.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12)
      clear();
  }

  panel.addEventListener(
    'pointerdown',
    (e) => {
      clear();
      if (e.pointerType !== 'touch' || !e.isPrimary || !(e.target instanceof Element)) return;
      const target = e.target.closest('button');
      if (target && !target.disabled)
        press = { target, x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    options,
  );
  panel.addEventListener('pointermove', move, options);
  panel.addEventListener(
    'pointerup',
    (e) => {
      move(e);
      if (!press || press.id !== e.pointerId) return;
      const { target } = press;
      press = undefined;
      if (!target.contains(panel.ownerDocument.elementFromPoint(e.clientX, e.clientY))) return;
      timer = window.setTimeout(() => {
        if (!target.isConnected || target.disabled) return;
        target.click();
        handled = target;
      }, 80);
    },
    options,
  );
  panel.addEventListener(
    'click',
    (e) => {
      if (handled && e.target instanceof Node && handled.contains(e.target) && e.detail > 0) {
        e.preventDefault();
        e.stopPropagation();
      }
      clear();
    },
    options,
  );
  for (const event of ['pointercancel', 'keydown', 'contextmenu'])
    panel.addEventListener(event, clear, options);
  return () => {
    clear();
    controller.abort();
  };
}
