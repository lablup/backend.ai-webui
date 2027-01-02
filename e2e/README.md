# Backend.AI WebUI E2E Tests

## Overview

This directory contains End-to-End tests for Backend.AI WebUI. Tests are automated and validated using Playwright to simulate real user scenarios.

## Directory Structure

The suite is laid out by the console a test acts on, then by page. The page
folder is the first path segment after the scope in `react/src/routes.tsx`
(`/admin/resource-policy` → `admin/resource-policy/`, `/project/:projectName/data`
→ `project/data/`); sub-routes such as `session/start` or `deployments/:id` stay in
their page folder, and legacy URLs count as their current route (`/serving` →
`deployments`, `/credential` → `admin/users`, `/summary` → `dashboard`). A screen
without a route is named after its surface (`project/settings`, `project/profile`,
`project/header`, `admin/header`). When a flow touches several consoles, the screen
the test acts on or checks decides; when unsure, `admin`.

```
e2e/
├── admin/<page>/            # admin console, /admin/* (AdminScopeLayout)
│   └── deployments/<tab>/   # a tab with several files gets its own folder
├── project-admin/<page>/    # /project/:projectName/admin/{dashboard,session,deployments,users}
├── project/<page>/          # user console, /project/:projectName/*
├── common/<area>/           # auth, config.toml behaviour, global search, plugins
├── mocks/ fixtures/         # GraphQL mocks and fixture files shared across folders
├── utils/                   # helpers and Page Object classes
├── envs/                    # env files (samples committed, real files git-ignored)
├── e2e-parts.ts             # E2E_PART folder rule
├── global-cleanup.teardown.ts
└── seed*.spec.ts screenshot*.ts …  # tooling specs, run in the user part
```

## Test Tags

### Execution Priority

- `@smoke` - Most critical core paths (~5 min, for PR checks)
- `@critical` - Important feature tests (~15 min, before merge)
- `@regression` - Full regression tests (~1 hour, nightly)

### Feature Areas

- `@auth` - Authentication
- `@user` - User management
- `@vfolder` - Virtual folders
- `@session` - Session management
- `@serving` - Service endpoints
- `@environment` - Environment management
- `@agent` - Agent management
- `@maintenance` - Maintenance
- `@app-launcher` - App launcher
- `@config` - Configuration and access control

### Test Types

- `@functional` - Functional tests
- `@visual` - Screenshot capture (`screenshot.test.ts`, skipped by default)
- `@integration` - Integration tests

## Scenarios

A scenario is one thing a user does. The list of scenarios to guarantee is in
hejo, the team's internal work platform (ADR 0079). The test of a screen
scenario carries its tag, in a scenario file
`<console>/<page>/<name>.scenario.spec.ts` (ADR 0071); the name links the two.
No command compares them:

- A tagged scenario missing from the list: register it if it is to be
  guaranteed; otherwise remove both the `@scenario` and `@sc:` tags and move the
  test to a spec that is not a scenario file. If it was the only scenario of a
  route, add the route to `e2e/scenario-exclusions.json` only when the screen
  needs no scenario; otherwise keep another scenario or a `test.fixme` for it.
- A listed scenario with no test: it stays in the list. Use the list's name when
  you write the test.

Scenario tests are written for the scenario, apart from the other specs: every
test in a scenario file is a scenario, and no test outside one carries the tags.
`e2e-agent/` holds none.

- **Tags**: `@scenario` and `@sc:<feature>.<action>`, plus `@mock` when server
  answers are mocked. Mock only what the server cannot be put into.
- **Name**: `<feature>.<action>` in lowercase letters, digits and `-`, one of a
  kind across all files; a name never changes once used. A role shows in the
  feature prefix (`session.*`, `project-session.*`, `admin-session.*`), not only
  in the folder (`@user` means the user management feature, not a role).
- **Action**: usually `create`, `edit`, `delete` (removal in one step, also
  when it is permanent), `purge` (the permanent removal that follows a trash or
  deactivation step), `list` (find) or `view`; the list is not closed. Use the
  word of the screen where it is clear (`terminate`, `rename`, `deactivate`),
  put a detail after it (`view-allocation`), and name a case that is not an
  action by the case (`login.wrong-password`, `access.not-found`).
- **Split**: create, edit and delete are separate scenarios; deactivate and
  reactivate are one. Roles that differ are separate scenarios. A test that
  walks several scenarios carries one `sc:` tag for each.
- **Route**: an annotation with at least one route, the full path as
  `react/src/routes.tsx` declares it (an optional param may be left out). A
  screen without a route (a modal, the header) names the route that opens it.
- **Pending**: a scenario that cannot run is a `test.fixme` with its tags and a
  `fixme` annotation that says why; the body may be empty. A scenario with no
  test yet needs one only when `check` needs it for a route.
- **Not scenarios**: details such as sorting, pagination or input validation;
  they stay in the other specs.
- **Data**: a test prepares what it needs through the API and cleans it up
  (`.claude/rules/e2e-admin-prep-via-api.md`), and checks what the server's data
  puts on screen, not only that a tab or a title is there.
- **API**: `e2e/utils/scenario-api.ts`. `gql(page, …)` asks as the account signed
  in on the page, `apiGql(…)` as the superadmin (or a given account) without the
  page, and its `test` has a `cleanup` fixture: register the removal as soon as
  a resource is made. `e2e/utils/admin-api.ts` is not for v2: it calls
  `/server/login` and `/func/admin/gql`, which the v2 manager does not serve.

```ts
import { apiGql, test } from '../../utils/scenario-api';

const ROUTE = {
  type: 'route',
  description: '/project/:projectName/statistics',
};

test(
  'Admin can view the resource allocation history',
  { tag: ['@scenario', '@sc:statistics.view-allocation'], annotation: ROUTE },
  async ({ page, request, cleanup }) => {
    await loginAsAdmin(page, request);
    const { createSession } = await apiGql<…>(CREATE_SESSION, { input });
    cleanup(() => apiGql(TERMINATE, { id: createSession.entityId }));
    // act on the page and expect
  },
);

test.fixme(
  'Admin can view a reservoir artifact',
  {
    tag: ['@scenario', '@sc:reservoir.view'],
    annotation: [
      { type: 'route', description: '/admin/reservoir/:artifactId' },
      { type: 'fixme', description: 'Reservoir is off on the test server.' },
    ],
  },
  async () => {},
);
```

```bash
pnpm exec playwright test --grep @scenario      # run the scenario tests only
pnpm run e2e:scenarios list [--json]            # name, description, routes, test, status
pnpm run e2e:scenarios check                    # exit 1 when a rule is broken
```

`check` also fails on a screen route with neither a scenario nor an entry in
`e2e/scenario-exclusions.json` (route and reason; only for screens that need no
scenario, not for ones without a scenario yet). Routes that only redirect are
not screens. Both commands only list the tests, so they need no server or env
file.

## Running Tests

### Run all tests

```bash
pnpm exec playwright test
```

### Run by tag

```bash
# Run smoke tests only (for PR checks)
pnpm exec playwright test --grep @smoke

# Run critical tests (before merge)
pnpm exec playwright test --grep @critical

# Run regression tests (nightly builds)
pnpm exec playwright test --grep @regression

# Run specific feature tests
pnpm exec playwright test --grep @auth
pnpm exec playwright test --grep @session
pnpm exec playwright test --grep @vfolder
pnpm exec playwright test --grep @serving
```

### Run one part (admin or user server)

`E2E_PART` narrows the `chromium` project to folders of the suite, and
`E2E_ENV_FILE` picks the env file, so the admin console specs can run against
their own server with their own accounts. One `playwright test` run talks to one
server (the endpoints and accounts in `utils/test-util.ts` are read once), so run
the admin part and the rest as separate invocations.

| `E2E_PART`                           | Runs                                                                             |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| unset, `all`                         | the whole suite, as before                                                       |
| `admin`                              | `e2e/admin/`                                                                     |
| `project`, `project-admin`, `common` | that folder                                                                      |
| `user`                               | everything outside `e2e/admin/` (root-level specs included): the user server run |

Comma lists select several parts (`E2E_PART=project,project-admin`).
`E2E_ENV_FILE` defaults to `e2e/envs/.env.playwright`. A part list that includes
`admin` uses `e2e/envs/.env.playwright.admin` instead and fails when that file is
missing, so admin specs never fall back to the user server; an explicit
`E2E_ENV_FILE` overrides both. The variable names inside every env file are the
same (`E2E_*`).

A part other than `all` writes to `test-results/<part>/` and
`playwright-report/<part>/` (`E2E_PART=project,common` → `project-common`), so
running the parts one after another keeps both results. `--output`,
`PLAYWRIGHT_HTML_OUTPUT_DIR` and `PLAYWRIGHT_HTML_REPORT` still override these.

```bash
cp e2e/envs/.env.playwright.admin.sample e2e/envs/.env.playwright.admin  # admin server values
E2E_PART=user  pnpm exec playwright test --project chromium
E2E_PART=admin pnpm exec playwright test --project chromium
E2E_PART=admin E2E_ENV_FILE=e2e/envs/.env.other pnpm exec playwright test --project chromium
```

When `E2E_PART` or `E2E_ENV_FILE` is set, the config prints one
`[e2e] part=… env=… webui=<host> webserver=<host>` line to stderr. The `cleanup`
teardown runs after whichever part ran, against that part's server; keep
`--no-deps` for targeted runs on a shared server.

The agent suite (`e2e-agent/`, run with the `e2e` CLI through `e2e.config.ts`)
has the same part folders, `e2e-agent/{admin,project,project-admin,common}/<page>/`,
and the same folder rule; `auth.setup.e2e.ts` (the sign-in sessions) and
`utils/` stay at its root, and the setup belongs to every part. `E2E_PART` and
`E2E_ENV_FILE` select its folders and env file the same way (`e2eAgentPartGlobs`
and `resolveE2EEnvFile` in `e2e-parts.ts`, paths relative to the repository root).
A chosen env file (`admin` in the part list, or `E2E_ENV_FILE`) wins over `E2E_*`
values already exported in the shell. `e2e/envs/.env.e2e-agent` is read after the
env file for the model; with a chosen env file the config refuses endpoints,
accounts, `E2E_AGENT_APP_URL` and `E2E_DEFAULT_IMAGE` there, so each part opens its
own `E2E_WEBUI_ENDPOINT` (an exported `E2E_AGENT_APP_URL` still overrides it). A
part other than `all` writes to `.e2e/<parts>/` (`E2E_PART=project,admin` →
`.e2e/admin+project/`), and the config prints the same `[e2e] part=…` line.

```bash
E2E_PART=user  E2E_TELEMETRY_DISABLED=1 pnpm exec e2e list
E2E_PART=admin pnpm run e2e:agent --exclude-tag draft
```

#### Agent tests that change server-global state

An `e2e-agent/admin/` test may change server-global state (registries, images,
System Settings, the announcement) only on the dedicated admin server, under
rule 5 of `.claude/rules/e2e-admin-prep-via-api.md`. Three helpers in
`e2e-agent/utils/` carry that contract:

- `admin-part.ts`: `adminPartSelected` is true when `E2E_PART` lists `admin`.
  Spread `...adminOnly()` into the test options, so the test is skipped in a
  default run, which talks to the shared server.
- `admin-cleanup.ts`: a `test` that extends the `cleanup.ts` fixtures with
  `registriesToCleanup` (push the `e2e-agent-registry-<unique>` name before
  creating it; teardown drops its domain relations and purges it),
  `domainConfigSnapshot.capture()` (the domain's whole `domainConfig`
  document: System Settings rows and the announcement),
  `publicConfigSnapshot.capture()` (the PUBLIC `publicConfigByDomain`
  document: the pre-login System Settings rows) and
  `imageSnapshots.capture(imageId)` (an image's resource limits and labels,
  restored with `updateImage`). Call `capture()` before the change. Teardown
  opens a fresh page, writes back what differs (a document that did not exist
  comes back empty), reads it again to confirm, and runs when the test fails
  too; a failed restore fails the test. Each snapshot is also written to
  `.e2e/admin/restore-journal.json` and removed once restored. The helpers
  throw outside the admin part.
- The sweep: in an admin-part run the `sign in as admin` setup
  (`auth.setup.e2e.ts`) calls `sweepAdminLeftovers`, which replays the journal
  entries a killed run left for this server, purges `e2e-agent-registry-*`
  registries and removes an announcement titled `e2e-announcement-*`. It does
  nothing outside the admin part.

```ts
import { test } from '../../utils/admin-cleanup';
import { adminOnly } from '../../utils/admin-part';

test(
  'an admin edits the announcement',
  { session: 'admin', ...adminOnly() },
  async ({ app, agent, domainConfigSnapshot }) => {
    await app.open('/admin/system-settings');
    await domainConfigSnapshot.capture();
    // ... publish an announcement titled `e2e-announcement-<unique>`
  },
);
```

Run tests that change the same document or image with one worker
(`--workers 1`): `capture()` refuses a target another live worker holds a
snapshot of, since interleaved restores would undo each other.

### App addresses of a local stack

Tests that call an app address need the domains of backend.ai's local stack.
Give each `BAI_LOCAL_ADDRESS_<name>` of `scripts/k8s-local-stack.sh env` as
`E2E_ADDRESS_<name>` (`CA`, `A_DOMAIN`, `A_PORT`, `B_DOMAIN`, `B_PORT`,
`AUTH_DOMAIN`, `AUTH_PORT`). With them Chromium resolves the domains to
127.0.0.1 and accepts the certificate's key; without them, or when
`E2E_ADDRESS_CA` is not a file, `requireAddress` of
`utils/app-address-env.ts` skips the test.

### Smoke run against an installed cluster

`e2e/playwright.smoke.config.ts` runs the `@smoke` subset against an already
installed WebUI with a single account — no dev fixtures, no
`.env.playwright`. It selects bare `@smoke` tests plus `@smoke-<role>` and
excludes the other role (see `E2E-TEST-NAMING-GUIDELINES.md` → "Smoke tags").

```bash
SMOKE_ROLE=admin \
E2E_WEBUI_ENDPOINT=https://webui.example.com \
E2E_ADMIN_EMAIL=admin@example.com E2E_ADMIN_PASSWORD='…' \
  pnpm e2e:smoke
# user role: SMOKE_ROLE=user + E2E_USER_EMAIL / E2E_USER_PASSWORD
# the config refuses to start when the role's endpoint or credentials are
# missing — otherwise the helpers would fall back to the dev-box defaults
# E2E_WEBSERVER_ENDPOINT: what the login form's endpoint field is filled
#   with; defaults to E2E_WEBUI_ENDPOINT (same host serves both)
# self-signed certificate: SMOKE_INSECURE_TLS=1
# reports: e2e/smoke-report/{html,results.json} (SMOKE_REPORT_DIR overrides)
# runs with a single worker: one account, one live cluster
```

Limitations: no OTP step in `login()`, so 2FA-enabled clusters are not
supported; the global `e2e-*` cleanup teardown is deliberately not wired in
(its unscoped sweep would delete customer folders whose name contains
`e2e-`), so a run killed mid-test can leave its own `e2e-`-prefixed
artifacts; a failed login leaves the password in the retained trace — treat
`smoke-report/` as sensitive.

### Run specific directory

```bash
pnpm exec playwright test e2e/common/auth/
pnpm exec playwright test e2e/project/session/
pnpm exec playwright test e2e/project/data/
```

### Run specific file

```bash
pnpm exec playwright test e2e/common/auth/login.spec.ts
pnpm exec playwright test e2e/project/session/session-lifecycle.spec.ts
pnpm exec playwright test e2e/project/deployments/add-revision-manual-image.spec.ts
```

### Parallel execution

```bash
# Run with 4 shards
pnpm exec playwright test --shard=1/4
pnpm exec playwright test --shard=2/4
pnpm exec playwright test --shard=3/4
pnpm exec playwright test --shard=4/4
```

## Writing Tests

### Page Object Model Pattern

All tests follow the Page Object Model (POM) pattern.

#### Base Classes

**BasePage** - Base class for all page classes

```typescript
// e2e/utils/classes/MyPage.ts
import { BasePage } from './base/BasePage';

export class MyPage extends BasePage {
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async verifyPageLoaded(): Promise<void> {
    const element = this.page.locator('#main-content');
    await this.waitForVisible(element);
  }
}
```

**BaseModal** - Base class for all modal classes

```typescript
// e2e/utils/classes/MyModal.ts
import { BaseModal } from './base/BaseModal';

export class MyModal extends BaseModal {
  async waitForModalOpen(): Promise<void> {
    const modal = this.page.getByRole('dialog');
    await this.waitForVisible(modal);
  }

  async waitForModalClose(): Promise<void> {
    const modal = this.page.getByRole('dialog');
    await this.waitForHidden(modal);
  }
}
```

### Test Example

```typescript
// e2e/project/<page>/my-feature.spec.ts
import { MyPage } from '../../utils/classes/MyPage';
import { loginAsAdmin, navigateTo } from '../../utils/test-util';
import { test, expect } from '@playwright/test';

test.describe(
  'My Feature',
  { tag: ['@critical', '@myfeature', '@functional'] },
  () => {
    let myPage: MyPage;

    test.beforeEach(async ({ page, request }) => {
      await loginAsAdmin(page, request);
      await navigateTo(page, 'mypage');
      myPage = new MyPage(page);
      await myPage.verifyPageLoaded();
    });

    test('Should do something', async () => {
      // Test implementation
      await myPage.doSomething();
      expect(await myPage.getSomething()).toBe('expected');
    });
  },
);
```

### File Naming Convention

- All test files use `.spec.ts` extension
- Use kebab-case
- Follow feature-action format: `{feature}-{action}.spec.ts`
  - Examples: `user-crud.spec.ts`, `session-lifecycle.spec.ts`

## Current Implementation Status

### Completed

#### Base Infrastructure

- Feature-based directory structure (auth, user, vfolder, session, serving, etc.)
- Base POM classes (BasePage, BaseModal)
- Consistent tag strategy (@smoke, @critical, @regression)
- Standardized naming conventions

#### Authentication (@auth)

- Login tests
- Login failure cases

#### User Management (@user)

- User CRUD tests
- User Purge tests

#### VFolder Management (@vfolder)

- VFolder CRUD tests
- VFolder sharing tests
- Folder explorer modal tests
- Consecutive deletion tests

#### Session Management (@session)

- SessionDetailPage POM class
- SessionLauncher POM class
- Session creation tests (Interactive/Batch)
- Session lifecycle tests
  - Create, monitor, terminate interactive session
  - Batch session auto-completion
  - Container logs viewing
  - Resource usage monitoring
  - Status transition validation
  - Bulk operation constraints

#### Serving/Endpoint Management (@serving)

- EndpointPage POM class
- Endpoint lifecycle tests
  - Endpoint creation
  - Configuration updates
  - Status monitoring
  - Lifecycle stage filtering
  - Deletion workflow
  - Environment variable configuration
  - Validation error handling

#### App Launcher (@app-launcher)

- App launcher basic interaction tests
- App launch tests

#### Environment Management (@environment)

- Image list rendering
- Resource limit modification
- App management

#### Agent Management (@agent)

- Agent list tests

#### Maintenance (@maintenance)

- Recalculate Usage tests
- Rescan Images tests

#### Configuration (@config)

- config.toml settings tests
- Page access control tests (404/401)

## Backend.AI Domain Constraints

Consider Backend.AI domain constraints when writing tests:

### Session Constraints

- Sessions are **immutable after termination** (TERMINATED/CANCELLED state)
- **No pause/restart** - only terminate is available
- Only RUNNING sessions can be selected for bulk operations
- State transitions: PENDING → PREPARING → RUNNING → TERMINATED

### VFolder Constraints

- **Only READY state can be mounted**
- Pipeline folders cannot be deleted/restored
- Only DELETE_PENDING state can be restored
- Permission-based operation control (delete_vfolder, update_attribute)

### Resource Constraints

- **3-tier resource policy** (Keypair → User → Project)
- Only activated scaling groups can be selected
- Image minimum resource requirements must be met

### RBAC Constraints

- Role-based permissions: superadmin, admin, monitor, user
- UI visibility and operation restrictions per role

## Contributing

Follow these guidelines when writing new tests:

1. **Directory Structure**: Place tests in the folder of the console and page
   they act on (see "Directory Structure" above)
   - Admin console (`/admin/*`): `admin/<page>/`
   - Project admin (`/project/:projectName/admin/*`): `project-admin/<page>/`
   - User console: `project/<page>/`
   - Auth, `config.toml` behaviour, global search, plugins: `common/<area>/`

2. **File Naming Convention**:
   - Use `.spec.ts` extension (not `.test.ts`)
   - Use kebab-case
   - Follow feature-action format: `{feature}-{action}.spec.ts`

3. **Add Tags**: Add appropriate tags to all `test.describe` blocks

   ```typescript
   test.describe(
     'Feature Name',
     { tag: ['@priority', '@feature', '@type'] },
     () => {
       // tests
     },
   );
   ```
   - Priority: `@smoke`, `@critical`, `@regression`
   - Feature: `@auth`, `@user`, `@vfolder`, `@session`, etc.
   - Type: `@functional`, `@visual`, `@integration`

4. **POM Pattern**: All tests follow Page Object Model pattern
   - Inherit from base classes (`BasePage`, `BaseModal`)
   - Write reusable methods
   - Encapsulate locators in POM classes

5. **Cleanup**: Include cleanup logic after tests (`afterEach`, `afterAll`)

6. **Domain Constraints**: Adhere to Backend.AI domain constraints

## Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
- [Test Fixtures](https://playwright.dev/docs/test-fixtures)
