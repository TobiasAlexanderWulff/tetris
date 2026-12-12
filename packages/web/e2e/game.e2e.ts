import { expect, test, type Page } from '@playwright/test';

/** Authoritative board dimensions from the interface review, measured in CSS pixels. */
const layouts = [
  { width: 1366, height: 768, cell: 38, touch: false },
  { width: 390, height: 844, cell: 34, touch: false },
  { width: 390, height: 844, cell: 34, touch: true },
  { width: 375, height: 667, cell: 25, touch: true },
  { width: 844, height: 390, cell: 19, touch: true },
  { width: 568, height: 320, cell: 15, touch: true },
];

/** Check geometry and the four painted cell centers of the first landed piece. */
async function checkBoard(page: Page, cell: number) {
  const board = page.locator('canvas');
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

/** Follow both ends of the Settings tab order and verify focus and points after Resume. */
async function pauseAndResume(page: Page, touch: boolean) {
  const points = page.locator('.hud-score strong');
  const before = await points.innerText();
  if (touch) await page.getByLabel('Pause game').tap();
  else await page.keyboard.press('Escape');
  await expect(page.getByLabel('resume', { exact: true })).toBeFocused();
  await page.getByLabel('open-settings').click();
  const first = page.getByLabel('Rebind Move Left');
  await expect(first).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByLabel('close-settings')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  const clipped = await page
    .getByLabel('settings-content')
    .evaluate((node) => node.scrollWidth > node.clientWidth);
  expect(clipped).toBe(false);
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('open-settings')).toBeFocused();
  const resume = page.getByLabel('resume', { exact: true });
  if (touch) await resume.tap();
  else await resume.click();
  await expect(page.locator('canvas')).toBeFocused();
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
      await expect(page.locator('canvas')).toBeFocused();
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
  const gameOver = page.getByRole('dialog', { name: 'Game Over' });
  for (let i = 0; i < 30 && !(await gameOver.isVisible()); i++) {
    await page.keyboard.press('Space');
  }
  await expect(gameOver).toBeVisible();
  const finalScore = await gameOver.locator('.result-stats strong').first().innerText();
  expect(Number(finalScore)).toBeGreaterThan(0);
  await expect(gameOver.locator('tbody tr')).toHaveCount(1);
  await expect(gameOver.locator('tr[aria-current] td').nth(1)).toHaveText(finalScore);
  await page.screenshot({ path: info.outputPath('result.jpg') });
  await gameOver.getByLabel('restart').click();
  await expect(page.locator('canvas')).toBeFocused();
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
    await page.getByLabel('Enable Mouse Controls').check();
    await page.getByLabel('close-settings').click();
    await page.getByLabel('Start game').click();
    const board = page.locator('canvas');
    await expect(board).toBeFocused();
    expect(await board.boundingBox()).toMatchObject({ width: 380, height: 760 });
    await board.click();
    const score = page.locator('.hud-score strong');
    await expect(score).toHaveText(/^[1-9]\d*$/);
    const points = await score.innerText();
    await page.getByLabel('Pause game').click();
    await expect(page.getByLabel('resume', { exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(board).toBeFocused();
    await expect(score).toHaveText(points);
    expect(await page.pageErrors()).toEqual([]);
  });
});
