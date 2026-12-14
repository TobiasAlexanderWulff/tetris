import { expect, type Page } from '@playwright/test';

/** Drop pieces through the ordinary controls until the engine refuses the next spawn. */
export async function playToEnd(page: Page, device: 'keyboard' | 'mouse' | 'touch' = 'keyboard') {
  const board = page.locator('.game-layout__canvas');
  await expect(board).toBeVisible();
  const box = (await board.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.3;
  const touch = device === 'touch' ? await page.context().newCDPSession(page) : null;
  const result = page.getByRole('dialog', { name: 'Game Over' });
  for (let i = 0; i < 30 && !(await result.isVisible()); i++) {
    if (touch) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y + 100 }],
      });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else if (device === 'mouse') await page.mouse.click(x, y);
    else await page.keyboard.press('Space');
    // Wait for the engine frame and focus handoff before sending a new key to Play Again.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );
  }
  await touch?.detach();
  await expect(result).toBeVisible();
  await expect(result.getByText('Play Again')).toBeFocused();
  return result;
}
