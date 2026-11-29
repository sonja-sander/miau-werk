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
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('blocks indexing and omits absolute URLs until a domain is configured', async ({
    page,
    request,
  }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /');
    for (const path of [...contentPages.map((p) => p.path), '/rundgang']) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('link[rel="canonical"], meta[property="og:image"]')).toHaveCount(0);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    }
    const titles = new Set<string>();
    for (const { path } of contentPages) {
      await page.goto(path);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(contentPages.length);
  });

  test('serves the favicons referenced in the head', async ({ page, request }) => {
    await page.goto('/');
    const icons = await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(icons).toEqual([
      '/favicon.ico',
      '/favicon.svg',
      '/favicon-32x32.png',
      '/favicon-16x16.png',
      '/apple-touch-icon.png',
    ]);
    const types: Record<string, RegExp> = {
      ico: /icon/,
      svg: /image\/svg\+xml/,
      png: /image\/png/,
    };
    for (const href of icons) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()['content-type'], href).toMatch(
        types[href.split('.').pop() ?? ''] ?? /./,
      );
    }
  });

  for (const path of [...contentPages.map((p) => p.path), '/rundgang']) {
    test(`${path} has no failed network requests`, async ({ page }) => {
      const failed: string[] = [];
      page.on('response', (response) => {
        if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
      });
      page.on('requestfailed', (request) => failed.push(`failed ${request.url()}`));
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(failed).toEqual([]);
    });
  }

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
    for (const href of hrefs) {
      const [path = '/', hash] = href.split('#');
      const response = await request.get(path);
      expect(response.status(), href).toBe(200);
      if (hash) expect(await response.text(), href).toContain(`id="${hash}"`);
    }
  });
});
