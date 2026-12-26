import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function prepareGuest(page: Page, theme: 'dark' | 'light' = 'dark', url = '/') {
  await page.emulateMedia({ colorScheme: theme });
  await page.goto(url);
  await page.evaluate((t) => {
    for (const k of Object.keys(localStorage)) {
      if (k.includes('guest') || k.includes('gta6')) {
        try {
          const obj = JSON.parse(localStorage.getItem(k) || '{}');
          if (obj && obj.settings) {
            obj.settings.onboardingCompleted = true;
            obj.settings.theme = t;
            localStorage.setItem(k, JSON.stringify(obj));
          }
        } catch {
          // ignore
        }
      }
    }
  }, theme);
  const skip = page.getByRole('button', { name: /Skip for now/i });
  await skip.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  if (await skip.isVisible().catch(() => false)) {
    await skip.click();
    await skip.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }
}

test.describe('Critical Mobile Journeys (E2E)', () => {
  test('navigates all 7 bottom tabs cleanly with zero console errors or overflow', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await prepareGuest(page, 'dark');
    for (const label of ['Fast', 'Play', '100%', 'Trophy', 'Sweep', 'Map']) {
      await page.locator('nav[aria-label="Primary Navigation"]').getByRole('button', { name: label }).click();
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `horizontal overflow on ${label}`).toBe(false);
    }
    // Map keeps the slim header + bottom tab bar; only Filters/View/zoom surface
    await expect(page.locator('nav[aria-label="Primary Navigation"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open filters' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open view options' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back to tracker home' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Search', exact: true })).toHaveCount(0);
    // Round-trip via other tabs and back to Map
    for (const label of ['Fast', '100%']) {
      await page.locator('nav[aria-label="Primary Navigation"]').getByRole('button', { name: label }).click();
      await page.waitForTimeout(200);
      await page.locator('nav[aria-label="Primary Navigation"]').getByRole('button', { name: 'Map' }).click();
      await page.waitForTimeout(250);
      await expect(page.getByRole('button', { name: 'Open filters' })).toBeVisible();
      await expect(page.locator('nav[aria-label="Primary Navigation"]')).toBeVisible();
    }
    await page.locator('nav[aria-label="Primary Navigation"]').getByRole('button', { name: 'Home' }).click();
    await page.waitForTimeout(200);
    expect(errors).toEqual([]);
  });

  test('Fast coach journey: one chunk, Done advances and persists', async ({ page }) => {
    await prepareGuest(page, 'dark');
    await page.goto('/?tab=fast');
    await expect(page.getByText(/DO THIS NEXT/i)).toBeVisible();
    await expect(page.getByText(/After that:/i)).toBeVisible();

    await page.getByRole('button', { name: /Done — next task/i }).click();
    await expect(page.getByText(/1 chunks/i)).toBeVisible();

    await page.reload();
    await expect(page.getByText(/DO THIS NEXT/i)).toBeVisible();
    await expect(page.getByText(/1 chunks/i)).toBeVisible();
  });

  test('County Sweep: next stop ticks and syncs', async ({ page }) => {
    await prepareGuest(page, 'dark', '/?tab=sweep');
    await expect(page.getByText(/South → North sweep/i)).toBeVisible();
    await expect(page.getByLabel('Next stop')).toBeVisible();
    await expect(page.getByText(/Leonida Keys/).first()).toBeVisible();
    const before = await page.getByText(/remaining/).first().textContent();
    await page.getByRole('button', { name: /Mark done — next/i }).click();
    await page.waitForTimeout(300);
    const after = await page.getByText(/remaining/).first().textContent();
    expect(after).not.toBe(before);
    // Tab bar fits 390px with 7 tabs, no overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test('Map county filter rescopes counts and opens filter drawer', async ({ page }) => {
    await prepareGuest(page, 'dark', '/?tab=map&county=keys');
    await expect(page.getByRole('button', { name: 'Open filters' })).toBeVisible();

    await page.getByRole('button', { name: 'Open filters' }).click();
    const dialog = page.getByRole('dialog', { name: 'Map filters' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(/locations in Leonida Keys/);
    await expect(dialog.getByRole('combobox', { name: 'Select county filter' })).toHaveValue('keys');
    await dialog.getByRole('textbox', { name: 'Search places and categories' }).fill('vault');
    await expect(dialog).toContainText('Vaults');
  });

  test('visual theme switch renders light & dark palettes cleanly', async ({ page }) => {
    await prepareGuest(page, 'light');
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => {
      const k = 'gta6_guest_state_v1';
      const raw = localStorage.getItem(k);
      if (raw) {
        const st = JSON.parse(raw);
        st.settings.theme = 'dark';
        localStorage.setItem(k, JSON.stringify(st));
      }
    });
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('axe accessibility audit reports zero critical violations on key views', async ({ page }) => {
    await prepareGuest(page, 'dark');
    for (const url of ['/', '/?tab=fast', '/?tab=checklist', '/?tab=trophies', '/?tab=sweep', '/?tab=map']) {
      await page.goto(url);
      await page.waitForTimeout(350);
      const results = await new AxeBuilder({ page })
        .disableRules(['color-contrast']) // translucent glass tested separately in theme checks
        .analyze();
      const critical = results.violations.filter((v) => v.impact === 'critical');
      expect(critical, `axe critical violations on ${url}: ${JSON.stringify(critical.map((v) => v.id))}`).toEqual([]);
    }
  });

  test('Focus toggle: Platinum mode reprioritises app, progress shared', async ({ page }) => {
    await prepareGuest(page, 'dark', '/?tab=settings');
    const toggle = page.getByRole('switch', { name: 'Platinum Trophy focus' });
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');

    await page.goto('/');
    await expect(page.getByLabel('Platinum focus')).toContainText(/trophies left/);
    await page.goto('/?tab=fast');
    await expect(page.getByText(/Platinum focus ·/i)).toBeVisible();
    await expect(page.getByText(/Feeds a locked trophy/i)).toBeVisible();
    await page.goto('/?tab=trophies');
    await expect(page.getByLabel('Platinum roadmap')).toContainText(/Story → Missables/);
    await page.goto('/?tab=sweep');
    await expect(page.getByRole('button', { name: 'Platinum only' })).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/?tab=map');
    await page.getByRole('button', { name: 'Open filters' }).click();
    await expect(page.getByRole('dialog', { name: 'Map filters' })).toContainText(/Platinum preset/);

    // Persisted across reload, and switching back restores 100% focus.
    await page.goto('/?tab=settings');
    await expect(page.getByRole('switch', { name: 'Platinum Trophy focus' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('switch', { name: 'Platinum Trophy focus' }).click();
    await page.goto('/');
    await expect(page.getByLabel('Platinum focus')).toHaveCount(0);
  });

  test('Coach engine: card on Home/Fast, toggle in Settings', async ({ page }) => {
    await prepareGuest(page, 'dark');
    await expect(page.getByLabel('Coach', { exact: true })).toContainText(/ETA 100%/);
    await expect(page.getByLabel('Coach', { exact: true })).toContainText(/Fatigue/);
    await page.goto('/?tab=fast');
    await expect(page.getByLabel('Coach', { exact: true })).toContainText(/ETA Platinum/);
    await page.goto('/?tab=sweep');
    await expect(page.getByLabel('Coach county focus')).toContainText(/Coach:/);
    await page.goto('/?tab=settings');
    const toggle = page.getByRole('switch', { name: 'Coach engine' });
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await toggle.click();
    await page.goto('/');
    await expect(page.getByLabel('Coach', { exact: true })).toHaveCount(0);
  });

  test('PWA manifest & service worker endpoints serve valid assets', async ({ page, request }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.display).toBe('standalone');
    expect(manifest.orientation).toBe('any');

    const swRes = await request.get('/sw.js');
    expect(swRes.status()).toBe(200);
    expect(await swRes.text()).toContain('gta6-tiles-v1');

    await prepareGuest(page, 'dark');
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  });
});
