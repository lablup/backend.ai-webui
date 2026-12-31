/**
 * Global cleanup teardown (FR-3090): runs once after the whole suite, pass or
 * fail, as the `chromium` project's `teardown`. Per-test cleanup is
 * best-effort and can be cut short by a test timeout; this is the safety net.
 *
 * Other runs may be using the same server, so every sweep removes only what is
 * past an age no run reaches (one hour for deployments, a day for folders and
 * users). What this run leaked itself is therefore removed by a later run.
 *
 * Every sweep goes through the admin API, is best-effort and never fails the
 * run: a cleanup hiccup must not turn a green suite red.
 */
import {
  createAdminApiContext,
  sweepLeftoverDeploymentsViaApi,
  sweepStaleE2EVFoldersViaApi,
  sweepStaleUsersViaApi,
} from './utils/admin-api';
import { test, type APIRequestContext } from '@playwright/test';

// Matches the disposable fixture accounts other specs create (e.g.
// e2e-rbac-assign-*, e2e-mykeypair-*, e2e-test-user-*, e2e-profile-*). Anchored
// to the `e2e-` prefix so it can never match a standard test account
// (admin@/user@/user2@/monitor@/domain-admin@lablup.com).
const E2E_USER_PATTERN = /^e2e-[a-z0-9._-]*@lablup\.com$/i;

const SWEEPS: Array<
  [label: string, sweep: (api: APIRequestContext) => Promise<number>]
> = [
  ['folder', (api) => sweepStaleE2EVFoldersViaApi(api)],
  // The serving specs' `e2e-svc-*` services are deployments on the manager side.
  ['service', (api) => sweepLeftoverDeploymentsViaApi(api, /^e2e-svc-/i)],
  ['user', (api) => sweepStaleUsersViaApi(api, E2E_USER_PATTERN)],
  // `e2e-plan-*` / `e2e-token-*`, the deployment specs' shells.
  ['deployment', (api) => sweepLeftoverDeploymentsViaApi(api)],
];

test.describe('Global e2e cleanup', () => {
  // `default` keeps file order under `fullyParallel`.
  test.describe.configure({ mode: 'default', timeout: 600_000 });

  // API-only: no browser, so a UI change or a stuck locator cannot strand it.
  // One test per sweep, so a slow one cannot use up the time of the others.
  for (const [label, sweep] of SWEEPS) {
    test(`sweep leftover e2e ${label}s (API)`, async () => {
      try {
        const api = await createAdminApiContext();
        try {
          const removed = await sweep(api);
          if (removed > 0) {
            console.log(
              `[global-cleanup] removed ${removed} leftover e2e ${label}(s).`,
            );
          }
        } finally {
          await api.dispose();
        }
      } catch (error) {
        console.warn(
          `[global-cleanup] ${label} sweep failed (ignored):`,
          error,
        );
      }
    });
  }
});
