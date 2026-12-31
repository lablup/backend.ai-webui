/**
 * Global cleanup teardown (FR-3090): runs once after the whole suite, pass or
 * fail, as the `chromium` project's `teardown`. Per-test cleanup is
 * best-effort and can be cut short by a test timeout; this is the safety net.
 *
 * Every sweep goes through the admin API, is best-effort and never fails the
 * run. The folder and user sweeps remove what this run created
 * (`utils/run-registry.ts`) and leftovers more than a day old, so a run sharing
 * the server keeps its live fixtures.
 */
import {
  createAdminApiContext,
  sweepE2EVFoldersViaApi,
  sweepLeftoverDeploymentsViaApi,
  sweepStaleProjectsViaApi,
  sweepStalePrometheusQueryPresetsViaApi,
  sweepStaleRolesViaApi,
  sweepStaleUsersViaApi,
} from './utils/admin-api';
import { readCreatedUsers } from './utils/run-registry';
import { test } from '@playwright/test';

// Matches the disposable fixture accounts other specs create (e.g.
// e2e-rbac-assign-*, e2e-mykeypair-*, e2e-test-user-*, e2e-profile-*). Anchored
// to the `e2e-` prefix so it can never match a standard test account
// (admin@/user@/user2@/monitor@/domain-admin@lablup.com).
const E2E_USER_PATTERN = /^e2e-[a-z0-9._-]*@lablup\.com$/i;

/**
 * Belt-and-suspenders user sweep (FR-3217). Specs that create fixture users now
 * purge them in their own afterAll, but a hard-killed run can skip that hook and
 * strand an `e2e-*` account on the shared server. This purges this run's own
 * accounts and those more than a day old via
 * the admin GraphQL API (pagination-immune, no credential-UI flakiness — see
 * FR-3138). It CAN throw: admin login (createAdminApiContext), transport, and
 * GraphQL errors propagate (purgeUserViaApi only swallows missing-user /
 * `ok: false`). The caller wraps this in its own try/catch so a sweep failure
 * never reds an otherwise-green run; the `finally` here disposes the API
 * context even when a sweep step throws.
 */
async function sweepLeftoverE2EUsers(): Promise<void> {
  const api = await createAdminApiContext();
  try {
    const purged = await sweepStaleUsersViaApi(
      api,
      E2E_USER_PATTERN,
      readCreatedUsers(),
    );
    if (purged > 0) {
      console.log(`[global-cleanup] purged ${purged} leftover e2e-* user(s).`);
    }
  } finally {
    await api.dispose();
  }
}

/**
 * Belt-and-suspenders deployment sweep. The deployment specs name their
 * throwaway shells `e2e-plan-*` / `e2e-token-*` / `e2e-fr<N>-*` /
 * `e2e-gh<N>-*` (`E2E_DEPLOYMENT_PATTERN`), which neither sweepServices' `/e2e-svc-/` nor sweepVFolders'
 * `/e2e-/` folder pattern matches — deployments were the one e2e-provisioned
 * resource this teardown didn't cover. Each spec's own cleanup
 * (a UI-delete flow) is the primary cleanup path, but it can fail for the same
 * reason the test body already failed (e.g. mid-modal, a stuck locator),
 * leaking a `PENDING` deployment with no other backstop. This purges any
 * leftover past the helper's age gate via the admin GraphQL API instead of the UI, so it cannot fail the
 * same way. API-based, so it does not use `page`; guard it directly (like
 * sweepLeftoverE2EUsers) so a failure never reds the run.
 */
async function sweepLeftoverDeployments(): Promise<void> {
  const api = await createAdminApiContext();
  try {
    await sweepLeftoverDeploymentsViaApi(api);
  } finally {
    await api.dispose();
  }
}

// project-crud.spec.ts names its GENERAL projects `e2e-test-project-<runId>-*`.
const E2E_TEST_PROJECT_PATTERN = /^e2e-test-project-/;

/**
 * Backstop sweeps for Prometheus query presets (`e2e-preset-*`, the
 * auto-scaling-rule-preset specs), the RBAC specs' roles and project-crud's
 * GENERAL projects. All keep the helpers' age gate, as the deployment sweep does, so a concurrent
 * run's fresh fixtures survive.
 */
async function sweepLeftoverPresetsRolesAndProjects(): Promise<void> {
  const api = await createAdminApiContext();
  try {
    try {
      await sweepStalePrometheusQueryPresetsViaApi(api, 'e2e-preset-');
    } catch (error) {
      console.warn('[global-cleanup] preset sweep failed (ignored):', error);
    }
    // Only custom roles matching E2E_ROLE_PATTERN; never a system role.
    try {
      await sweepStaleRolesViaApi(api);
    } catch (error) {
      console.warn('[global-cleanup] role sweep failed (ignored):', error);
    }
    try {
      const purged = await sweepStaleProjectsViaApi(
        api,
        E2E_TEST_PROJECT_PATTERN,
      );
      if (purged > 0) {
        console.log(
          `[global-cleanup] purged ${purged} leftover e2e-test-project-* project(s).`,
        );
      }
    } catch (error) {
      console.warn('[global-cleanup] project sweep failed (ignored):', error);
    }
  } finally {
    await api.dispose();
  }
}

test.describe('Global e2e cleanup', () => {
  // `default` keeps file order under `fullyParallel`.
  test.describe.configure({ mode: 'default', timeout: 600_000 });

  // API-only: no browser, so a UI change or a stuck locator cannot strand it.
  test('sweep leftover e2e vfolders, services and users (API)', async () => {
    const api = await createAdminApiContext();
    try {
      try {
        const removed = await sweepE2EVFoldersViaApi(api);
        if (removed > 0) {
          console.log(`[global-cleanup] removed ${removed} e2e folder(s).`);
        }
      } catch (error) {
        console.warn('[global-cleanup] vfolder sweep failed (ignored):', error);
      }
      try {
        // Legacy `e2e-svc-*` services; today's deployment prefixes follow below.
        await sweepLeftoverDeploymentsViaApi(api, /^e2e-svc-/i);
      } catch (error) {
        console.warn('[global-cleanup] service sweep failed (ignored):', error);
      }
    } finally {
      await api.dispose();
    }
    try {
      await sweepLeftoverE2EUsers();
    } catch (error) {
      console.warn('[global-cleanup] user sweep failed (ignored):', error);
    }
  });

  // Own test, so its own 600s budget: these sweeps have no deadline. No `page`;
  // guard each directly so a failure never reds the run.
  test('sweep leftover e2e deployments, presets, roles and projects (API)', async () => {
    // Purge any e2e deployment past the age gate that an afterEach failed to reap.
    try {
      await sweepLeftoverDeployments();
    } catch (error) {
      console.warn(
        '[global-cleanup] deployment sweep failed (ignored):',
        error,
      );
    }
    try {
      await sweepLeftoverPresetsRolesAndProjects();
    } catch (error) {
      console.warn(
        '[global-cleanup] preset/role/project sweep failed (ignored):',
        error,
      );
    }
  });
});
