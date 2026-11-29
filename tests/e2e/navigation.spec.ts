import { expect, test, type Page } from '@playwright/test';
import { contentPages } from './routes';

const menu = (page: Page) => page.locator('details[data-menu]');
const toggle = (page: Page) => page.locator('summary.burger');
const mobileLinks = (page: Page) => page.locator('nav.mmenu a');

test.describe('desktop navigation', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  for (const { path, current } of contentPages) {
    test(`marks the current page on ${path}`, async ({ page }) => {
      await page.goto(path);
      const marked = page.locator(
        'header .nav [aria-current="page"], header > [aria-current="page"]',
      );
      if (current === null) await expect(marked).toHaveCount(0);
      else
        await expect(
          page.locator(`header [aria-current="page"][href="${current}"]`).first(),
        ).toBeVisible();
    });
  }

  test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('header links are reachable by keyboard in order', async ({ page }) => {
    await page.goto('/');
    const order: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement?.textContent?.trim() ?? ''));
    }
    expect(order).toEqual([
      'Zum Inhalt springen',
      'MIAU WERK',
      'Küchenausstellung',
      'Marken',
      'Über uns',
      'TERMIN VEREINBAREN',
    ]);
  });
});

test.describe('mobile navigation', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile only');

  test('lists the same pages as the desktop navigation', async ({ page }) => {
    await page.goto('/');
    await toggle(page).click();
    await expect(mobileLinks(page)).toHaveText([
      'Küchenausstellung',
      'Marken',
      'Über uns',
      'TERMIN VEREINBAREN',
    ]);
  });

  test('opens, closes with Escape and returns focus to the toggle', async ({ page }) => {
    await page.goto('/marken');
    await expect(page.locator('nav.nav')).toBeHidden();
    await toggle(page).click();
    await expect(page.locator('nav.mmenu')).toBeVisible();
    await expect(page.locator('nav.mmenu [aria-current="page"]')).toHaveText('Marken');
    await page.keyboard.press('Escape');
    await expect(page.locator('nav.mmenu')).toBeHidden();
    await expect(toggle(page)).toBeFocused();
  });

  test('is operable with the keyboard', async ({ page }) => {
    await page.goto('/');
    await toggle(page).focus();
    await page.keyboard.press('Enter');
    await expect(menu(page)).toHaveJSProperty('open', true);
    await page.keyboard.press('Tab');
    await expect(mobileLinks(page).first()).toBeFocused();
  });

  test('closes on a click outside and when the viewport grows to desktop', async ({ page }) => {
    await page.goto('/');
    await toggle(page).click();
    await page.mouse.click(200, 700);
    await expect(menu(page)).toHaveJSProperty('open', false);
    await toggle(page).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(menu(page)).toHaveJSProperty('open', false);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mobile menu still opens and closes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await toggle(page).click();
    await expect(page.locator('nav.mmenu')).toBeVisible();
    await mobileLinks(page).first().click();
    await expect(page).toHaveURL(/\/kuechenausstellung$/);
  });

  for (const { path } of contentPages) {
    test(`${path} shows its content`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      if (await page.locator('main img').count())
        await expect(page.locator('main img').first()).toBeVisible();
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
    });
  }
});
