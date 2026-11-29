import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { contentPages } from './routes';

test.describe('accessibility (axe, WCAG 2.2 A/AA)', () => {
  // Audit the final state: mid-animation opacity would distort colour-contrast results.
  test.use({ reducedMotion: 'reduce' });

  for (const { path } of contentPages) {
    test(`${path} has no detectable violations`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const violations = results.violations.map(
        (violation) =>
          `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
      );
      expect(violations).toEqual([]);
    });
  }

  test('mobile menu has no detectable violations when open', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    await page.locator('summary.burger').click();
    const results = await new AxeBuilder({ page }).include('header').analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);
  });
});
