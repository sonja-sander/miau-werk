import { expect, test, type Locator } from '@playwright/test';

/** Computed style snapshot of an element (or its pseudo element). */
async function styleOf(locator: Locator, pseudo?: string) {
  return locator.evaluate((element, pseudoElement) => {
    const style = getComputedStyle(element, pseudoElement);
    const box = element.getBoundingClientRect();
    return {
      color: style.color,
      background: style.backgroundColor,
      decoration: style.textDecorationColor,
      transform: style.transform,
      animation: style.animationName,
      size: `${box.width}x${box.height}`,
    };
  }, pseudo ?? null);
}

test.describe('hover states (fine pointer)', () => {
  test.skip(({ isMobile }) => isMobile, 'hover effects are limited to fine pointers');

  const cases: {
    name: string;
    path: string;
    selector: string;
    pseudo?: string;
    property: 'color' | 'background' | 'decoration' | 'transform' | 'animation';
  }[] = [
    { name: 'primary button', path: '/', selector: 'header .btn--solid', property: 'background' },
    { name: 'light button', path: '/', selector: '.hero .btn--light', property: 'background' },
    { name: 'outline button', path: '/', selector: '.hero .btn--outline', property: 'background' },
    {
      name: 'navigation link',
      path: '/',
      selector: 'header .nav a[href="/marken"]',
      pseudo: '::after',
      property: 'transform',
    },
    { name: 'text link', path: '/', selector: 'main .lnk', property: 'animation' },
    { name: 'footer link', path: '/', selector: 'footer a', property: 'decoration' },
    { name: 'FAQ question', path: '/termin', selector: '.faq summary', property: 'color' },
  ];

  for (const { name, path, selector, pseudo, property } of cases) {
    test(`${name} changes on hover without layout shift`, async ({ page }) => {
      await page.goto(path);
      const element = page.locator(selector).first();
      await element.scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
      const before = await styleOf(element, pseudo);
      await element.hover();
      await expect
        .poll(async () => (await styleOf(element, pseudo))[property])
        .not.toBe(before[property]);
      expect((await styleOf(element)).size).toBe(before.size);
    });
  }

  test('collection cards are clickable as a whole', async ({ page }) => {
    await page.goto('/');
    // A real click on the photo: the stretched card link sits on top and receives it.
    const photoBox = page.locator('.card').first().locator('.card-img');
    await photoBox.scrollIntoViewIfNeeded();
    const photo = await photoBox.boundingBox();
    if (!photo) throw new Error('card photo not rendered');
    await page.mouse.click(photo.x + photo.width / 2, photo.y + photo.height / 2);
    await expect(page).toHaveURL(/\/kuechenausstellung#sage$/);
  });
});

test.describe('focus, active and disabled states', () => {
  test('keyboard focus shows a visible ring', async ({ page }) => {
    await page.goto('/termin');
    await page.locator('#name').focus();
    await page.keyboard.press('Shift+Tab');
    const focused = page.locator(':focus-visible');
    await expect(focused).toHaveCount(1);
    const outline = await focused.evaluate((element) => getComputedStyle(element).outlineStyle);
    expect(outline).toBe('solid');
  });

  test('the demo submit button is disabled and explained', async ({ page }) => {
    await page.goto('/termin');
    const button = page.getByRole('button', { name: 'TERMIN ANFRAGEN' });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-describedby', 'demo-note');
    await expect(button).toHaveCSS('cursor', 'not-allowed');
    await expect(page.locator('#demo-note')).toContainText('es werden keine Anfragen versendet');
  });
});
