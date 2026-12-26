// FR-4058: an ordinary user reads the MODEL_STORE project through
// `scopedProjectsV2` instead of the domain-admin-only
// `domainV2.projects`, so the Model Store page no longer falls back to the
// "Model Store project not found" banner.
import { loginAsUser } from '../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Model Store - Regular User Access',
  {
    tag: [
      '@model-store',
      '@serving',
      '@functional',
      '@regression',
      '@requires-manager-v26.9',
    ],
  },
  () => {
    test('User can open the Model Store page without a project error', async ({
      page,
      request,
    }) => {
      // Read each body as it lands: a boot that reloads the page discards the
      // earlier document's bodies, so a later `response.json()` can fail.
      const projectQueryBodies: any[] = [];
      page.on('response', (response) => {
        if (
          response.url().includes('/gql') &&
          (response.request().postData() ?? '').includes(
            'ModelStoreListPageV2Query',
          )
        ) {
          response.json().then(
            (body) => projectQueryBodies.push(body),
            () => {},
          );
        }
      });

      await loginAsUser(page, request, { path: 'model-store' });
      await expect(page).toHaveURL(/\/model-store(\?|$)/);

      await expect.poll(() => projectQueryBodies.length).toBeGreaterThan(0);
      const projectQueryBody = projectQueryBodies.at(-1);
      expect(projectQueryBody.errors).toBeUndefined();
      expect(
        projectQueryBody.data?.scopedProjectsV2?.edges?.length ?? 0,
      ).toBeGreaterThan(0);

      await expect(
        page.getByRole('combobox', { name: 'Search filters' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Select' }).filter({
          hasText: 'Newest first',
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Refresh', exact: true }),
      ).toBeVisible();

      // Either the card grid (with its "1–N of M" pagination) or the empty state.
      await expect(
        page
          .getByText(/^\d+–\d+ of \d+$/)
          .or(page.getByText('No models found'))
          .first(),
      ).toBeVisible();
      await expect(page.getByText('Model Store project not found')).toHaveCount(
        0,
      );
    });
  },
);
