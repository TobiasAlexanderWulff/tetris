import { createEncore } from './encore';
import type { Sight } from './Sights';
import { createInk } from './ink';
import type { RoofLayout } from './layout';
import { response } from './response';
import { createDusk } from './dusk';
import { createDistrict } from './district';
import { createForeground } from './ledge';

/** Cache the still artwork for one canvas size. Only moving layers use the round clock. */
export function paintRoof(g: CanvasRenderingContext2D, layout: RoofLayout) {
  const brush = createInk(g);
  const { r } = brush;
  const encore = createEncore(brush);
  const sky = createDusk(brush, layout.width);
  const { district, rooms } = createDistrict(brush);
  const city = district(layout);
  const foreground = createForeground(brush, layout);
  /** Keep a soft pool of deep sky behind the preview, Hold and the pause control. */
  function shade({ width, margin, portrait }: RoofLayout) {
    if (portrait) return;
    for (const side of [0, 1]) {
      g.save();
      if (side) {
        g.translate(width, 0);
        g.scale(-1, 1);
      }
      g.translate(margin - 48, 84);
      g.scale(82, 185);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, '#100927ab');
      grad.addColorStop(0.55, '#1009278a');
      grad.addColorStop(1, '#10092700');
      g.fillStyle = grad;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    const pad = g.createLinearGradient(0, 295, 0, 357);
    pad.addColorStop(0, '#0f092300');
    pad.addColorStop(0.6, '#0f092388');
    pad.addColorStop(0.85, '#0f092362');
    pad.addColorStop(1, '#0f092300');
    r(Math.max(0, margin - 105), 295, 105, 63, pad);
  }

  /** Render one response without accessing game state or audio nodes. */
  return function draw(
    t: number,
    rowAge: number,
    levelAge: number,
    delay: number,
    hush: number,
    sight?: Sight,
  ) {
    const age = sight ? t - sight.start : Infinity;
    const pose = response(rowAge, levelAge, delay, hush, age);
    sky(t);
    if (sight) encore(layout, sight, age);
    g.drawImage(city, 0, 0);
    shade(layout);
    rooms(layout, pose.windows);
    foreground(t, pose);
  };
}
