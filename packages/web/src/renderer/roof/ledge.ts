import { createMusicians } from './cat';
import { createMiniatures } from './little';
import type { Pose } from './response';
import type { RoofLayout } from './layout';
import { rng } from './ink';
import type { Ink } from './ink';
const { round } = Math;
/** Prepare the ledge and reuse its small drawing surface between frames. */
export function createForeground(brush: Ink, { ledge, scale, margin, raised }: RoofLayout) {
  const { use, r, lit, plane } = brush;

  /** The silhouetted rooftop and its two warm rim highlights stay clear of the HUD. */
  function parapet() {
    r(0, 327, 124, 34, '#0b0921');
    r(0, 330, 124, 8, '#492560');
    r(0, 326, 121, 4, '#b15c7f');
    r(0, 325, 121, 1, '#ffc677');
    r(0, 329, 123, 1, '#7c3e73');
    const q = rng(731);
    for (let i = 0; i < 232; i++)
      r(q(122), 330 + q(7), 1 + q(3), 1 + q(2), i % 2 ? '#86447a' : '#332054');
    for (let i = 4; i < 116; i += 23) {
      r(i, 338, 2, 22, '#251637');
      r(i + 2, 338, 1, 22, '#492456');
    }
    // Bent vent, louvres and screws.
    r(0, 276, 12, 8, '#110e2b');
    r(8, 279, 9, 38, '#100d26');
    r(0, 276, 11, 1, '#ea8a8b');
    r(9, 280, 3, 33, '#713768');
    r(14, 281, 2, 28, '#432256');
    r(7, 298, 12, 4, '#231337');
    r(7, 297, 12, 1, '#c6647b');
    r(0, 308, 37, 18, '#211334');
    r(0, 306, 36, 2, '#ec9285');
    r(0, 308, 35, 16, '#663568');
    r(0, 310, 32, 14, '#291743');
    for (let j = 0; j < 4; j++) {
      r(3, 312 + 3 * j, 26, 2, '#090b26');
      r(3, 311 + 3 * j, 26, 1, '#482959');
    }
    r(31, 309, 1, 14, '#ea917f');
    r(14, 311, 2, 13, '#553060');
    lit(101, 326, 42, 6, '#ff923f', 0.57);
  }

  /** Render joints at native pixel size, then scale the finished sprite once for the viewport. */

  const { tinyCat } = createMiniatures(brush);
  const { cat, radio } = createMusicians(brush);
  if (ledge < 28)
    return function mobile(t: number, pose: Pose) {
      tinyCat(t, pose, margin);
    };
  const shell = plane(parapet, 124, 360);
  const x = round(ledge - 124 * scale);
  const y = round((raised ? 276 : 360) - 360 * scale);
  const width = round(124 * scale);
  const surface = plane(() => {}, 124, 90);
  const small = surface.getContext('2d')!;
  /** Always draw the cat, tiny eyes and tail onto an integer pixel lattice. */
  return function drawLedge(t: number, pose: Pose) {
    if (x > 0) {
      r(0, 327, x, 33, '#110c26');
      r(0, 325, x, 1, '#ffa676');
      r(0, 326, x, 4, '#ab587b');
      r(0, 330, x, 7, '#472357');
    }
    if (raised) r(0, 274, ledge - 4, 86, '#0e0a23');
    const target = brush.g;
    use(small);
    small.clearRect(0, 0, 124, 90);
    small.save();
    small.translate(0, -270);
    small.drawImage(shell, 0, 0);
    cat(t, pose.listen);
    radio(t, pose);
    small.restore();
    use(target);
    const upper = y + round(270 * scale);
    target.drawImage(surface, x, upper, width, y + round(360 * scale) - upper);
  };
}
