import { resolveE2EParts } from "../../e2e/e2e-parts";

/**
 * True when this run selected the admin part (`E2E_PART` lists `admin`), so
 * `e2e.config.ts` loaded the dedicated admin server's env file. A default run
 * (`E2E_PART` unset or `all`) puts `e2e-agent/admin/` on the shared server.
 * `e2e.config.ts` keeps `E2E_PART` in the workers' environment.
 */
export const adminPartSelected = resolveE2EParts(process.env.E2E_PART).includes(
  "admin",
);

export const ADMIN_ONLY_REASON =
  "changes server-global settings; runs only with E2E_PART=admin";

/**
 * Test options for a test that changes server-global state: skipped unless
 * the run selected the admin part (rule 5 of
 * `.claude/rules/e2e-admin-prep-via-api.md`). Spread it into the options:
 * `test(title, { session: "admin", ...adminOnly() }, fn)`.
 */
export function adminOnly(reason: string = ADMIN_ONLY_REASON): {
  skip?: string;
} {
  return adminPartSelected ? {} : { skip: reason };
}

/** Throws outside the admin part: a guard for helpers that write global state. */
export function assertAdminPart(what: string): void {
  if (!adminPartSelected) {
    throw new Error(
      `${what} changes server-global state and runs only with E2E_PART=admin; ` +
        `add ...adminOnly() to the test options`,
    );
  }
}
