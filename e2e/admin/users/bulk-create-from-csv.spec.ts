// Wiring of the CSV preview; the validation matrix is BulkCreateUserFromCSVModal.test.tsx.
import { getE2EDomainName, getE2EProjectName } from '../../utils/e2e-scope';
import { loginAsAdmin } from '../../utils/test-util';
import test, { expect, Page } from '@playwright/test';
import { readFileSync } from 'fs';
import path from 'path';

const SAMPLES_DIR = path.resolve(
  __dirname,
  '../../../test-fixtures/csv-samples',
);
/** `credential.UploadCSVFile` — the dropzone `FileInput`'s field label. */
const UPLOAD_FIELD_LABEL = 'Click or drag a CSV file to this area to upload';

/** Astryx `ToastViewport`'s `role="region"` — the visible toasts live here. */
function toastViewport(page: Page) {
  return page.getByRole('region', { name: 'Notifications' });
}

async function openBulkCreateCSVModal(page: Page) {
  await expect(page.getByRole('button', { name: 'Create User' })).toBeVisible({
    timeout: 15000,
  });
  // Click the "More" dropdown trigger — scoped to the Astryx `ButtonGroup`
  // (role="group", aria-label="Create User") that wraps it alongside the
  // "Create User" button, to avoid matching unrelated "More" buttons.
  const createUserGroup = page.getByRole('group', { name: 'Create User' });
  await createUserGroup.getByRole('button', { name: 'More' }).click();
  await page
    .getByRole('menuitem', { name: 'Bulk Create Users from CSV' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Bulk Create Users from CSV' }),
  ).toBeVisible({ timeout: 5000 });
}

// Fixture headers (field keys, aliases and the Korean export labels) whose
// value names a domain or a project.
const DOMAIN_COLUMNS = new Set(['domain_name', 'domain', '도메인']);
const PROJECT_COLUMNS = new Set(['project_name', 'project', '프로젝트']);

/**
 * The fixtures write `default` for the domain and project; the e2e admin's
 * own domain and project are not `default` on every cluster. Replace exactly
 * those cells (other columns, e.g. `resource_policy`, keep `default`). The
 * fixtures are plain comma-separated with no quoted commas in these columns.
 */
async function withRunScope(csv: string): Promise<string> {
  const [header, ...rows] = csv.split(/\r?\n/);
  const columns = header
    .replace(/^\uFEFF/, '')
    .split(',')
    .map((column) => column.trim().toLowerCase());
  const domainIndexes = columns.flatMap((c, i) =>
    DOMAIN_COLUMNS.has(c) ? [i] : [],
  );
  const projectIndexes = columns.flatMap((c, i) =>
    PROJECT_COLUMNS.has(c) ? [i] : [],
  );
  if (domainIndexes.length === 0 && projectIndexes.length === 0) return csv;
  const domainName = domainIndexes.length ? await getE2EDomainName() : '';
  const projectName = projectIndexes.length ? await getE2EProjectName() : '';
  const replaced = rows.map((row) => {
    const cells = row.split(',');
    for (const i of domainIndexes) {
      if (cells[i] === 'default') cells[i] = domainName;
    }
    for (const i of projectIndexes) {
      if (cells[i] === 'default') cells[i] = projectName;
    }
    return cells.join(',');
  });
  return [header, ...replaced].join('\n');
}

async function uploadCSV(page: Page, filename: string) {
  const dialog = page.getByRole('dialog', {
    name: 'Bulk Create Users from CSV',
  });
  // The empty-state picker is Astryx `FileInput` (`mode="dropzone"`), whose
  // `<label>` points at its native `<input type="file">` (FieldLabel renders
  // `htmlFor={inputID}`). The label also names FileInput's visually-hidden
  // trigger button, so narrow to the input — that also excludes the sibling
  // hidden `<input type="file">` backing the "Replace File" button.
  const fileInput = dialog
    .getByLabel(UPLOAD_FIELD_LABEL)
    .and(dialog.locator('input[type="file"]'));
  const csv = readFileSync(path.join(SAMPLES_DIR, filename), 'utf-8');
  await fileInput.setInputFiles({
    name: filename,
    mimeType: 'text/csv',
    buffer: Buffer.from(await withRunScope(csv), 'utf-8'),
  });
}

/** Read stat numbers from the preview bar by label text */
async function getStat(page: Page, label: string): Promise<number> {
  const dialog = page.getByRole('dialog', {
    name: 'Bulk Create Users from CSV',
  });
  // BAIPanelItem renders the title span first, then the numeric value span
  // (nested inside a flex wrapper). Find the title, then read the value span.
  const labelEl = dialog.getByText(label, { exact: true });
  await expect(labelEl).toBeVisible({ timeout: 8000 });
  const container = labelEl.locator('..');
  // The label is the first span; the numeric value is the last span.
  const numText = await container.locator('span').last().textContent();
  const parsed = parseInt(numText ?? '', 10);
  if (Number.isNaN(parsed)) {
    throw new Error(
      `Failed to parse numeric stat for label "${label}" (got "${numText ?? ''}")`,
    );
  }
  return parsed;
}

async function closeModal(page: Page) {
  await page
    .getByRole('dialog', { name: 'Bulk Create Users from CSV' })
    .getByRole('button', { name: 'Cancel' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Bulk Create Users from CSV' }),
  ).not.toBeVisible({ timeout: 5000 });
}

test.describe(
  'Bulk Create Users from CSV — validation',
  { tag: ['@credential', '@functional', '@fr-1818'] },
  () => {
    test('admin sees the CSV preview validate rows and apply the global default password', async ({
      page,
      request,
    }) => {
      await loginAsAdmin(page, request, { path: 'credential?tab=users' });

      await test.step('a valid CSV loads with every row ready', async () => {
        await openBulkCreateCSVModal(page);
        await uploadCSV(page, '01-valid-all-fields.csv');
        expect(await getStat(page, 'rows loaded')).toBe(5);
        expect(await getStat(page, 'with errors')).toBe(0);
        expect(await getStat(page, 'ready to create')).toBe(5);
        await expect(
          page.getByRole('button', { name: /Create \d+ user/ }),
        ).toBeEnabled();
        await closeModal(page);
      });

      await test.step('the global default password fills a passwordless CSV', async () => {
        await openBulkCreateCSVModal(page);
        await uploadCSV(page, '18-export-no-password-column.csv');
        expect(await getStat(page, 'rows loaded')).toBe(2);
        expect(await getStat(page, 'with errors')).toBe(2);
        expect(await getStat(page, 'ready to create')).toBe(0);
        await expect(
          page.getByRole('button', { name: /Create \d+ user/ }),
        ).toBeDisabled();
        await expect(toastViewport(page).getByRole('alert')).toHaveCount(0);
        await expect(toastViewport(page).getByRole('status')).toHaveCount(0);

        const dialog = page.getByRole('dialog', {
          name: 'Bulk Create Users from CSV',
        });
        // `BAIFormItem` (`.uic-form-item`) labelled "Password" in Global defaults.
        const defaultPasswordInput = dialog
          .locator('.uic-form-item')
          .filter({ has: page.getByText('Password', { exact: true }) })
          .locator('input');
        await defaultPasswordInput.fill('Password!23');

        await expect.poll(() => getStat(page, 'with errors')).toBe(0);
        await expect.poll(() => getStat(page, 'ready to create')).toBe(2);
        await expect(
          page.getByRole('button', { name: /Create \d+ user/ }),
        ).toBeEnabled();
        await closeModal(page);
      });

      await test.step('a CSV without a required column is refused with a toast', async () => {
        await openBulkCreateCSVModal(page);
        await uploadCSV(page, '12-error-missing-required-columns.csv');
        await expect(
          toastViewport(page).getByText(
            'The CSV file is missing required columns',
          ),
        ).toBeVisible();
        await expect(
          page
            .getByRole('dialog', { name: 'Bulk Create Users from CSV' })
            .getByText('rows loaded'),
        ).toBeHidden();
        await closeModal(page);
      });
    });
  },
);
