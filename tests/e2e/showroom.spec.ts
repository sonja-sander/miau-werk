import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Headless Chromium renders WebGL 2 with SwiftShader.
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.describe.configure({ timeout: 90_000 });

const viewer = (page: Page) => page.locator('#viewer');
// Camera animations render with SwiftShader in CI; frames with the 7096px texture are slow.
const cameraExpect = expect.configure({ timeout: 20_000 });
const ALL_PANORAMAS = '**/panoramas/*.webp';
const HIGH_RES = '**/panoramas/kueche-photosphere.webp';

async function openTour(page: Page) {
  await page.goto('/rundgang');
  await expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 });
}

/** Camera as mirrored by the viewer script (degrees, zoom level 0–100). */
async function camera(page: Page) {
  return viewer(page).evaluate((element) => ({
    yaw: Number(element.dataset['yaw']),
    pitch: Number(element.dataset['pitch']),
    zoom: Number(element.dataset['zoom']),
  }));
}

test.describe('360° showroom', () => {
  test('initialises the panorama with the configured start view', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openTour(page);
    await expect(viewer(page).locator('canvas')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(/Sage Collection/);
    expect(await camera(page)).toEqual({ yaw: 298, pitch: -10, zoom: 25 });
    await expect(page.locator('[data-status]:not([hidden])')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('loads the viewer libraries only on the tour page', async ({ page }) => {
    // Measure the script responses the page actually receives (no extra requests).
    // The tour imports the viewer only after its WebGL probe, which can take longer than
    // the network-idle window on slow CI machines, so wait for the ready viewer instead.
    const scriptBytes = async (path: string, ready: () => Promise<void>) => {
      const sizes: Promise<number>[] = [];
      const listener = (response: import('@playwright/test').Response) => {
        if (response.request().resourceType() === 'script') {
          sizes.push(response.body().then((body) => body.length));
        }
      };
      page.on('response', listener);
      await page.goto(path);
      await ready();
      page.off('response', listener);
      return (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
    };
    const home = await scriptBytes('/', () => page.waitForLoadState('networkidle'));
    expect(home).toBeLessThan(200_000);
    const tour = await scriptBytes('/rundgang', () =>
      expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 }),
    );
    expect(tour).toBeGreaterThan(400_000);
  });

  test('shows the collection switcher with Sage active and the others coming soon', async ({
    page,
  }) => {
    await page.goto('/rundgang');
    const buttons = page
      .getByRole('navigation', { name: 'Küchen im Rundgang' })
      .getByRole('button');
    await expect(buttons).toHaveCount(3);
    await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(buttons.nth(1)).toBeDisabled();
    await expect(buttons.nth(1)).toContainText('folgt bald');
    await expect(buttons.nth(2)).toBeDisabled();
    await expect(buttons.nth(2)).toContainText('folgt bald');
  });

  test('zoom buttons change the zoom level and stop at the limits', async ({ page }) => {
    // Button logic only: instant zoom steps. Animated camera moves are covered by the
    // keyboard and reset tests; seven animated steps with the 7096px texture under
    // SwiftShader exceeded the test timeout on the CI runner.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openTour(page);
    const zoomIn = page.getByRole('button', { name: 'Hineinzoomen' });
    const zoomOut = page.getByRole('button', { name: 'Herauszoomen' });
    // Click step by step and wait for each animated zoom to settle before the next click.
    const zoomUntil = async (button: typeof zoomIn, limit: number) => {
      for (let step = 0; step < 10 && (await camera(page)).zoom !== limit; step++) {
        const before = (await camera(page)).zoom;
        await button.click();
        await cameraExpect.poll(async () => (await camera(page)).zoom).not.toBe(before);
        await page.waitForTimeout(400);
      }
    };
    await zoomUntil(zoomIn, 100);
    expect((await camera(page)).zoom).toBe(100);
    await expect(zoomIn).toBeDisabled();
    await expect(zoomOut).toBeEnabled();
    await zoomUntil(zoomOut, 0);
    expect((await camera(page)).zoom).toBe(0);
    await expect(zoomOut).toBeDisabled();
  });

  test('reset returns to the start view after dragging and zooming', async ({ page }) => {
    await openTour(page);
    const box = await viewer(page).boundingBox();
    if (!box) throw new Error('viewer not rendered');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 300, box.y + box.height / 2 + 80, { steps: 10 });
    await page.mouse.up();
    await page.getByRole('button', { name: 'Hineinzoomen' }).click();
    await cameraExpect.poll(async () => (await camera(page)).yaw).not.toBe(298);
    await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
    await cameraExpect.poll(() => camera(page)).toEqual({ yaw: 298, pitch: -10, zoom: 25 });
  });

  test('keyboard controls rotate and zoom while the viewer has focus', async ({ page }) => {
    await openTour(page);
    await viewer(page).focus();
    await page.keyboard.press('ArrowLeft');
    await cameraExpect.poll(async () => (await camera(page)).yaw).toBe(283);
    await page.keyboard.press('ArrowUp');
    await cameraExpect.poll(async () => (await camera(page)).pitch).toBe(0);
    await page.keyboard.press('+');
    await cameraExpect.poll(async () => (await camera(page)).zoom).toBe(40);
    await page.keyboard.press('Home');
    await cameraExpect.poll(() => camera(page)).toEqual({ yaw: 298, pitch: -10, zoom: 25 });
  });

  test('limits the vertical view to avoid the distorted poles, keeps 360° rotation', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openTour(page);
    await viewer(page).focus();
    for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowUp');
    // Visible range −60°…70°; at the start zoom (vertical FOV 75°) the centre stops at 32.5°.
    expect((await camera(page)).pitch).toBe(32.5);
    for (let i = 0; i < 24; i++) await page.keyboard.press('ArrowDown');
    expect((await camera(page)).pitch).toBe(-22.5);
    await page.keyboard.press('Home');
    for (let i = 0; i < 24; i++) await page.keyboard.press('ArrowRight');
    expect((await camera(page)).yaw).toBe(298);
  });

  test('hotspots stay anchored to the panorama while the camera moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openTour(page);
    await expect(page.locator('.hs')).toHaveCount(4);
    const island = page.locator('.hs[data-hotspot="kochinsel"]');
    const start = await island.boundingBox();
    await viewer(page).focus();
    await page.keyboard.press('ArrowRight');
    await cameraExpect
      .poll(async () => (await island.boundingBox())?.x ?? 0)
      .toBeLessThan((start?.x ?? 0) - 100);
    await page.keyboard.press('Home');
    await cameraExpect
      .poll(async () => Math.abs(((await island.boundingBox())?.x ?? 0) - (start?.x ?? 0)))
      .toBeLessThan(2);
  });

  test('a hotspot opens an accessible material dialog and returns focus', async ({ page }) => {
    await openTour(page);
    const dialog = page.getByRole('dialog');
    const island = page.locator('.hs[data-hotspot="kochinsel"]');
    await expect(island).toHaveAccessibleName('Kochinsel · Marmor');
    await island.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading')).toHaveText('Marmor, weiß geädert');
    await expect(dialog.locator('dt')).toHaveCount(3);

    const results = await new AxeBuilder({ page }).include('dialog').analyze();
    expect(results.violations.map((violation) => violation.id)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(island).toBeFocused();

    // Keyboard: from the viewer, Tab reaches the hotspots and Enter opens the dialog.
    await viewer(page).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('.hs').first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Materialdetails schließen' }).click();
    await expect(dialog).toBeHidden();
  });

  test('shows an error with retry when the panorama cannot be loaded', async ({ page }) => {
    await page.route(ALL_PANORAMAS, (route) => route.fulfill({ status: 404, body: '' }));
    await page.goto('/rundgang');
    await expect(viewer(page)).toHaveAttribute('data-state', 'error', { timeout: 60_000 });
    const alert = page.locator('[data-status="error"]');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('konnte nicht geladen werden');
    await expect(page.getByRole('button', { name: 'Ansicht zurücksetzen' })).toBeDisabled();

    await page.unroute(ALL_PANORAMAS);
    await page.getByRole('button', { name: 'Erneut versuchen' }).click();
    await expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 });
    await expect(alert).toBeHidden();
  });

  test('downloads exactly one panorama variant suited to the device', async ({
    page,
    isMobile,
  }) => {
    const panoramas: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/panoramas/'))
        panoramas.push(request.url().split('/').pop() ?? '');
    });
    await openTour(page);
    // Desktop (1440px, fine pointer) gets the original, phones the 4096px variant.
    const expected = isMobile ? 'kueche-photosphere-4096.webp' : 'kueche-photosphere.webp';
    expect(panoramas).toEqual([expected]);
    await expect(viewer(page)).toHaveAttribute('data-variant', isMobile ? 'standard' : 'high');
  });

  test('uses the preview variant when the browser asks to save data', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'connection', {
        value: { saveData: true, effectiveType: '4g' },
      }),
    );
    await openTour(page);
    await expect(viewer(page)).toHaveAttribute('data-variant', 'preview');
  });

  test('falls back to a smaller variant when the chosen one fails', async ({ page }) => {
    test.skip(
      test.info().project.name !== 'desktop',
      'the high-resolution variant is desktop only',
    );
    await page.route(HIGH_RES, (route) => route.fulfill({ status: 500, body: '' }));
    await openTour(page);
    await expect(viewer(page)).toHaveAttribute('data-variant', 'standard');
  });

  test('offers a restart after the WebGL context is lost', async ({ page }) => {
    await openTour(page);
    await page.evaluate(() =>
      document
        .querySelector<HTMLCanvasElement>('#viewer canvas')
        ?.getContext('webgl2')
        ?.getExtension('WEBGL_lose_context')
        ?.loseContext(),
    );
    await expect(viewer(page)).toHaveAttribute('data-state', 'error');
    await expect(page.locator('[data-status="error"]')).toContainText('unterbrochen');
    await page.getByRole('button', { name: 'Erneut versuchen' }).click();
    await expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 });
  });

  test('falls back gracefully without WebGL 2', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error -- test override of an overloaded DOM method
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    await page.goto('/rundgang');
    await expect(viewer(page)).toHaveAttribute('data-state', 'unsupported');
    await expect(page.locator('[data-status="unsupported"]')).toBeVisible();
    await expect(page.locator('.preview img')).toBeVisible();
  });

  test('releases the viewer on pagehide and restores it from the back-forward cache', async ({
    page,
  }) => {
    await openTour(page);
    // Lifecycle events as fired when the page enters and leaves the back-forward cache.
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );
    await expect(viewer(page)).toHaveAttribute('data-state', 'idle');
    await expect(viewer(page).locator('canvas')).toHaveCount(0);
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    );
    await expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 });
    await expect(viewer(page).locator('canvas')).toHaveCount(1);

    // Real navigation away and back.
    await page.getByRole('link', { name: 'Zurück zur Ausstellung' }).click();
    await expect(page).toHaveURL(/\/kuechenausstellung$/);
    await page.goBack();
    await expect(viewer(page)).toHaveAttribute('data-state', 'ready', { timeout: 60_000 });
    await expect(viewer(page).locator('canvas')).toHaveCount(1);
  });

  test('has no detectable accessibility violations when ready', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openTour(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map(
        (violation) =>
          `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
      ),
    ).toEqual([]);
  });

  test('phones show dots without labels but keep the accessible names', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'mobile only');
    await openTour(page);
    const label = page.locator('[data-hotspot="kochinsel"] .hs-label');
    expect((await label.boundingBox())?.width ?? 0).toBeLessThanOrEqual(1);
    await expect(page.locator('.hs[data-hotspot="kochinsel"]')).toHaveAccessibleName(
      'Kochinsel · Marmor',
    );
    await expect(page.locator('.map')).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});

test.describe('360° showroom without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the still image, a notice and the materials as text', async ({ page }) => {
    await page.goto('/rundgang');
    await expect(page.locator('.preview img')).toBeVisible();
    // Playwright only stops script execution; its parser still treats <noscript> as raw
    // text, so the fallback is checked in the delivered markup.
    const fallback = await page.locator('noscript').innerHTML();
    expect(fallback).toContain('Für den 360°-Rundgang wird JavaScript benötigt.');
    expect(fallback.match(/<li/g)).toHaveLength(4);
    await expect(page.getByRole('link', { name: 'Zurück zur Ausstellung' })).toBeVisible();
  });
});
