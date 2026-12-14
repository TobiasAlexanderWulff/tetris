import { expect, type Page } from '@playwright/test';

/** Board dimensions inside the stepped frame, measured in CSS pixels. */
export const layouts = [
  { width: 1366, height: 768, cell: 36, touch: false },
  { width: 390, height: 844, cell: 33, touch: false },
  { width: 390, height: 844, cell: 33, touch: true },
  { width: 375, height: 667, cell: 24, touch: true },
  { width: 844, height: 390, cell: 18, touch: true },
  { width: 568, height: 320, cell: 15, touch: true },
];

/** Check geometry and the four painted cell centers of the first landed piece. */
export async function checkBoard(page: Page, cell: number) {
  const board = page.locator('.game-layout__canvas');
  const box = await board.boundingBox();
  expect(box).toMatchObject({ width: 10 * cell, height: 20 * cell });
  const defects = await board.evaluate((canvas) => {
    const field = canvas.getBoundingClientRect();
    const outside = (rect: DOMRect) =>
      rect.x < 0 || rect.y < 0 || rect.right > innerWidth || rect.bottom > innerHeight;
    const issues = outside(field) ? ['board outside viewport'] : [];
    for (const selector of [
      '.hud-panel',
      '.hold-box',
      '.next-queue',
      '.game-layout__pause-button',
      '.game-rewards',
    ]) {
      const area = document.querySelector(selector)?.getBoundingClientRect();
      if (!area || outside(area)) issues.push(selector + ' missing or clipped');
      else if (
        area.left < field.right &&
        area.right > field.left &&
        area.top < field.bottom &&
        area.bottom > field.top
      )
        issues.push(selector + ' overlaps');
    }
    return issues;
  });
  expect(defects).toEqual([]);
  await expect(page.getByLabel('Pause game')).toBeVisible();
  await expect(page.locator('.hold-slot svg')).toBeVisible();
  await expect(page.locator('.next-pieces svg').first()).toBeVisible();
  await expect
    .poll(() =>
      board.evaluate((canvas: HTMLCanvasElement) => {
        const ctx = canvas.getContext('2d')!;
        let painted = 0;
        for (const row of [18, 19]) {
          for (let col = 0; col < 10; col++) {
            const x = ((col + 0.5) * canvas.width) / 10;
            const y = ((row + 0.5) * canvas.height) / 20;
            const rgb = ctx.getImageData(x, y, 1, 1).data.slice(0, 3);
            if (Math.max(...rgb) - Math.min(...rgb) > 65) painted++;
          }
        }
        return painted;
      }),
    )
    .toBe(4);
}
