// spec: e2e/.agent-output/test-plan-auto-scaling-rule-preset.md
// section: 9. Preset Selectability in the Auto-Scaling Rule Editor (Integration)
//
// The auto-scaling rule editor lives on the deployment detail page; the preset
// and an empty deployment are created through the admin API.
import { createAdminApiContext } from '../../../utils/admin-api';
import {
  createDeploymentShellViaApi,
  createPrometheusPresetViaApi,
} from '../../../utils/api/admin-deployments';
import { getE2EDomainName, getE2EProjectName } from '../../../utils/e2e-scope';
import { createTestResources } from '../../../utils/test-resources';
import { loginAsAdmin } from '../../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'Auto Scaling Rule Preset - Integration (Preset in Auto-Scaling Rule Editor)',
  {
    tag: [
      '@auto-scaling-rule-preset',
      '@admin',
      '@integration',
      '@requires-manager-v26.4',
    ],
  },
  () => {
    const resources = createTestResources();
    test.afterEach(() => resources.cleanup());

    // 9.1 + 9.2: picking the preset fills Metric Name. The manager only stores durations ('10m'),
    // which the editor's Number() cannot read, so Cooldown keeps its default.
    test('Superadmin can find a newly created preset in the auto-scaling rule editor Prometheus dropdown', async ({
      page,
      request,
    }) => {
      const presetName = resources.name(
        'prometheusQueryPreset',
        'e2e-preset-integration',
      );
      const deploymentName = resources.name(
        'deployment',
        'e2e-plan-preset-integration',
      );
      const api = await createAdminApiContext();
      let deploymentId: string;
      try {
        const [, id] = await Promise.all([
          createPrometheusPresetViaApi(api, {
            name: presetName,
            metricName: 'e2e_integration_metric',
            queryTemplate: 'rate(http_requests_total{job="e2e-test"}[5m])',
            timeWindow: '10m',
          }),
          createDeploymentShellViaApi(api, {
            name: deploymentName,
            domainName: await getE2EDomainName(api),
            projectName: await getE2EProjectName(api),
          }),
        ]);
        deploymentId = id;
      } finally {
        await api.dispose();
      }

      // "Add Rules" is on the Auto-scaling tab; only the open tab is mounted.
      await loginAsAdmin(page, request, {
        path: `admin/deployments/${deploymentId}?tab=auto-scaling`,
      });
      await expect(
        page.getByRole('heading', { level: 3, name: deploymentName }),
      ).toBeVisible({ timeout: 30000 });

      await page.getByRole('button', { name: 'Add Rules' }).click();
      const ruleModal = page.getByRole('dialog', {
        name: 'Add Auto Scaling Rule',
      });
      await expect(ruleModal).toBeVisible({ timeout: 20000 });

      const coolDown = ruleModal.getByRole('spinbutton', {
        name: 'Cooldown (s)',
      });
      await expect(coolDown).toHaveValue('300');
      await ruleModal.getByRole('combobox', { name: /Metric Source/ }).click();
      await page.getByRole('option', { name: 'Prometheus' }).click();
      // The searchable selector renders as a button that opens a search popup.
      const presetSelect = ruleModal.getByRole('button', {
        name: /Prometheus Preset/,
      });
      await expect(presetSelect).toBeVisible({ timeout: 10000 });
      await presetSelect.click();
      await page
        .getByRole('combobox', { name: 'Search options', exact: true })
        .fill(presetName);
      const presetOption = page.getByRole('option', {
        name: presetName,
        exact: true,
      });
      await expect(presetOption).toBeVisible({ timeout: 10000 });
      await presetOption.click();

      // The Metric Name field is hidden once a preset is picked, but filled from it.
      await expect(
        ruleModal.getByRole('textbox', {
          name: 'Metric Name',
          exact: true,
          includeHidden: true,
        }),
      ).toHaveValue('e2e_integration_metric', { timeout: 5000 });
      await expect(coolDown).toHaveValue('300');

      await ruleModal.getByRole('button', { name: 'Cancel' }).click();
      await expect(ruleModal).toBeHidden({ timeout: 30000 });
    });
  },
);
