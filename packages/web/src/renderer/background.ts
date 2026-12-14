import type { Background } from '../state/background';
import type { RoofLayout } from './roof/layout';
import { paintRoof } from './roof/paint';
import { paintCabin } from './cabin/paint';
import { paintMinimal } from './minimal';

/** One renderer signature for live views and isolated, fixed-size postcards. */
export type Painter = ReturnType<typeof paintRoof>;

/** Allocate artwork only for the selected location at this viewport size. */
export function paintBackground(
  place: Background,
  ctx: CanvasRenderingContext2D,
  layout: RoofLayout,
): Painter {
  switch (place) {
    case 'cabin':
      return paintCabin(ctx, layout);
    case 'minimal':
      return paintMinimal(ctx, layout);
    case 'roof':
      return paintRoof(ctx, layout);
  }
}
