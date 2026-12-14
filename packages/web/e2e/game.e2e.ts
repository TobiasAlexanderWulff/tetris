import { expect, test, type Page } from '@playwright/test';
import { playToEnd } from './round';

import { layouts, checkBoard } from './board';

/** Follow both ends of the Settings tab order and verify focus and points after Resume. */
async function pauseAndResume(page: Page, touch: boolean) {
  const points = page.locator('.hud-score strong');
  const before = await points.innerText();
  if (touch) await page.getByLabel('Pause game').tap();
  else await page.keyboard.press('Escape');
  await expect(page.getByLabel('resume', { exact: true })).toBeFocused();
  await page.getByLabel('open-settings').click();
  const first = page.getByRole('tab', { name: 'Sound' });
  await expect(first).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByLabel('close-settings')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  const clipped = await page
    .getByRole('tabpanel')
    .evaluate((node) => node.scrollWidth > node.clientWidth);
  expect(clipped).toBe(false);
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('open-settings')).toBeFocused();
  const resume = page.getByLabel('resume', { exact: true });
  if (touch) await resume.tap();
  else await resume.click();
  await expect(page.locator('.game-layout__canvas')).toBeFocused();
  await expect(points).toHaveText(before);
  await expect(page.getByText('Locked')).toBeVisible();
}

for (const { width, height, cell, touch } of layouts) {
  test.describe(`${width} × ${height} ${touch ? 'touch' : 'mouse'}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch });

    test('keeps the board clear and preserves play through Settings', async ({ page }, info) => {
      await page.goto('/');
      await expect(page.getByLabel('Start game')).toBeFocused();
      if (touch) await expect(page.getByLabel('touch-onboarding')).toBeVisible();
      if (touch) await page.getByLabel('Start game').tap();
      else await page.keyboard.press('Enter');
      await expect(page.locator('.game-layout__canvas')).toBeFocused();
      await expect(page.getByLabel('touch-onboarding')).toHaveCount(0);
      await page.keyboard.press('Space');
      await expect(page.locator('.hud-score strong')).toHaveText(/^[1-9]\d*$/);
      await page.keyboard.press('ShiftLeft');
      await expect(page.getByText('Locked')).toBeVisible();
      await checkBoard(page, cell);
      await pauseAndResume(page, touch);
      await page.screenshot({ path: info.outputPath('resumed.jpg') });
      expect(await page.pageErrors()).toEqual([]);
    });
  });
}

test('saves one result, restarts immediately and retains the record on reload', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByLabel('Start game').click();
  const gameOver = await playToEnd(page);
  const finalScore = String(Number(await gameOver.locator('.tally strong').innerText()));
  expect(Number(finalScore)).toBeGreaterThan(0);
  await page.screenshot({ path: info.outputPath('result.jpg') });
  await gameOver.getByText('Highscores').click();
  await expect(page.locator('.standings tbody tr')).toHaveCount(1);
  await expect(page.locator('.standings tr[aria-current] td').nth(1)).toHaveText(finalScore);
  await page.keyboard.press('Escape');
  await expect(gameOver.getByText('Highscores')).toBeFocused();
  await gameOver.getByText('Play Again').click();
  await expect(page.locator('.game-layout__canvas')).toBeFocused();
  await expect(page.locator('.hud-score strong')).toHaveText('0');
  await expect(page.locator('.hud-best strong')).toHaveText(finalScore);
  await page.reload();
  await expect(page.getByLabel('Start game')).toBeFocused();
  await expect(page.locator('.hud-best strong')).toHaveText(finalScore);
  expect(await page.pageErrors()).toEqual([]);
});

test.describe('Mouse at 150% display scaling', () => {
  test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 });

  test('drops on the board and pauses without making another move', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('tab', { name: 'Input' }).click();
    await page.locator('.input-group summary').filter({ hasText: 'Mouse & touch' }).click();
    await page.getByLabel('Enable Mouse Controls').check();
    await page.getByLabel('close-settings').click();
    await page.getByLabel('Start game').click();
    const board = page.locator('.game-layout__canvas');
    await expect(board).toBeFocused();
    expect(await board.boundingBox()).toMatchObject({ width: 360, height: 720 });
    await board.click();
    const score = page.locator('.hud-score strong');
    await expect(score).toHaveText(/^[1-9]\d*$/);
    const points = await score.innerText();
    await page.getByLabel('Pause game').click();
    await expect(page.getByLabel('resume', { exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(board).toBeFocused();
    await expect(score).toHaveText(points);
    const result = await playToEnd(page, 'mouse');
    await result.getByText('Main Menu').click();
    await expect(page.getByLabel('Start game')).toBeFocused();
    expect(await page.pageErrors()).toEqual([]);
  });
});
