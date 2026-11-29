import { expect, test } from '@playwright/test';
import { contentPages, layoutWidths } from './routes';

// Viewport sweeps run once (desktop project); the mobile project covers touch behaviour elsewhere.
test.describe('responsive layout', () => {
  test.skip(({ isMobile }) => isMobile, 'width sweep runs in the desktop project');

  for (const width of layoutWidths) {
    test(`no horizontal overflow and fully covered photos at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const { path } of contentPages) {
        await page.goto(path);
        const result = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          uncovered: [...document.querySelectorAll<HTMLElement>('.ph')]
            .filter((box) => {
              const b = box.getBoundingClientRect();
              const i = box.querySelector('img')?.getBoundingClientRect();
              if (!i || b.height === 0) return true;
              return (
                i.left > b.left + 0.5 ||
                i.right < b.right - 0.5 ||
                i.top > b.top + 0.5 ||
                i.bottom < b.bottom - 0.5
              );
            })
            .map((box) => box.querySelector('img')?.alt ?? 'photo'),
        }));
        expect(result.scrollWidth, `${path} overflows`).toBeLessThanOrEqual(result.clientWidth);
        expect(result.uncovered, `${path} has uncovered photo boxes`).toEqual([]);
      }
    });
  }

  for (const width of [320, 390]) {
    test(`phone photos follow the layout system at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const fullBleed = ['.hero-img', '.phero-img', '.ov .img', '.rv-img', '.br-img', '.cta-img'];
      const contained = ['.card-img', '.col-img', '.pp-img', '.aside-img'];
      for (const { path } of contentPages) {
        await page.goto(path);
        for (const selector of fullBleed) {
          for (const box of await page.locator(selector).all()) {
            const b = await box.boundingBox();
            expect(b, `${path} ${selector}`).not.toBeNull();
            expect(Math.round(b?.x ?? -1), `${path} ${selector} left`).toBe(0);
            expect(Math.round(b?.width ?? 0), `${path} ${selector} width`).toBe(width);
          }
        }
        for (const selector of contained) {
          for (const box of await page.locator(selector).all()) {
            const b = await box.boundingBox();
            expect(Math.round(b?.x ?? -1), `${path} ${selector} left`).toBe(20);
          }
        }
      }
    });
  }

  test('buttons keep one line and one height down to 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const heights = new Set<number>();
    for (const { path } of contentPages) {
      await page.goto(path);
      for (const button of await page.locator('main .btn').all()) {
        const box = await button.boundingBox();
        if (box) heights.add(Math.round(box.height));
      }
    }
    expect([...heights]).toEqual([53]);
  });
});
