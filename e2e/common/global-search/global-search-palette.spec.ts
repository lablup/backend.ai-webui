// spec: global search palette (FR-3558) — open, search, and arrive
import { loginAsAdmin } from '../../utils/test-util';
import { test, expect, type Page } from '@playwright/test';

const palette = (page: Page) => page.getByRole('dialog', { name: 'Search' });

const searchInput = (page: Page) => palette(page).getByRole('combobox');

/** A result row, ignoring the body-match rows that repeat a page's own title. */
const resultRow = (page: Page, text: string) =>
  palette(page)
    .getByRole('option')
    .filter({ hasText: text })
    .filter({ hasNotText: 'Found in' })
    .first();

/**
 * `data-value` on a row is the hit id, which is the only text-free handle on
 * exactly which row is which — "Statistics" also appears in the breadcrumb of
 * that page's tab hits.
 */
const STATISTICS_PAGE_HIT = 'page:/project/:projectName/statistics';

/**
 * The hit id of the row the arrow keys are currently on. The highlight lives
 * on the input as `aria-activedescendant`, not on the row itself.
 */
const highlightedHit = (page: Page) =>
  expect.poll(async () => {
    const id = await searchInput(page).getAttribute('aria-activedescendant');
    if (!id) return null;
    return palette(page).locator(`[id="${id}"]`).getAttribute('data-value');
  });

const openPalette = async (page: Page) => {
  await page.getByTestId('button-global-search').click();
  await expect(palette(page)).toBeVisible();
};

const search = async (page: Page, query: string) => {
  await searchInput(page).fill(query);
};

/**
 * `mod` follows the page's platform, and the Desktop Chrome device reports
 * Windows client hints, so `ControlOrMeta` presses the wrong key on a Mac host.
 */
const openPaletteWithShortcut = async (page: Page) => {
  const mod = await page.evaluate(() => {
    const hinted = (navigator as any).userAgentData?.platform?.trim() ?? '';
    const platform =
      hinted && hinted.toLowerCase() !== 'unknown'
        ? hinted
        : navigator.platform;
    return /mac/i.test(platform) ? 'Meta' : 'Control';
  });
  await page.keyboard.press(`${mod}+k`);
  await expect(palette(page)).toBeVisible();
};

test.describe(
  'Global Search Palette - Navigation',
  { tag: ['@regression', '@global-search', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      // /summary replace-redirects to the project dashboard.
      await loginAsAdmin(page, request, { path: 'summary' });
      await expect(page.getByTestId('button-global-search')).toBeVisible({
        timeout: 15_000,
      });
    });

    test('user can open the palette, arrow-select a page hit and find it under Recent', async ({
      page,
    }) => {
      await test.step('open from the header button and close with Escape', async () => {
        await openPalette(page);
        await expect(
          palette(page).getByPlaceholder('Search pages, tabs, and settings'),
        ).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(palette(page)).toBeHidden();
      });

      await test.step('open with the keyboard shortcut', async () => {
        await openPaletteWithShortcut(page);
      });

      await test.step('arrow-select a page hit and land on that page', async () => {
        await search(page, 'Statistics');
        await expect(resultRow(page, 'Statistics')).toBeVisible();
        await page.keyboard.press('ArrowDown');
        await highlightedHit(page).toBe(STATISTICS_PAGE_HIT);
        await page.keyboard.press('Enter');
        // Anchored: the tab hits of this same page land on /statistics?tab=….
        await expect(page).toHaveURL(/\/statistics$/);
        await expect(palette(page)).toBeHidden();
      });

      await test.step('see the picked page under Recent when reopening', async () => {
        await openPaletteWithShortcut(page);
        await expect(
          palette(page)
            .getByRole('group', { name: 'Recent' })
            .getByRole('option')
            .filter({ hasText: 'Statistics' }),
        ).toBeVisible();
      });
    });

    test('user can select tab and setting hits and run the theme action', async ({
      page,
    }) => {
      await test.step('select a tab hit and land on the deep-linked tab', async () => {
        await openPalette(page);
        await search(page, 'Registries');
        await resultRow(page, 'Registries').click();
        await expect(page).toHaveURL(/\/admin\/environment\?.*tab=registry/);
        // Astryx `TabList` renders plain buttons in a `nav[aria-label="Tabs"]`;
        // the active one carries `aria-current="true"`.
        await expect(
          page
            .getByRole('navigation', { name: 'Tabs' })
            .getByRole('button', { name: 'Registries' }),
        ).toHaveAttribute('aria-current', 'true', { timeout: 15_000 });
      });

      await test.step('select a setting hit and arrive on the highlighted item', async () => {
        await openPalette(page);
        await search(page, 'Automatic Update Check');
        await resultRow(page, 'Automatic Update Check').click();
        // The param IS the highlight: it marks the item, then strips itself,
        // so only the mark and the stripped URL are asserted.
        await expect(
          page.getByTestId('items-automatic-update-check'),
        ).toHaveAttribute('data-arrival', 'true', { timeout: 15_000 });
        await expect(page).not.toHaveURL(
          /setting=userSettings\.AutomaticUpdateCheck/,
        );
        // The setting lives in a modal that would cover the header.
        await page.keyboard.press('Escape');
        await expect(
          page.getByTestId('items-automatic-update-check'),
        ).toBeHidden();
      });

      await test.step('run the theme action', async () => {
        const themeButton = page.getByTestId('button-theme');
        await expect(themeButton).toBeVisible({ timeout: 15_000 });
        const wasDark =
          (await themeButton.getAttribute('aria-label')) === 'Light mode';
        await openPalette(page);
        await search(
          page,
          wasDark ? 'Switch to light mode' : 'Switch to dark mode',
        );
        await palette(page)
          .locator(
            `[data-value="${wasDark ? 'action:theme-light' : 'action:theme-dark'}"]`,
          )
          .click();
        await expect(palette(page)).toBeHidden();
        await expect(themeButton).toHaveAttribute(
          'aria-label',
          wasDark ? 'Dark mode' : 'Light mode',
        );
      });
    });
  },
);
