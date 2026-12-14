import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { watchTap } from '../menus/watchTap';
import { DialogLayer } from '../DialogLayer';
import { Frame } from '../menus/MenuList';
import { useMenuSound } from '../../audio/AudioProvider';
import { useSettings } from '../../state/settings';
import {
  backgrounds as ids,
  backgroundNames as names,
  type Background,
} from '../../state/background';
import { project } from '../../renderer/gallery/projector';
import '../../styles/menus/album.css';

/** Simple pixel landscape glyph built on the same grid as the tab icons. */
function Scenery() {
  return (
    <svg viewBox="0 0 23 18" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges">
      <path fillRule="evenodd" d="M0 0h23v18H0z M2 2v14h19V2z" />
      <path d="M3 14h2v-2h2v-2h2V8h2v2h2v2h2v-2h2v2h2v2h1v1H3z M15 4h3v3h-3z" />
    </svg>
  );
}

/** Cycle through the cards horizontally and vertically. */
function browse(id: Background, key: string) {
  const index = ids.indexOf(id);
  switch (key) {
    case 'Home':
      return ids[0];
    case 'End':
      return ids[ids.length - 1]!;
    case 'ArrowDown':
    case 'ArrowRight':
      return ids[(index + 1) % ids.length]!;
    case 'ArrowUp':
    case 'ArrowLeft':
      return ids[(index + ids.length - 1) % ids.length]!;
    default:
      return null;
  }
}
/** Choose a local backdrop without ever sampling or unpausing the real board. */
export function Album({ onClose }: { onClose: () => void }) {
  const { settings, setSettings } = useSettings();
  const { theme, animations, background } = settings;
  const [id, setId] = useState(background);
  const [failed, setFailed] = useState(false);
  const ring = useMenuSound();
  const panel = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const thumbs = useRef<Partial<Record<Background, HTMLCanvasElement | null>>>({});
  const buttons = useRef<Partial<Record<Background, HTMLButtonElement | null>>>({});
  const screen = useRef<ReturnType<typeof project>>();
  const drag = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const contrast = theme === 'high-contrast';
  const index = ids.indexOf(id);
  useLayoutEffect(() => watchTap(panel.current!), []);
  useEffect(() => {
    if (!preview.current?.clientWidth || contrast) return;
    screen.current = project(preview.current, thumbs.current, { theme, animations });
    return () => {
      screen.current?.dispose();
      screen.current = undefined;
    };
  }, [theme, animations, contrast]);
  useEffect(() => {
    screen.current?.select(id);
  }, [id, theme, animations]);
  /** Audition choices in the gallery only, including after a touch swipe. */
  function choose(next: Background) {
    if (next !== id) {
      ring('move', ids.indexOf(next));
      setId(next);
      setFailed(false);
    }
    buttons.current[next]?.focus({ preventScroll: true });
  }
  /** A successful apply returns to the opener. Warn once when storage has been denied. */
  function apply() {
    if (!failed) {
      if (!setSettings({ background: id })) {
        ring('open');
        setFailed(true);
        return;
      }
    }
    onClose();
  }
  /** Preserve native Tab, Space and Escape. Enter confirms the current selection. */
  function keys(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.nativeEvent.isComposing) return;
    const next = browse(id, event.key);
    if (next) {
      event.preventDefault();
      event.stopPropagation();
      choose(next);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) apply();
    }
  }
  /** Require a deliberate horizontal swipe, leaving vertical movement to the browser. */
  function release(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    drag.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.5)
      choose(browse(id, dx < 0 ? 'ArrowRight' : 'ArrowLeft')!);
  }
  return (
    <DialogLayer
      label="background-picker"
      labelledBy="album-title"
      className="station album"
      onDismiss={onClose}
    >
      <div className="book folio" ref={panel} lang="en">
        <Frame />
        <div className="caption">
          <Scenery />
          <h2 id="album-title">Background</h2>
          <span className="seam" aria-hidden="true" />
          <span className="count" aria-hidden="true">
            0{index + 1} <b>/ 03</b>
          </span>
        </div>
        <div
          className="landscape"
          onPointerDown={(e) => {
            if (e.isPrimary) {
              drag.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
              e.currentTarget.setPointerCapture?.(e.pointerId);
            }
          }}
          onPointerUp={release}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {contrast ? (
            <p>High contrast hides the scenery. Your choice will appear in a color theme.</p>
          ) : (
            <canvas
              ref={preview}
              width="640"
              height="360"
              aria-label={'Sample board · ' + names[id]}
              role="img"
            />
          )}
          {failed && (
            <p role="status">Storage is unavailable. This background will last until you reload.</p>
          )}
        </div>
        <div
          className="places"
          tabIndex={-1}
          role="radiogroup"
          aria-label="Preview background"
          onKeyDown={keys}
        >
          {ids.map((place) => (
            <button
              type="button"
              ref={(node) => {
                buttons.current[place] = node;
              }}
              key={place}
              role="radio"
              data-place-id={place}
              tabIndex={place === id ? 0 : -1}
              data-initial-focus={place === id || undefined}
              aria-current={background === place || undefined}
              aria-checked={place === id}
              aria-label={names[place]}
              onClick={() => choose(place)}
            >
              {!contrast && (
                <canvas
                  width="204"
                  height="108"
                  aria-hidden="true"
                  ref={(el) => {
                    thumbs.current[place] = el;
                  }}
                />
              )}
              <span>{names[place]}</span>
              {background === place && <i className="tick" aria-label="Current background" />}
            </button>
          ))}
        </div>
        <footer>
          <button type="button" aria-label="Back" onClick={onClose}>
            <i aria-hidden="true" />
            Back <kbd>Esc</kbd>
          </button>
          <span className="seam" aria-hidden="true" />
          <button
            type="button"
            className="apply"
            aria-label={failed ? 'OK' : 'Apply'}
            onClick={apply}
          >
            {failed ? 'OK' : 'Apply'}
            <kbd>Enter</kbd>
          </button>
        </footer>
      </div>
    </DialogLayer>
  );
}
