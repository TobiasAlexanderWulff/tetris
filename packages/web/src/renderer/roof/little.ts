import type { Pose } from './response';
import type { RoofLayout } from './layout';
import type { Ink } from './ink';
const { sin, round } = Math;
/** Keep the scene legible in the narrow margins of a portrait board. */
export function createMiniatures(brush: Ink) {
  const { r, fade } = brush;

  /** A separate seven-pixel silhouette keeps the radio and the alert ears legible on a phone. */
  function tinyCat(t: number, pose: Pose, margin: number) {
    if (margin < 6) return;
    const x = Math.floor(margin / 2) - 3;
    const y = 332;
    r(0, y, margin, 2, '#b46987');
    r(0, y + 2, margin, 4, '#321942');
    r(0, y + 6, margin, 24, '#0e0b26');
    {
      const d = pose.listen > 0.48 ? 1 : 0;
      r(x + 1, y - 5, 4, 5, '#ffc397');
      r(x + 2, y - 5, 3, 5, '#ffecb9');
      r(x + 2, y - 7 - d, 4, 4 + d, '#ffecb9');
      r(x + 2, y - 8 - 2 * d, 1, 1 + d, '#ffaf72');
      r(x + 5, y - 8 - 2 * d, 1, 1 + d, '#ffecb9');
      r(x + 4, y - 6 - d, 1, 1, '#341d42');
      r(x + 2, y - 4, 3, 1, '#e46954');
      r(x, y - 2, 1, 4, '#ffcc99');
      r(x + 1, y + 1, 1, 2, '#ffcc99');
      r(x + 2 + round(0.6 * sin(t * 1.6)), y + 2, 1, 1, '#f59660');
    }
    r(x + 1, y + 7, 5, 4, '#ec804a');
    r(x + 2, y + 8, 2, 2, '#371539');
    r(x + 4, y + 8, 1, 1, '#ffea76');
    fade(pose.flash, () => r(x + 1, y + 7, 5, 2, '#65ffed'));
  }

  /** When only a thin rim remains, four two-pixel panes still show the silhouette. */
  function tinyRooms({ width, margin }: RoofLayout, windows: number[]) {
    if (margin < 6) return;
    const x = width - Math.floor(margin / 2) - 3;
    r(width - margin, 274, margin, 86, '#201240');
    r(width - margin, 274, margin, 1, '#dc766b');
    for (const [i, dx] of [0, 2, 4, 2].entries()) {
      const y = i === 3 ? 295 : 292;
      r(x + dx, y, 1, 2, '#362358');
      fade(windows[i]!, () => r(x + dx, y, 1, 2, '#ffd267'));
    }
  }

  return { tinyCat, tinyRooms };
}
