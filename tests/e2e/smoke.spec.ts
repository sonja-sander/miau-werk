import { expect, test } from '@playwright/test';
import { contentPages } from './routes';

/**
 * Cross-browser smoke tests (Firefox and WebKit projects). The full suites run in
 * Chromium; these check that every page renders and the core interactions work.
 */
test.describe('cross-browser smoke', () => {
  for (const { path, h1 } of contentPages) {
    test(`${path} renders without script errors or horizontal overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(h1, { useInnerText: true });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
      expect(errors).toEqual([]);
    });
  }

  test('mobile menu opens and closes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('summary.burger').click();
    await expect(page.locator('nav.mmenu')).toBeVisible();
    await page.locator('summary.burger').click();
    await expect(page.locator('nav.mmenu')).toBeHidden();
  });

  test('keyboard focus shows a visible ring', async ({ page }) => {
    await page.goto('/termin');
    await page.locator('#email').focus();
    await expect(page.locator('#email')).toHaveCSS('outline-style', 'solid');
  });

  test('reveal animations leave all content visible after scrolling', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1_500);
    const hidden = await page
      .locator('[data-reveal]:not([data-reveal="image"]), [data-reveal-group] > *')
      .evaluateAll(
        (elements) =>
          elements.filter((element) => getComputedStyle(element).visibility === 'hidden').length,
      );
    expect(hidden).toBe(0);
  });

  test('360° tour starts the viewer or shows the WebGL fallback', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/rundgang');
    const viewer = page.locator('#viewer');
    await expect(viewer).toHaveAttribute('data-state', /^(ready|unsupported)$/, {
      timeout: 60_000,
    });
    if ((await viewer.getAttribute('data-state')) === 'ready') {
      await expect(page.locator('.hs')).toHaveCount(4);
      await page.locator('.hs').first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    } else {
      await expect(page.locator('[data-status="unsupported"]')).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
