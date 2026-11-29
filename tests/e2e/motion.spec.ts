import { expect, test, type Page } from '@playwright/test';

const revealTargets =
  '[data-hero-item], [data-reveal]:not([data-reveal="image"]), [data-reveal="image"] img, [data-reveal-group] > *';

/**
 * Reveal targets that are still hidden. With `reachedOnly`, targets below the
 * viewport (not scrolled to yet, so legitimately hidden) are ignored.
 */
const hiddenTargets = (page: Page, reachedOnly = false) =>
  page.locator(revealTargets).evaluateAll(
    (elements, onlyReached) =>
      elements
        .filter(
          (element) => !onlyReached || element.getBoundingClientRect().top < window.innerHeight,
        )
        .filter((element) => {
          const style = getComputedStyle(element);
          return style.visibility === 'hidden' || Number(style.opacity) < 0.99;
        })
        .map((element) => element.tagName.toLowerCase() + '.' + element.className),
    reachedOnly,
  );

test.describe('motion', () => {
  test('hero entrance reveals all hero items and keeps the photo visible', async ({ page }) => {
    await page.goto('/');
    const photo = page.locator('[data-hero-image] img');
    expect(Number(await photo.evaluate((img) => getComputedStyle(img).opacity))).toBe(1);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
    for (const item of await page.locator('[data-hero-item]').all()) {
      await expect(item).toBeVisible();
      await expect(item).toHaveCSS('opacity', '1', { timeout: 3_000 });
      await expect(item).toHaveCSS('transform', 'none');
    }
  });

  test('scroll reveals start hidden and appear in place when scrolled into view', async ({
    page,
  }) => {
    await page.goto('/');
    const steps = page.locator('.grid[data-reveal-group] > li').first();
    await expect(steps).toHaveCSS('opacity', '0');
    const offsetBefore = await steps.evaluate((element) => (element as HTMLElement).offsetTop);
    await steps.scrollIntoViewIfNeeded();
    await expect(steps).toHaveCSS('opacity', '1', { timeout: 3_000 });
    await expect(steps).toHaveCSS('transform', 'none');
    const offsetAfter = await steps.evaluate((element) => (element as HTMLElement).offsetTop);
    expect(offsetAfter).toBe(offsetBefore);
  });

  test('image reveals settle from a subtle scale of at most 1.025', async ({ page }) => {
    await page.goto('/');
    const image = page.locator('[data-reveal="image"] img').first();
    await image.scrollIntoViewIfNeeded();
    const scales: number[] = [];
    for (let i = 0; i < 6; i++) {
      scales.push(
        await image.evaluate((img) => {
          const matrix = getComputedStyle(img).transform;
          return matrix === 'none' ? 1 : new DOMMatrix(matrix).a;
        }),
      );
      await page.waitForTimeout(120);
    }
    expect(Math.max(...scales)).toBeLessThanOrEqual(1.025);
    await expect(image).toHaveCSS('opacity', '1', { timeout: 3_000 });
  });

  test('fast scrolling to the end leaves no content hidden', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1_500);
    expect(await hiddenTargets(page)).toEqual([]);
  });

  test('content above a deep link target is shown immediately', async ({ page }) => {
    await page.goto('/kuechenausstellung#oak');
    await page.waitForTimeout(1_500);
    expect(await hiddenTargets(page, true)).toEqual([]);
  });

  test('reduced motion shows everything without animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/motion/);
    expect(await hiddenTargets(page)).toEqual([]);
  });

  test('content becomes visible even if the motion script fails to load', async ({ page }) => {
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/motion/, { timeout: 5_000 });
    expect(await hiddenTargets(page)).toEqual([]);
  });

  test('pages without animations do not load GSAP', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url());
    });
    await page.goto('/impressum');
    await expect(page.locator('html')).not.toHaveClass(/motion/);
    expect(scripts).toEqual([]);
  });
});

test.describe('motion without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all reveal targets are visible', async ({ page }) => {
    await page.goto('/');
    expect(await hiddenTargets(page)).toEqual([]);
  });
});
