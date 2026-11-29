import { expect, test } from '@playwright/test';
import { contentPages } from './routes';

test.describe('routes', () => {
  for (const page of contentPages) {
    test(`${page.path} renders with title, one h1 and no console errors`, async ({ page: p }) => {
      const errors: string[] = [];
      p.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      p.on('pageerror', (error) => errors.push(error.message));

      const response = await p.goto(page.path);
      expect(response?.status()).toBe(200);
      await expect(p).toHaveTitle(/MIAU WERK/);
      await expect(p.locator('h1')).toHaveCount(1);
      await expect(p.locator('h1')).toHaveText(page.h1, { useInnerText: true });
      await expect(p.locator('html')).toHaveAttribute('lang', 'de');
      expect(errors).toEqual([]);
    });
  }

  test('unknown paths show the 404 page', async ({ page }) => {
    const response = await page.goto('/gibt-es-nicht');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Seite nicht gefunden.');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('all internal links resolve', async ({ page, request }) => {
    const hrefs = new Set<string>();
    for (const { path } of contentPages) {
      await page.goto(path);
      for (const href of await page
        .locator('a[href^="/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))) {
        hrefs.add(href);
      }
    }
    // The 360° tour page is added in a later step of this phase.
    hrefs.delete('/rundgang');
    for (const href of hrefs) {
      const [path = '/', hash] = href.split('#');
      const response = await request.get(path);
      expect(response.status(), href).toBe(200);
      if (hash) expect(await response.text(), href).toContain(`id="${hash}"`);
    }
  });
});
