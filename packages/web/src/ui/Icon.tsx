/** Outline symbols shared by the menus and the in-game controls. */
const paths = {
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  play: 'M6 4v16l13-8z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6C12.4 12.2 12 13 12 14m0 3v.1',
  settings:
    'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M15 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  restart: 'M3 4v6h6M3.5 10a9 9 0 1 1 1.8 8',
  trophy: 'M6 3h12v5c0 5-3 7-6 7s-6-2-6-7zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-4 1h8',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
};

/** Decorative icon whose accompanying text or button provides the accessible name. */
export function Icon({ name }: { name: keyof typeof paths }): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={name === 'pause' || name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
