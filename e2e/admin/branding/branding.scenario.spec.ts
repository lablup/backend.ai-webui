// Scenario tests of the Branding feature (rules: e2e/README.md).
import { resolveE2EParts } from '../../e2e-parts';
import { apiGql, test } from '../../utils/scenario-api';
import { type Cleanup } from '../../utils/scenario-project';
import {
  getSideNavItem,
  loginAsAdmin,
  modifyConfigToml,
  navigateTo,
} from '../../utils/test-util';
import { type APIRequestContext, expect, type Page } from '@playwright/test';

const ROUTE = { type: 'route', description: '/admin/branding' };

type Fragment = {
  entityId: string;
  settings: Record<string, { appearance?: Appearance }>;
};
type Appearance = {
  branding?: { logo?: { src?: string } };
  theme?: { families?: { default?: { seeds?: { accent?: unknown } } } };
};

/** The installation's public document of branding per domain. */
const publicFragment = async () => {
  const { adminAppConfigFragments } = await apiGql<{
    adminAppConfigFragments: { items: (Fragment & { name: string })[] };
  }>(
    `{ adminAppConfigFragments(filter: { scopeType: { equals: PUBLIC } }, limit: 100) {
         items { entityId name settings }
       } }`,
  );
  return adminAppConfigFragments.items.find(
    (item) => item.name === 'publicConfigByDomain',
  );
};

/** The `default` domain's entry, as it is saved now. */
const savedDomain = async () => (await publicFragment())?.settings?.default;

/** Puts the `default` domain's entry back as it was, and checks that it is. */
const restoreAfter = async (cleanup: Cleanup) => {
  const before = await publicFragment();
  const entry = before?.settings?.default;
  cleanup(async () => {
    const now = await publicFragment();
    if (!now) return;
    if (!before) {
      await apiGql(
        `mutation ($id: UUID!) { purgeAppConfigFragment(id: $id) { entityId } }`,
        { id: now.entityId },
      );
    } else {
      await apiGql(
        `mutation ($id: UUID!, $input: UpdateAppConfigFragmentInput!) {
           updateAppConfigFragment(id: $id, input: $input) { entityId }
         }`,
        {
          id: now.entityId,
          input: entry ? { set: { default: entry } } : { unset: ['default'] },
        },
      );
    }
    expect(await savedDomain()).toEqual(entry);
  });
};

const LOGO =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="24"><text y="18">e2e</text></svg>';

/** The path field of the light mode logo. */
const logoPath = (page: Page) =>
  page
    .getByTestId('group-logo-customization')
    .locator('div')
    .filter({ has: page.getByText('Light Mode Logo', { exact: true }) })
    .filter({ has: page.getByRole('textbox') })
    .last()
    .getByRole('textbox');

/**
 * Signs in on a WebUI that names its domain, as the webserver's config.toml
 * does, so the page reads that domain's saved branding. This one's does not.
 */
const signInToDomain = async (page: Page, request: APIRequestContext) => {
  await modifyConfigToml(page, request, {
    general: { apiDomainName: 'default' },
  });
  await loginAsAdmin(page, request);
};

const openBranding = async (page: Page) => {
  await navigateTo(page, 'admin/branding');
  await expect(logoPath(page)).toBeVisible();
};

test.describe('Branding scenarios', { tag: ['@branding'] }, () => {
  // Both read and one writes the domain's branding.
  test.describe.configure({ mode: 'default' });
  test.skip(
    !resolveE2EParts(process.env.E2E_PART).includes('admin'),
    'changes server-global settings; runs only with E2E_PART=admin',
  );

  test.fixme(
    'Admin can change the logo and theme and apply them to the domain',
    {
      tag: ['@scenario', '@sc:branding.apply'],
      annotation: [
        ROUTE,
        {
          type: 'fixme',
          description:
            'The WebUI reads the public settings from /func/v2/app-config/public/get, which the v2 manager does not serve, so applied branding never shows after a reload.',
        },
      ],
    },
    async ({ page, request, cleanup }) => {
      await signInToDomain(page, request);
      await openBranding(page);
      await restoreAfter(cleanup);

      await logoPath(page).fill(LOGO);
      await logoPath(page).press('Enter');
      await page
        .getByTestId('group-theme-customization')
        .getByRole('button', { name: /^#/ })
        .first()
        .click();
      const hex = page.getByRole('textbox', { name: 'Hex value' });
      await hex.fill('#00875A');
      await hex.press('Enter');
      await page.keyboard.press('Escape');

      await page.getByRole('button', { name: 'Apply', exact: true }).click();
      // The page reloads once the document is written.
      const reloaded = page.waitForEvent('load');
      await page
        .getByRole('alertdialog', { name: 'Apply Theme to Domain' })
        .getByRole('button', { name: 'Apply', exact: true })
        .click();
      await reloaded;

      await expect(logoPath(page)).toHaveValue(LOGO);
      await expect(page.locator(`img[src='${LOGO}']`).first()).toBeVisible();
      const appearance = (await savedDomain())?.appearance;
      expect(appearance?.branding?.logo?.src).toBe(LOGO);
      expect(
        JSON.stringify(appearance?.theme?.families?.default?.seeds?.accent),
      ).toMatch(/#00875a/i);
    },
  );

  test(
    'Admin can create a branding draft and discard it',
    { tag: ['@scenario', '@sc:branding.discard-draft'], annotation: [ROUTE] },
    async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await openBranding(page);
      const before = await savedDomain();
      const applied = await logoPath(page).inputValue();

      await logoPath(page).fill(LOGO);
      await logoPath(page).press('Enter');
      await expect(page.locator(`img[src='${LOGO}']`).first()).toBeVisible();

      await getSideNavItem(page, 'Dashboard').click();
      await page
        .getByRole('alertdialog', { name: 'Leave without applying the theme?' })
        .getByRole('button', { name: 'Discard', exact: true })
        .click();
      await expect(page).toHaveURL(/\/admin\/dashboard/);

      await openBranding(page);
      await expect(logoPath(page)).toHaveValue(applied);
      await expect(page.locator(`img[src='${LOGO}']`)).toHaveCount(0);
      expect(await savedDomain()).toEqual(before);
    },
  );
});
