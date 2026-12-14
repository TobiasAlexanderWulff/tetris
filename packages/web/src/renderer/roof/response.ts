import { beat } from '../../audio/timing';
import { swell, ease } from './ink';

/** Echo the musical pickup, then illuminate three neighbouring rooms and the one below. */
export function response(
  row: number,
  level: number,
  delay = 0.34,
  hush = 100,
  celebration = Infinity,
) {
  const listen = swell(level, 0.02, 0.48, 2.6, 4.44);
  const quiet = 1 - ease(hush, 1, 1.7);
  const flash = swell(row, 0, 0.32, 0.72, 1.93) * (1 - quiet);
  const onset = swell(level, 0.06, 0.92, 4.2, 6.06);
  const windows = Array.from({ length: 4 }, (_, i) =>
    swell(
      level,
      delay + (i * beat) / 2,
      delay + 0.46 + (i * beat) / 2,
      4.09 + i * 0.1,
      5.88 + i * 0.12,
    ),
  );
  const glance = swell(celebration, 0, 0.8, 2.65, 4.3);
  return {
    listen: Math.max(listen, glance * 0.68),
    flash,
    onset: onset * (1 - glance) * (1 - quiet),
    windows,
    calm: Math.max(glance, quiet),
  };
}
/** Values for the cat, radio and opposite windows in one frame. */
export type Pose = ReturnType<typeof response>;
