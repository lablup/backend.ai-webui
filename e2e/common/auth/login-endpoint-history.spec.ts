import { modifyConfigToml, webuiEndpoint } from '../../utils/test-util';
import { test, expect, Locator, Page } from '@playwright/test';

// Saved endpoints are what `backendaioptions.set('endpoints', …)` writes after a
// successful login; seeding the same key skips the login round-trips.
const ENDPOINTS_STORAGE_KEY = 'backendaiwebui.settings.user.endpoints';
const SAVED_ENDPOINTS = [
  'https://api.example.com',
  'https://staging.example.com',
  'https://cluster-a.example.com',
];

/**
 * The endpoint step's field (config.toml pins no endpoint here, #10872); a
 * server already confirmed is changed through "Change endpoint".
 */
async function endpointField(page: Page) {
  const input = page.getByTestId('login-endpoint-step-input');
  const changeEndpoint = page.getByTestId('login-change-endpoint');
  await expect(input.or(changeEndpoint).first()).toBeVisible({
    timeout: 15_000,
  });
  if (!(await input.isVisible())) await changeEndpoint.click();
  await expect(input).toBeVisible();
  return input;
}

/**
 * The bounding box of `locator` once the animations moving it have finished.
 * The login dialog opens with a zoom-in animation (a CSS scale), so a box read
 * right after the form appears is still scaled down (e.g. 344x31 instead of
 * 352x32) and grows a few pixels later without any layout change. Wait for
 * every finite animation on the element or one of its ancestors first.
 */
async function settledBoundingBox(locator: Locator) {
  await locator.evaluate((element) =>
    Promise.all(
      element.ownerDocument
        .getAnimations()
        .filter((animation) => {
          const target = (animation.effect as KeyframeEffect | null)?.target;
          const iterations = animation.effect?.getTiming().iterations;
          return (
            !!target && target.contains(element) && iterations !== Infinity
          );
        })
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
  return locator.boundingBox();
}

function endpointRow(page: Page, endpoint: string) {
  return page.getByRole('listitem').filter({ hasText: endpoint });
}

function deleteButton(page: Page, endpoint: string) {
  return page.getByRole('button', { name: `Delete: ${endpoint}`, exact: true });
}

test.describe(
  'Login - endpoint history list',
  { tag: ['@regression', '@auth', '@functional'] },
  () => {
    test.beforeEach(async ({ page, request }) => {
      await modifyConfigToml(page, request, {
        general: {
          connectionMode: 'SESSION',
          apiEndpoint: '',
          apiEndpointText: '',
        },
      });
      // Init scripts run on every navigation, so seed only once per context:
      // a reload must see what the app itself wrote since.
      await page.addInitScript(
        ([key, endpoints]) => {
          if (localStorage.getItem(key as string) === null) {
            localStorage.setItem(key as string, JSON.stringify(endpoints));
          }
        },
        [ENDPOINTS_STORAGE_KEY, SAVED_ENDPOINTS] as const,
      );
      await page.goto(webuiEndpoint);
    });

    test('user can browse, pick and delete saved endpoints under the endpoint field', async ({
      page,
    }) => {
      const input = await endpointField(page);

      await test.step('open the list without moving the rest of the endpoint step', async () => {
        // Nothing is listed until the field takes focus.
        await expect(deleteButton(page, SAVED_ENDPOINTS[0])).toBeHidden();
        const continueButton = page.getByTestId('login-endpoint-step-continue');
        const before = {
          login: await settledBoundingBox(continueButton),
          input: await settledBoundingBox(input),
        };
        await input.focus();
        // The list floats over the dialog, so opening it must not re-centre it.
        // Reading the settled boxes also catches a shift that lands late.
        await expect(endpointRow(page, SAVED_ENDPOINTS[0])).toBeVisible();
        expect(await settledBoundingBox(continueButton)).toEqual(before.login);
        expect(await settledBoundingBox(input)).toEqual(before.input);
      });

      await test.step('see every saved endpoint with its delete button', async () => {
        for (const endpoint of SAVED_ENDPOINTS) {
          await expect(endpointRow(page, endpoint)).toBeVisible();
          await expect(deleteButton(page, endpoint)).toBeVisible();
        }
      });

      await test.step('move into the list with the arrow key and back with Escape', async () => {
        await page.keyboard.press('ArrowDown');
        await expect(input).not.toBeFocused();
        await expect(
          page.getByRole('listitem').getByRole('button').first(),
        ).toBeFocused();
        // Escape leaves the list for the field and closes it.
        await page.keyboard.press('Escape');
        await expect(input).toBeFocused();
        await expect(deleteButton(page, SAVED_ENDPOINTS[0])).toBeHidden();
      });

      await test.step('fill the field by picking a saved endpoint', async () => {
        await input.blur();
        await input.focus();
        await endpointRow(page, SAVED_ENDPOINTS[1]).click();
        await expect(input).toHaveValue(SAVED_ENDPOINTS[1]);
        // Picking a row closes the list.
        await expect(deleteButton(page, SAVED_ENDPOINTS[1])).toBeHidden();
      });

      await test.step('delete a saved endpoint without changing the field', async () => {
        await input.fill('https://typed.example.com');
        await input.blur();
        await input.focus();
        await deleteButton(page, SAVED_ENDPOINTS[1]).click();
        await expect(endpointRow(page, SAVED_ENDPOINTS[1])).toBeHidden();
        await expect(endpointRow(page, SAVED_ENDPOINTS[0])).toBeVisible();
        await expect(endpointRow(page, SAVED_ENDPOINTS[2])).toBeVisible();
        // The trash button must not also select its row.
        await expect(input).toHaveValue('https://typed.example.com');
      });

      await test.step('the deletion is persisted after a reload', async () => {
        await page.reload();
        await (await endpointField(page)).focus();
        await expect(endpointRow(page, SAVED_ENDPOINTS[0])).toBeVisible();
        await expect(endpointRow(page, SAVED_ENDPOINTS[1])).toBeHidden();
      });
    });
  },
);
