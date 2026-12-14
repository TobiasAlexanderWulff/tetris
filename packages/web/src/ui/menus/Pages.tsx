import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, KeyboardEvent } from 'react';
import { useMenuSound } from '../../audio/AudioProvider';
import { Frame } from './MenuList';
import '../../styles/menus/book.css';
import '../../styles/menus/audio.css';
import '../../styles/menus/help.css';
import '../../styles/menus/book-compact.css';
import { dusk } from '../../renderer/arrival/dusk';

const symbols = {
  Sound:
    'M1 6h3V5h2V3h2v10H6v-2H4v-1H1z M10 5h1v1h1v4h-1v1h-1V9h1V7h-1zM12 3h1v1h1v2h1v4h-1v2h-1v1h-1v-2h1V5h-1z',
  Display: 'M1 2h14v10H9v1h3v1H4v-1h3v-1H1z M3 4v6h10V4z',
  Input:
    'M3 4h10v1h1v2h1v6h-3v-1h-1v-2H5v2H4v1H1V7h1V5h1z M4 6v1H3v1h1v1h1V8h1V7H5V6z M10 7v2h1V7z M12 6v2h1V6z',
  Scores:
    'M4 2h8v1h3v5h-2v1h-2v1H9v2h2v1h1v1H4v-1h1v-1h2v-2H5V9H3V8H1V3h3z M2 4v3h2V4z M12 4v3h2V4z',
  Basics: 'M1 2h6v1h2V2h6v11H9v1H7v-1H1z M3 4v7h4V5H6V4z M9 5v6h4V4h-3v1z',
  Keys: 'M0 3h16v10H0z M2 5v2h2V5z M5 5v2h2V5z M8 5v2h2V5z M11 5v2h3V5z M4 9v2h8V9z',
  Touch: 'M5 1h2v6h1V5h2v1h2v1h2v5h-1v2h-1v1H6v-1H5v-1H4v-2H3v-1H2V8h2v1h1z',
  Mouse: 'M5 1h6v1h2v2h1v8h-1v1h-2v2H5v-2H3v-1H2V4h1V2h2zM4 4v3h3V2H5v2z M9 2v5h3V4h-1V2z',
  Points: 'M7 1h2v2h1v2h5v2h-2v2h-2v2h1v4h-2v-1H9v-1H7v1H6v1H4v-4h1V9H3V7H1V5h5V3h1z',
  Music: 'M5 4h4V3h5v9h-1v1h-3v-1H9v-2h1V9h2V6H9v1H7v6H6v1H3v-1H2v-2h1v-1h2z',
  SFX: 'M8 0h4L9 6h4v1l-7 9H5l2-7H3V8z',
};
/** Draw a single sharp 16-pixel navigation symbol without external fonts. */
export function Mark({ name }: { name: keyof typeof symbols }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="currentColor"
      role="presentation"
      shapeRendering="crispEdges"
    >
      <path fillRule="evenodd" d={symbols[name]} />
    </svg>
  );
}
/** Share the trip, title treatment and tab behavior across settings and the field guide. */
export function Pages({
  title,
  sections,
  exit,
  children,
}: {
  title: 'Settings' | 'Help';
  sections: readonly (keyof typeof symbols)[];
  exit: () => void;
  children: (key: string) => ReactNode;
}) {
  const ring = useMenuSound();
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLCanvasElement>(null),
    nav = useRef<HTMLDivElement>(null),
    page = useRef<HTMLDivElement>(null);
  const prefix = title.toLowerCase();
  useEffect(() => {
    const ctx = ref.current?.clientWidth && ref.current.getContext('2d');
    if (ctx) dusk(ctx, prefix === 'help');
  }, [prefix]);
  useLayoutEffect(() => {
    page.current!.scrollTop = 0;
  }, [index]);
  /** Arrow navigation follows focus and skips over neither end of the strip. */
  function move(event: KeyboardEvent) {
    const plus = ['ArrowRight', 'ArrowDown'].includes(event.key);
    const minus = ['ArrowLeft', 'ArrowUp'].includes(event.key);
    if (!plus && !minus && !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const i =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? sections.length - 1
          : (index + (plus ? 1 : -1) + sections.length) % sections.length;
    select(i);
    (nav.current!.children[i] as HTMLElement).focus({ preventScroll: true });
  }
  /** Give tab changes one menu sound and keep focus on the active tab. */
  function select(i: number) {
    if (i !== index) ring('move', i % 3);
    setIndex(i);
  }
  return (
    <div className="book" lang="en">
      <Frame />
      <header>
        <canvas ref={ref} width="350" height="56" aria-hidden="true" />
        <h2 id={prefix + '-title'}>{title}</h2>
      </header>
      <div ref={nav} tabIndex={-1} role="tablist" aria-label={title} onKeyDown={move}>
        {sections.map((key, i) => (
          <button
            type="button"
            key={key}
            role="tab"
            id={prefix + '-' + key}
            aria-selected={index === i}
            aria-controls={prefix + '-page'}
            tabIndex={index === i ? 0 : -1}
            data-initial-focus={i === 0 || undefined}
            onClick={() => select(i)}
          >
            <Mark name={key} />
            <span>{key}</span>
          </button>
        ))}
      </div>
      <div
        className="leaf"
        ref={page}
        id={prefix + '-page'}
        data-sheet={sections[index]}
        role="tabpanel"
        aria-labelledby={prefix + '-' + sections[index]}
        tabIndex={prefix === 'help' ? 0 : -1}
      >
        {children(sections[index]!)}
      </div>
      <footer>
        <button type="button" onClick={exit} aria-label={'close-' + prefix}>
          <i aria-hidden="true" />
          Back <kbd>Esc</kbd>
        </button>
        <span className="seam" aria-hidden="true" />
        <div className="page-dots" aria-hidden="true">
          {sections.map((key, i) => (
            <i key={key} data-lit={i === index} />
          ))}
        </div>
      </footer>
    </div>
  );
}
