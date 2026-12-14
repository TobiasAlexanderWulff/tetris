/** Compose the scene around the existing board. The available margin is measured in sky pixels. */
export function coordinates(viewWidth: number, viewHeight: number, left: number) {
  const ratio = Math.max(1, viewWidth) / Math.max(1, viewHeight);
  const width = Math.max(104, Math.min(1920, Math.round(360 * ratio)));
  const margin = Math.max(0, Math.floor(((left - 10) * width) / Math.max(1, viewWidth)));
  const portrait = ratio <= 0.9 || (viewWidth < 560 && viewHeight >= 460);
  const edge = portrait ? margin : Math.max(0, margin - 105);
  // Crop the vent before scaling down the cat. At tablet widths use space above Pause.
  const raised = !portrait && edge < 36;
  const room = raised ? Math.min(margin - 10, 74) : edge;
  const ledge = Math.max(0, Math.round(Math.min(room, 124 + Math.max(0, (width - 660) * 0.24))));
  const scale = Math.min(1, ledge / 80);
  const span = raised
    ? Math.min(margin, 69)
    : Math.min(margin, Math.max(edge, Math.min(52, margin)));
  return { width, margin, ledge, scale, span, raised, portrait };
}

/** Measured playfield margins in the native 360-pixel skyline. */
export type RoofLayout = ReturnType<typeof coordinates>;
