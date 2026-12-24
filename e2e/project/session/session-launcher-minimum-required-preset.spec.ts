// spec: FR-3985 (#9747) — the resource step settles under the "Minimum requirements" preset
import { createAdminApiContext } from '../../utils/admin-api';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { test, expect, Page, APIRequestContext } from '@playwright/test';

const MINIMUM_REQUIRED_LABEL = 'Minimum requirements';
const MAXIMUM_UPDATE_DEPTH = 'Maximum update depth exceeded';

type ResourceFormValues = Record<string, unknown>;

/** Collects console errors so a test can assert the render loop never started. */
const collectConsoleErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
};

/** The launcher mirrors its form into `?formValues=`; read the resource slice. */
const readFormValuesFromUrl = (page: Page) => {
  const raw = new URL(page.url()).searchParams.get('formValues');
  return raw ? (JSON.parse(raw) as ResourceFormValues) : undefined;
};

const getResourcePresetSelect = (page: Page) =>
  page.getByRole('button', { name: 'Resource Presets' });

/** What the resource step shows: memory amount + unit and the SHMEM figure. */
const readVisibleResourceValues = async (page: Page) => ({
  memory: await page
    .getByRole('spinbutton', { name: 'Memory', exact: true })
    .inputValue(),
  memoryUnit: await page
    .getByRole('combobox', { name: 'Memory Unit' })
    .textContent(),
  shmem: await page
    .getByRole('img', { name: /Shared Memory \(SHMEM\)/ })
    .getAttribute('aria-label'),
});

// The launcher's first render waits on a dozen serial queries (~20 s here).
const LAUNCHER_RENDER_TIMEOUT = 60_000;

const openResourceStep = async (page: Page) => {
  await page
    .getByRole('button', { name: 'Next' })
    .click({ timeout: LAUNCHER_RENDER_TIMEOUT });
  await expect(getResourcePresetSelect(page)).toBeVisible({ timeout: 15000 });
};

/** Samples ~5 s on purpose: a render loop or a late rewrite shows up as drift. */
const sampleOverTime = async (check: () => Promise<void>) => {
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await check();
  }
};

const selectMinimumRequiredPreset = async (page: Page) => {
  await getResourcePresetSelect(page).click();
  await page
    .getByRole('option', { name: new RegExp(`^${MINIMUM_REQUIRED_LABEL}`) })
    .click();
  await expect(getResourcePresetSelect(page)).toContainText(
    MINIMUM_REQUIRED_LABEL,
  );
  await expect
    .poll(() => readFormValuesFromUrl(page)?.allocationPreset, {
      timeout: 10000,
    })
    .toBe('minimum-required');
};

test.describe(
  'SessionLauncher - Minimum Requirements Preset',
  { tag: ['@regression', '@session', '@functional'] },
  () => {
    let api: APIRequestContext | undefined;
    let createdFolderId: string | undefined;

    test.afterEach(async () => {
      if (!api) return;
      if (createdFolderId) {
        await api
          .delete('/func/folders', { data: { vfolder_id: createdFolderId } })
          .catch(() => undefined);
        await api
          .post('/func/folders/delete-from-trash-bin', {
            data: { vfolder_id: createdFolderId },
          })
          .catch(() => undefined);
      }
      await api.dispose();
      api = undefined;
      createdFolderId = undefined;
    });

    test('User can choose the Minimum requirements preset, see its values settle, open the sub-path picker, and keep a memory value written in another unit', async ({
      page,
      request,
    }) => {
      const consoleErrors = collectConsoleErrors(page);
      const folderName = `e2e-min-preset-path-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      api = await createAdminApiContext();
      const created = await api.post('/func/folders', {
        data: { name: folderName, usage_mode: 'general', permission: 'rw' },
      });
      expect(created.ok()).toBeTruthy();
      createdFolderId = (await created.json()).id;

      await loginAsAdmin(page, request, { path: 'session/start' });
      await openResourceStep(page);
      await selectMinimumRequiredPreset(page);

      let settled: ResourceFormValues | undefined;
      await test.step('the preset values stay unchanged after selecting it', async () => {
        // Let the image-minimum writes land, then require the step to stay put.
        await expect
          .poll(
            () =>
              String(
                (readFormValuesFromUrl(page)?.resource as ResourceFormValues)
                  ?.mem,
              ),
            { timeout: 10000 },
          )
          .toMatch(/^\d/);
        await page.waitForTimeout(1000);
        const settledVisible = await readVisibleResourceValues(page);
        settled = readFormValuesFromUrl(page);
        const settledResource = settled?.resource;
        await sampleOverTime(async () => {
          expect(await readVisibleResourceValues(page)).toEqual(settledVisible);
          expect(readFormValuesFromUrl(page)?.resource).toEqual(
            settledResource,
          );
        });
        await expect(getResourcePresetSelect(page)).toContainText(
          MINIMUM_REQUIRED_LABEL,
        );
      });

      await test.step('the sub-path picker of a mounted folder opens', async () => {
        await page
          .getByRole('button', { name: 'Go to step 3: Data & Storage' })
          .click();
        await page.getByRole('combobox', { name: 'Select Folder' }).click();
        await page
          .getByRole('option', { name: new RegExp(`^${folderName}\\b`) })
          .click();
        await page.keyboard.press('Escape');
        await expect(
          page.getByRole('listbox', { name: 'Select Folder' }),
        ).toBeHidden();

        const mountRow = page
          .getByRole('listitem')
          .filter({ has: page.getByRole('link', { name: folderName }) });
        await expect(mountRow).toBeVisible();
        const subpathPicker = mountRow.getByRole('combobox', {
          name: 'Subpath',
        });
        await expect(subpathPicker).toHaveText('Select a path');
        await subpathPicker.click();

        const pickerDialog = page.getByRole('dialog', {
          name: `Select a path in ${folderName}`,
        });
        await expect(pickerDialog).toBeVisible({ timeout: 15000 });
        await expect(
          pickerDialog.getByRole('button', { name: 'Select this location' }),
        ).toBeEnabled();
        await pickerDialog.getByRole('button', { name: 'Close' }).click();
        await expect(pickerDialog).toBeHidden();
        expect(
          consoleErrors.filter((error) => error.includes(MAXIMUM_UPDATE_DEPTH)),
        ).toEqual([]);
      });

      // Restore the launcher with the same minimum size spelled in MiB, as a
      // shared launcher URL would.
      const minimumMem = String(
        (settled?.resource as ResourceFormValues | undefined)?.mem ?? '',
      );
      const match = /^([\d.]+)g$/.exec(minimumMem);
      const mebibytes = match ? Number(match[1]) * 1024 : NaN;
      test.skip(
        !Number.isInteger(mebibytes),
        `Minimum memory "${minimumMem}" has no whole-MiB spelling on this server`,
      );
      await test.step('a restored MiB value equal to the minimum stays in MiB', async () => {
        const memInMiB = `${mebibytes}m`;
        const restored = {
          ...settled,
          allocationPreset: 'minimum-required',
          resource: {
            ...(settled?.resource as ResourceFormValues),
            mem: memInMiB,
          },
        };
        await navigateTo(
          page,
          `session/start?step=1&formValues=${encodeURIComponent(JSON.stringify(restored))}`,
        );
        await expect(getResourcePresetSelect(page)).toContainText(
          MINIMUM_REQUIRED_LABEL,
          { timeout: LAUNCHER_RENDER_TIMEOUT },
        );
        // Memory mounts (and joins the URL mirror) once the group's resource
        // slots load; only then can the pre-fix rewrite land.
        const memOfUrl = () =>
          (
            readFormValuesFromUrl(page)?.resource as
              ResourceFormValues | undefined
          )?.mem;
        await expect(
          page.getByRole('spinbutton', { name: 'Memory', exact: true }),
        ).toBeVisible({ timeout: LAUNCHER_RENDER_TIMEOUT });
        await expect.poll(memOfUrl, { timeout: 10000 }).toBeDefined();
        await sampleOverTime(async () => {
          expect(memOfUrl()).toBe(memInMiB);
        });
        await expect(
          page.getByRole('spinbutton', { name: 'Memory', exact: true }),
        ).toHaveValue(String(mebibytes));
        await expect(
          page.getByRole('combobox', { name: 'Memory Unit' }),
        ).toHaveText('MiB');
      });
    });
  },
);
