# E2E Test Coverage Report

> **Last Updated:** 2026-12-22
> **Router Source:** [`react/src/routes.tsx`](../react/src/routes.tsx)
> **E2E Root:** [`e2e/`](.)
>
> **Note:** Feature counts and coverage status may contain inaccuracies or omissions. If you find discrepancies, please update accordingly.

---

## Coverage Summary

**Scope:** Coverage metrics apply only to the routes listed below and do **not** include all entries from `react/src/routes.tsx`. Routes such as `/admin-dashboard` (not yet exposed in menu) and `/ai-agent` (experimental) are currently out of scope. **Covered** counts ✅ rows only; 🔶, 🚧, ⏸️ and ❌ rows count toward Features but not Covered. The `/serving/:serviceId` Endpoint Detail row was removed in #12083 with its spec: the route now only redirects to Deployments.

**Overall (in-scope routes): 359 / 564 features covered (64%)**

| Page                     | Route                                            | Features | Covered | Status  |
| ------------------------ | ------------------------------------------------ | :------: | :-----: | :-----: |
| Authentication           | `/interactive-login`                             |    40    |   38    | 🔶 95%  |
| Change Password          | `/change-password`                               |    9     |    9    | ✅ 100% |
| Start Page               | `/start`                                         |    8     |    6    | 🔶 75%  |
| Dashboard                | `/dashboard`                                     |    17    |   14    | 🔶 82%  |
| Session List             | `/session`                                       |    27    |   18    | 🔶 67%  |
| Session Launcher         | `/session/start`                                 |    13    |    3    | 🔶 23%  |
| Serving                  | `/serving`                                       |    7     |    2    | 🔶 29%  |
| Service Launcher         | `/service/start`                                 |    5     |    1    | 🔶 20%  |
| VFolder / Data           | `/data`                                          |    56    |   34    | 🔶 61%  |
| Model Store              | `/model-store`                                   |    5     |    5    | ✅ 100% |
| Admin Model Store        | `/admin-model-store`                             |    28    |   28    | ✅ 100% |
| Storage Host             | `/storage-settings/:hostname`                    |    3     |    0    |  ❌ 0%  |
| My Environment           | `/my-environment`                                |    2     |    2    | ✅ 100% |
| Environment              | `/environment`                                   |    29    |    0    |  ❌ 0%  |
| Configurations           | `/admin/system-settings?tab=configurations`      |    11    |    8    | 🔶 73%  |
| Resources                | `/agent-summary`, `/agent`                       |    11    |    3    | 🔶 27%  |
| Resource Policy          | `/resource-policy`                               |    13    |   10    | 🔶 77%  |
| User Credentials         | `/credential`                                    |    27    |   20    | 🔶 74%  |
| Maintenance              | `/maintenance`                                   |    3     |    0    |  ❌ 0%  |
| User Settings            | `/usersettings`                                  |    10    |    1    | 🔶 10%  |
| Project                  | `/project`                                       |    6     |    5    | 🔶 83%  |
| Statistics               | `/statistics`                                    |    2     |    2    | ✅ 100% |
| Scheduler                | `/scheduler`                                     |    7     |    1    | 🔶 14%  |
| Information              | `/information`                                   |    2     |    2    | ✅ 100% |
| Reservoir                | `/reservoir`, `/reservoir/:artifactId`           |    18    |    0    |  ❌ 0%  |
| Branding                 | `/branding`                                      |    14    |    0    |  ❌ 0%  |
| App Launcher             | (modal)                                          |    19    |   11    | 🔶 58%  |
| Edu App Launcher         | `/applauncher`, `/edu-applauncher`               |    8     |    5    | 🔶 62%  |
| Chat                     | `/chat/:id?`                                     |    7     |    7    | ✅ 100% |
| Plugin System            | (config-based)                                   |    12    |    0    |  ❌ 0%  |
| RBAC Management          | `/rbac`                                          |    26    |   25    | 🔶 96%  |
| Auto Scaling Rule Preset | `/admin-serving?tab=auto-scaling-rule`           |    33    |   32    | 🔶 97%  |
| Deployments              | `/deployments`, `/deployments/:id`               |    25    |   21    | 🔶 84%  |
| Admin Deployment Preset  | `/admin/deployments/deployment-presets/new`      |    4     |    4    | ✅ 100% |
| Runtime Parameters       | `/admin/deployments?tab=runtime-variant-presets` |    5     |    5    | ✅ 100% |
| Project-Agnostic Scope   | `/admin/*` (except `admin-dashboard`)            |    5     |    5    | ✅ 100% |
| Global Search Palette    | (header, every route)                            |    8     |    8    | ✅ 100% |
| System Settings          | `/admin/system-settings`                         |    39    |   24    | 🔶 62%  |
| **Total**                |                                                  | **564**  | **359** | **64%** |

---

## Detailed Coverage by Page (Route)

### Legend

| Symbol | Meaning                 |
| ------ | ----------------------- |
| ✅     | Covered by E2E test     |
| 🔶     | Partially covered       |
| ❌     | Not covered             |
| 🚧     | Skipped/WIP test exists |

---

### 1. Authentication (`/interactive-login`)

**Test files:** [`e2e/common/auth/login.spec.ts`](common/auth/login.spec.ts), [`e2e/common/auth/password-expiry.spec.ts`](common/auth/password-expiry.spec.ts), [`e2e/common/auth/forgot-password.spec.ts`](common/auth/forgot-password.spec.ts), [`e2e/common/auth/concurrent-login-guard.spec.ts`](common/auth/concurrent-login-guard.spec.ts), [`e2e/common/auth/login-error-messages.spec.ts`](common/auth/login-error-messages.spec.ts)

| Feature                                              | Status | Test                                                                                                                                                                                                             |
| ---------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Display login form                                   | ✅     | `should display the login form`                                                                                                                                                                                  |
| Successful login & redirect                          | ✅     | `should redirect to the Dashboard`                                                                                                                                                                               |
| Invalid email error                                  | ✅     | `should display error message for non-existent email`                                                                                                                                                            |
| Invalid password error                               | ✅     | `should display error message for incorrect password`                                                                                                                                                            |
| Endpoint URL normalization (trailing slash)          | ✅     | `user can login with endpoint that has a single trailing slash, without double-slash API requests`                                                                                                               |
| Endpoint URL normalization (multiple slashes)        | ✅     | `user can login with endpoint that has multiple trailing slashes`                                                                                                                                                |
| Endpoint URL normalization (double-slash prevention) | ✅     | `user can login with endpoint that has a single trailing slash, without double-slash API requests`                                                                                                               |
| Password expiry modal display                        | ✅     | `user sees an interactive password change modal on expiry, with validation, and can cancel back to the login form` (step `the password change modal appears`)                                                    |
| Password expiry modal not blocked by login           | ✅     | same test, step `the login modal does not block the form`                                                                                                                                                        |
| Password expiry modal cancel                         | ✅     | same test, step `cancel returns to the login form`                                                                                                                                                               |
| Password change empty validation                     | ✅     | same test, step `an empty submit shows a validation error`                                                                                                                                                       |
| Password change same-password rejection              | ✅     | same test, step `a new password equal to the current one is rejected`                                                                                                                                            |
| Full password change flow (real account)             | ✅     | `user can complete the password change flow and the re-login is sent to the server`                                                                                                                              |
| Forgot password modal open/close                     | ✅     | `User can open the forgot password modal, is stopped by an empty or invalid email, and can close it` (steps `open the modal from the login page`, `close the modal and return to the login form`)                |
| Forgot password email send success                   | ✅     | `User can send a password change email successfully`                                                                                                                                                             |
| Forgot password email send error                     | ✅     | `User sees an error when email sending fails`                                                                                                                                                                    |
| Forgot password form validation (empty)              | ✅     | same test, step `cannot submit without an email`                                                                                                                                                                 |
| Forgot password form validation (invalid email)      | ✅     | same test, step `cannot submit an invalid email format`                                                                                                                                                          |
| Forgot password link config-driven visibility        | ✅     | `"Forgot password?" link is hidden when config is disabled`                                                                                                                                                      |
| Concurrent session guard (409 modal)                 | ✅     | `user sees the concurrent session modal and can cancel it with credentials preserved`                                                                                                                            |
| Concurrent session cancel & credential preservation  | ✅     | `user sees the concurrent session modal and can cancel it with credentials preserved`                                                                                                                            |
| Force login (force=true)                             | ✅     | `Proceeding to login sends force=true, and the force flag persists when TOTP is submitted next`                                                                                                                  |
| Force login + TOTP persistence                       | ✅     | `Proceeding to login sends force=true, and the force flag persists when TOTP is submitted next`                                                                                                                  |
| Page refresh skips login call and concurrent modal   | ✅     | `page refresh opens the login form without a login call or the concurrent session modal`                                                                                                                         |
| Invalid API params error (missing username)          | ✅     | `invalid API params (missing username) shows login failed notification`                                                                                                                                          |
| Invalid API params error (missing password)          | ✅     | `invalid API params (missing password) shows login failed notification`                                                                                                                                          |
| Brute-force block (too many failures)                | ✅     | `too many login failures shows brute-force block notification`                                                                                                                                                   |
| Auth failed — credential mismatch                    | ✅     | `credential mismatch shows login information mismatch notification`                                                                                                                                              |
| Auth failed — inactive account                       | ✅     | `inactive account shows login information mismatch notification`                                                                                                                                                 |
| Auth failed — email verification required            | ✅     | `email verification required shows email verification notification`                                                                                                                                              |
| Auth failed — missing keypair                        | ✅     | `missing keypair shows login information mismatch notification`                                                                                                                                                  |
| Active login session exists notification             | ✅     | `user sees the concurrent session modal and can cancel it with credentials preserved` (`concurrent-login-guard.spec.ts`, the same `active-login-session-exists` envelope opens the "Logged in elsewhere" dialog) |
| Monitor role login forbidden                         | ✅     | `monitor role user sees login forbidden notification`                                                                                                                                                            |
| OpenID login failure banner (`bai_error`)            | ✅     | `User sees an OpenID login failure banner that does not come back after a reload`                                                                                                                                |
| OpenID login failure — unknown error code            | ✅     | `User sees the error code in a generic banner for an unknown OpenID error`                                                                                                                                       |
| Manager below the supported version blocks sign-in   | ✅     | `User cannot sign in to a manager below the supported version and can only change the endpoint`                                                                                                                  |
| Sign-in mode switch locked when apiEndpoint is set   | ✅     | `User cannot switch to API sign-in when apiEndpoint is configured`                                                                                                                                               |
| Sign-in mode switch usable when apiEndpoint is empty | ✅     | `User can switch to API sign-in when apiEndpoint is empty`                                                                                                                                                       |
| OAuth/SSO login flow                                 | ❌     | -                                                                                                                                                                                                                |
| Session persistence                                  | ❌     | -                                                                                                                                                                                                                |

**Coverage: 🔶 38/40 features**

---

### 1b. Change Password (`/change-password`)

**Test files:** [`e2e/common/auth/forgot-password.spec.ts`](common/auth/forgot-password.spec.ts)

| Feature                                       | Status | Test                                                                                                                                                   |
| --------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Display password change form with valid token | ✅     | `User sees the password change form with a valid token and cannot submit empty, weak or mismatched passwords` (step `see the form with a valid token`) |
| Successful password change                    | ✅     | `User can change the password with a valid token and is redirected to login after closing the success view`                                            |
| Redirect to login after success               | ✅     | `User can change the password with a valid token and is redirected to login after closing the success view`                                            |
| Invalid token view (no token)                 | ✅     | `User sees invalid token view when accessing the page without a token`                                                                                 |
| Invalid token view (server rejection)         | ✅     | `User sees invalid token view when server rejects the token`                                                                                           |
| Email mismatch error                          | ✅     | `User sees email mismatch error when email does not match the token`                                                                                   |
| Form validation (empty fields)                | ✅     | `User sees the password change form with a valid token and cannot submit empty, weak or mismatched passwords` (step `cannot submit with empty fields`) |
| Form validation (weak password)               | ✅     | same test, step `cannot submit with a weak password`                                                                                                   |
| Form validation (password mismatch)           | ✅     | same test, step `cannot submit when passwords do not match`                                                                                            |

**Coverage: ✅ 9/9 features**

---

### 2. Start Page (`/start`)

**Test files:** [`e2e/project/start/start-page.spec.ts`](project/start/start-page.spec.ts)

**Modals:** `FolderCreateModal`, `StartFromURLModal`

| Feature                                                    | Status | Test                                                                                                                                                                                             |
| ---------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Board layout rendering                                     | ✅     | `Admin can see all expected Start cards as draggable board items` (step `the board has draggable cards`)                                                                                         |
| Quick action: Create folder → FolderCreateModal            | ✅     | `Admin can create a folder from the Start card and be redirected to the Data page` (steps `an empty name is rejected`, `Cancel closes the modal`, `create the folder and land on the Data page`) |
| Quick action: Start interactive session → `/session/start` | ✅     | `Admin can open the Session Launcher from the interactive and batch session cards`                                                                                                               |
| Quick action: Start batch session → `/session/start`       | ✅     | same test, step `the batch card opens the launcher in batch mode`                                                                                                                                |
| Quick action: Start model service → `/service/start`       | ✅     | `Admin can open the Create Deployment modal from the "Start Deployment" card` (the card now opens the Create Deployment modal)                                                                   |
| Quick action: Import from URL → StartFromURLModal          | ✅     | `Admin can open the "Start From URL" modal and switch between its tabs`, `Admin can open the Start From URL modal pre-filled via query parameters`                                               |
| Board item drag & reorder                                  | ❌     | -                                                                                                                                                                                                |
| VFolder invitation notifications                           | ❌     | -                                                                                                                                                                                                |

**Coverage: 🔶 6/8 features**

---

### 3. Dashboard (`/dashboard`)

**Test files:** [`e2e/project/dashboard/dashboard.spec.ts`](project/dashboard/dashboard.spec.ts), [`e2e/admin/dashboard/admin-dashboard.spec.ts`](admin/dashboard/admin-dashboard.spec.ts), [`e2e/project-admin/dashboard/project-admin-dashboard.spec.ts`](project-admin/dashboard/project-admin-dashboard.spec.ts)

| Feature                             | Status | Test                                                                                                                                                                                       |
| ----------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard rendering                 | ✅     | `Admin can see all expected dashboard widgets`                                                                                                                                             |
| Session count cards                 | ✅     | `Admin can read and refresh the My Sessions and My Resources widgets and open their session lists` (step `the donut legend lists the four session types`)                                  |
| Resource usage display (MyResource) | ✅     | same test, step `My Resources shows CPU and Memory`                                                                                                                                        |
| Resource usage per resource group   | ❌     | - (no test scopes the widget to a resource group; the My Activity widget replaced it)                                                                                                      |
| Agent statistics (admin)            | ✅     | `Admin can reach the admin dashboard and use its Agent Stats, Session Launches, Recently Created Sessions and Audit Log cards` (step `the Used/Free toggle switches the Agent Stats view`) |
| Active agents list (admin)          | ❌     | -                                                                                                                                                                                          |
| Recent sessions list                | ✅     | same admin dashboard test, step `Recently Created Sessions lists sessions`                                                                                                                 |
| Auto-refresh (15s)                  | ❌     | -                                                                                                                                                                                          |
| Dashboard item drag/resize          | ✅     | `Admin can rearrange the board and add a custom table panel from the edit sider` (step `panels are always draggable and resizable`)                                                        |
| Edit sider open/close (breadcrumb)  | ✅     | same test, step `closing the edit sider hides it`                                                                                                                                          |
| Custom panel add (edit sider/modal) | ✅     | same test, step `add a Sessions table panel`; `Admin can choose Audit Log conditions and add an Audit Log table panel from the edit sider`                                                 |
| Project admin dashboard cards       | ✅     | `Admin can view the project admin dashboard cards and toggle "Show failures only" on the Audit Log card` (step `every default card is shown on the URL project`)                           |
| Project admin Audit Log failures    | ✅     | same test, step `toggle "Show failures only" on the Audit Log card`                                                                                                                        |
| Admin dashboard sidebar entry       | ✅     | admin dashboard test, step `the admin sidebar Dashboard entry opens the admin dashboard`                                                                                                   |
| Legacy `/admin-dashboard` redirect  | ✅     | admin dashboard test, step `the legacy admin dashboard URL redirects to the admin dashboard`                                                                                               |
| Card header preset time range       | ✅     | `Admin can toggle "Show failures only" and pick preset and custom periods on the My Activity widget` (step `pick a preset period in the card header`)                                      |
| Card header custom time range       | ✅     | same test, step `pick a custom period; more than 7 days is disabled`                                                                                                                       |

**Coverage: 🔶 14/17 features**

---

### 4. Session List (`/session`)

**Test files:** [`e2e/project/session/session-creation.spec.ts`](project/session/session-creation.spec.ts), [`e2e/project/session/session-lifecycle.spec.ts`](project/session/session-lifecycle.spec.ts), [`e2e/project/session/session-scheduling-history-modal.spec.ts`](project/session/session-scheduling-history-modal.spec.ts), [`e2e/project/session/session-dependency.spec.ts`](project/session/session-dependency.spec.ts), [`e2e/project/session/session-detail-drawer-transition-delay.spec.ts`](project/session/session-detail-drawer-transition-delay.spec.ts), [`e2e/project/session/session-status-kernel-breakdown.spec.ts`](project/session/session-status-kernel-breakdown.spec.ts)

**Tabs:** `all` | `interactive` | `batch` | `inference` | `system`
**Sub-tabs:** Running | Finished
**Modals/Drawers:** `TerminateSessionModal`, `SessionDetailDrawer` (via name click), `SessionSchedulingHistoryModal`

| Feature                                                  | Status | Test                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create interactive session (Start page)                  | ❌     | - (the `fixme` Start-page creation tests were removed in #12083; the Start card only opens the launcher, see Start Page)                                                                                                                                                                                                                                                |
| Create batch session (Start page)                        | ❌     | - (see above)                                                                                                                                                                                                                                                                                                                                                           |
| Create interactive session (Session page)                | ✅     | `Create, monitor, and terminate interactive session` (`session-lifecycle.spec.ts`, drives the Session Launcher)                                                                                                                                                                                                                                                         |
| Create batch session (Session page)                      | ✅     | `Batch session completes automatically` (`session-lifecycle.spec.ts`)                                                                                                                                                                                                                                                                                                   |
| Session lifecycle (create/monitor/terminate)             | ✅     | `Create, monitor, and terminate interactive session`                                                                                                                                                                                                                                                                                                                    |
| Batch session auto-completion                            | ✅     | `Batch session completes automatically`                                                                                                                                                                                                                                                                                                                                 |
| View container logs                                      | ✅     | `View session container logs`                                                                                                                                                                                                                                                                                                                                           |
| Monitor resource usage                                   | ✅     | `Monitor session resource usage`                                                                                                                                                                                                                                                                                                                                        |
| Status transitions                                       | ✅     | `Session status transitions are correct`                                                                                                                                                                                                                                                                                                                                |
| Bulk terminate disabled for terminated                   | ✅     | `Cannot select terminated sessions for bulk operations`                                                                                                                                                                                                                                                                                                                 |
| Sensitive env vars cleared on reload                     | ✅     | `Sensitive environment variables are cleared when the browser is reloaded.`                                                                                                                                                                                                                                                                                             |
| Scheduling history modal                                 | ✅     | `Admin can open the scheduling history from the status badge and read, expand, refresh and close it` (via mocked GraphQL)                                                                                                                                                                                                                                               |
| Session name click → SessionDetailDrawer                 | 🚧     | `Session detail drawer renders correctly and can show dependency info` (fixme: requires running agent)                                                                                                                                                                                                                                                                  |
| Drawer opens promptly under held refetch (FR-3568)       | ✅     | `User can open the session detail drawer promptly while a session-list refetch is held in flight` (`session-detail-drawer-transition-delay.spec.ts`)                                                                                                                                                                                                                    |
| Multi-node status badge kernel breakdown (FR-3924)       | ✅     | `User can see the kernel breakdown on a creating multi-node badge and only the status reason on a single-node one` (via mocked GraphQL)                                                                                                                                                                                                                                 |
| Dependencies column toggle                               | ✅     | `Dependencies column can be enabled via table settings`                                                                                                                                                                                                                                                                                                                 |
| Session type filtering (interactive/batch/inference)     | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Running/Finished status toggle                           | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Property filtering (name, resource group, agent)         | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Session table sorting                                    | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Pagination                                               | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Batch terminate → TerminateSessionModal                  | ❌     | -                                                                                                                                                                                                                                                                                                                                                                       |
| Scheduling history modal → SessionSchedulingHistoryModal | ✅     | `Admin can open the scheduling history from the status badge and read, expand, refresh and close it`, `Admin can list the filter properties and apply and remove Phase and Result filters`, `Admin can filter by Created At and Updated At with a date picker and its after/before operators` (steps cover columns, ordering, expand/collapse, refresh, close, filters) |
| Session detail audit log Action column and filter        | ✅     | `Admin can filter a session audit log by action name` (via mocked GraphQL)                                                                                                                                                                                                                                                                                              |
| Resource policy warnings                                 | ✅     | `User can see the insufficient-resources warning when the keypair resource policy allows no CPU or memory` (`session-creation.spec.ts`)                                                                                                                                                                                                                                 |
| Header session monitor chip (experimental setting)       | ✅     | `User can enable the session monitor and see their unfinished session count in the header`                                                                                                                                                                                                                                                                              |
| Session monitor popover → SessionDetailDrawer            | ✅     | `User can open a watched session in the detail drawer from the session monitor popover` (via mocked GraphQL)                                                                                                                                                                                                                                                            |

**Coverage: 🔶 18/27 features**

---

### 5. Session Launcher (`/session/start`)

**Test files:** Covered indirectly via [`e2e/project/session/session-creation.spec.ts`](project/session/session-creation.spec.ts), [`e2e/project/session/session-template-modal.spec.ts`](project/session/session-template-modal.spec.ts), [`e2e/project/session/session-cluster-mode.spec.ts`](project/session/session-cluster-mode.spec.ts), [`e2e/project/session/session-dependency.spec.ts`](project/session/session-dependency.spec.ts), [`e2e/project/session/session-lifecycle.spec.ts`](project/session/session-lifecycle.spec.ts), [`e2e/project/session/session-launcher-minimum-required-preset.spec.ts`](project/session/session-launcher-minimum-required-preset.spec.ts), [`e2e/project/session/session-resource-preset-scope.spec.ts`](project/session/session-resource-preset-scope.spec.ts)

**Steps:** 1.Session Type → 2.Environments & Resource → 3.Data & Storage → 4.Network → 5.Confirm
**Modals:** `SessionTemplateModal` (recent history)

| Feature                                | Status | Test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Basic session creation                 | ✅     | `Create, monitor, and terminate interactive session` (`session-lifecycle.spec.ts`)                                                                                                                                                                                                                                                                                                                                                                                                   |
| Multi-step form navigation (5 steps)   | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Environment/image selection            | 🔶     | Partial (used in creation tests)                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Resource allocation (CPU/memory/GPU)   | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Resource presets                       | ✅     | `User can choose the Minimum requirements preset, see its values settle, open the sub-path picker, and keep a memory value written in another unit` (`session-launcher-minimum-required-preset.spec.ts`), `User can tell a resource-group preset from a same-named global preset, cannot see another group's preset, and selects it alone`, `User can see a mismatch warning after switching away from the selected preset resource group` (`session-resource-preset-scope.spec.ts`) |
| HPC optimization settings              | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| VFolder mounting (Step 3)              | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Port configuration (Step 4)            | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Batch schedule/timeout options         | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Session dependency via useStartSession | 🚧     | `Creates batch + interactive session with dependency` (fixme: requires running agent)                                                                                                                                                                                                                                                                                                                                                                                                |
| Form validation errors                 | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Cluster mode warning (multi-node x1)   | 🔶     | `User sees the size-1 warning with Multi Node, loses it on Single Node, and sees it again on Multi Node`, `User sees no warning with Single Node mode and cluster size 1` (`session-cluster-mode.spec.ts`; 3 more tests skipped by cluster-size limits)                                                                                                                                                                                                                              |
| Session history → SessionTemplateModal | ✅     | `User sees the Multi Node badge with its node count only on multi-node history rows, and can close the modal with X or by picking a row`, `Created session appears in Recent History and can be re-launched from template` (`session-template-modal.spec.ts`)                                                                                                                                                                                                                        |

**Coverage: 🔶 3/13 features** (most only indirectly tested)

---

### 6. Serving / Model Service (`/serving`)

**Test files:** [`e2e/project/deployments/serving-deploy-lifecycle.spec.ts`](project/deployments/serving-deploy-lifecycle.spec.ts) (integration, `@integration @serving`)

> `/serving` and `/serving/:serviceId` now redirect to the project Deployments page (`ProjectScopedRedirect` in `react/src/routes.tsx`); the lifecycle spec drives the Deployments page. The former Endpoint Detail section was removed with its spec (`endpoint-route-table.spec.ts`), since that route is only a redirect now.

**Filter:** Active | Destroyed (radio)
**Primary action:** "Start Service" → navigates to `/service/start`
**Table link:** Endpoint name → navigates to `/serving/:serviceId`
**Row actions:** Edit → `/service/update/:endpointId`, Delete → confirm modal

| Feature                                                   | Status | Test                                                                                             |
| --------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| Endpoint list rendering                                   | ✅     | `Admin can terminate a deployed service` (its delete flow finds the row in the Deployments list) |
| "Start Service" → navigate to `/service/start`            | ❌     | -                                                                                                |
| Endpoint name click → EndpointDetailPage                  | ❌     | -                                                                                                |
| Status filtering (Active/Destroyed)                       | ❌     | -                                                                                                |
| Property filtering                                        | ❌     | -                                                                                                |
| Edit endpoint → navigate to `/service/update/:endpointId` | ❌     | -                                                                                                |
| Delete endpoint → confirm dialog                          | ✅     | `Admin can terminate a deployed service`                                                         |

**Coverage: 🔶 2/7 features**

---

### 7b. Deployment — Add Revision (`/deployments/:deploymentId`)

**Test files:**

- [`e2e/project/deployments/add-revision-manual-image.spec.ts`](project/deployments/add-revision-manual-image.spec.ts) (integration; requires a live backend with an existing deployment; the #10038 Additional Mounts test provisions its own deployment and folders)
- [`e2e/project/deployments/add-revision-command-shell.spec.ts`](project/deployments/add-revision-command-shell.spec.ts) (hybrid mock — real deployment shell + live model folder, modal-internal GraphQL stubbed; FR-3205)
- [`e2e/project/deployments/add-revision-runtime-defaults.spec.ts`](project/deployments/add-revision-runtime-defaults.spec.ts) (hybrid mock — real deployment shell, runtime-variant / defaults GraphQL stubbed; FR-3342)

**Shared drivers / mocks:** [`e2e/mocks/serving/add-revision-support.ts`](mocks/serving/add-revision-support.ts), [`e2e/mocks/serving/add-revision-mock.ts`](mocks/serving/add-revision-mock.ts)

**Modal:** `DeploymentAddRevisionModal` (Advanced/Custom mode)

| Feature                                                                                                                                                                                                                           | Status | Test                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manual image name accepted → revision mutation carries resolved id (FR-3278)                                                                                                                                                      | ✅     | `a manually entered image is accepted and submitted as a resolved image`                                                                                                                                                                                                           |
| Custom-mode Start Command: Execution (Shell/Exec) + Shell input appear immediately, no Basic/Advanced toggle (FR-3205; toggle removed per devops feedback, 2026-08-07)                                                            | ✅     | `Admin sees Execution and Shell controls immediately, Exec hides Shell, and Model Definition File Path sits under Advanced Settings` (steps `Shell mode shows the command, Execution and Shell controls`, `Exec hides Shell and relabels the command as a single-line argv input`) |
| Start Command is optional — empty submit reaches the mutation (FR-3205)                                                                                                                                                           | ✅     | `Admin can add a revision with an empty Start Command (the command is optional)`                                                                                                                                                                                                   |
| Raw command sent verbatim (no tokenization), shell = `/bin/bash` by default when left unchanged (FR-3205)                                                                                                                         | ✅     | `Admin submits the raw command verbatim, with shell = /bin/bash (the default) when left unchanged`                                                                                                                                                                                 |
| Shell mode submits `shell` = the chosen shell binary (FR-3205)                                                                                                                                                                    | ✅     | `Admin submits shell = the chosen shell binary when Shell mode overrides the default`                                                                                                                                                                                              |
| Exec mode submits `shell` = null (FR-3205)                                                                                                                                                                                        | ✅     | `Admin submits shell = null in Exec mode`                                                                                                                                                                                                                                          |
| Model Definition File Path restored under Advanced Settings, optional (FR-3205)                                                                                                                                                   | ✅     | same test, step `Model Definition File Path is hidden until Advanced Settings opens`                                                                                                                                                                                               |
| Config-reading variant shows Service Configuration; hides runtime-parameter presets (FR-3342)                                                                                                                                     | ✅     | `Admin sees the Service Configuration section for a config-reading variant (custom), with the variant defaultModelDefinition as placeholders that the Model Definition File Path leaves unchanged` (step `reads=true shows Service Configuration, not runtime parameters`)         |
| Non-config-reading variant shows runtime presets + default-command warning note (FR-3342)                                                                                                                                         | ✅     | `Admin sees runtime-parameter presets and the default-command note for a non-config-reading variant (vllm)`                                                                                                                                                                        |
| DB `defaultModelDefinition` drives command / port / health-check placeholders (FR-3342)                                                                                                                                           | ✅     | same test, steps `the DB defaultModelDefinition fills the placeholders, not the values`, `the Max Retries placeholder is the DB default once Health Check is on`                                                                                                                   |
| vfolder `model-definition.yaml` overrides DB-default placeholders (two-layer precedence) (FR-3342)                                                                                                                                | ✅     | `Admin sees a selected model folder’s model-definition.yaml override the DB-default command / port / health-check placeholders`                                                                                                                                                    |
| Partial vfolder `model-definition.yaml` overrides only its defined fields; the rest fall back to the DB baseline field-by-field (FR-3342)                                                                                         | ✅     | `Admin sees a partial model-definition.yaml override only the fields it defines, falling back to the DB baseline for the rest`                                                                                                                                                     |
| Model Definition File Path value does not feed back into the command placeholder (FR-3342)                                                                                                                                        | ✅     | same config-reading test, step `typing a Model Definition File Path keeps the command placeholder`                                                                                                                                                                                 |
| Model Definition File Path hidden for a non-config-reading variant (FR-3342)                                                                                                                                                      | ✅     | asserted inside `Admin sees runtime-parameter presets and the default-command note for a non-config-reading variant (vllm)`                                                                                                                                                        |
| Health Check on with every detail field blank: fields optional, Path / Max Retries / Startup Grace Period placeholders from the model definition, the rest from manager defaults, mutation sends only `{ enable: true }` (#10223) | ✅     | `Admin can add a revision with health check enabled and detail fields left blank`                                                                                                                                                                                                  |
| Additional Mounts folder select: a general folder is listed, model folders (including the picked one) are not, the pick shows as a source → mount path row, and the added revision carries the mount (#10038)                     | ✅     | `Admin can add a revision that mounts an additional general folder`                                                                                                                                                                                                                |
| Command prefill suppressed when the source revision's variant does not read config files (FR-3342)                                                                                                                                | ⏸️     | deferred — the "Load current revision" prefill path needs a full `DeploymentDetailPageQuery` mock with a `currentRevision`                                                                                                                                                         |
| `definitionPath` sent as null for a non-config-reading variant (FR-3342)                                                                                                                                                          | ⏸️     | submit-path guard; the field is unreachable in the UI for those variants, so only the mutation payload shows it                                                                                                                                                                    |

**Coverage: 🔶 16/18 features** (2 deferred)

> The FR-3205 preset-side change (the Admin Deployment Preset form no longer coerces
> Basic mode's `shell` to the client default) has its own suite — see
> "7c. Admin Deployment Preset — Service Configuration" below.

---

### 7c. Admin Deployment Preset — Service Configuration (`/admin/deployments/deployment-presets/new`)

**Test files:**

- [`e2e/admin/deployments/admin-preset-service-config.spec.ts`](admin/deployments/admin-preset-service-config.spec.ts) (hybrid mock — real login + navigation to the create-preset wizard, page-internal GraphQL stubbed by operation name; FR-3474)

**Shared mocks:** [`e2e/mocks/serving/admin-preset-mock.ts`](mocks/serving/admin-preset-mock.ts)

**Page:** `AdminDeploymentPresetSettingPageContent` (create-preset wizard, Basic Info step)

| Feature                                                                                                                                                                                                                            | Status | Test                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service Configuration shown for a config-reading variant; Start Command / Port optional (BA-6613); Execution/Shell always visible, no Basic/Advanced toggle; Shell pre-filled with the backend default; Exec hides Shell (FR-3474) | ✅     | `Admin sees Service Configuration optional with Shell pre-filled, Exec hiding Shell, and creates a preset carrying Service Configuration, Health Check, and a Pre-Start Action` (steps `Command and Port are optional, Shell is pre-filled`, `Exec hides Shell and relabels Command`) |
| Full Create submission carries Service Configuration / Health Check / Pre-Start Actions in the expected nested `modelDefinition.models[0].service` shape (FR-3474)                                                                 | ✅     | same test, step `the create payload carries every service field`                                                                                                                                                                                                                      |
| Leaving Start Command and Port blank still submits successfully — `command` omitted, `port` falls back to the submit-mapping layer's default (FR-3474/BA-6613)                                                                     | ✅     | `Admin creates a preset with Start Command and Port left blank, and one with health check enabled and blank detail fields` (step `Start Command and Port left blank`)                                                                                                                 |
| Health Check on with every detail field blank: placeholders show the preset defaults (`/health`, 10, 10, 15, 200, 1800), Create sends only `{ enable: true }` (#10223)                                                             | ✅     | same test, step `health check enabled with blank detail fields (#10223)`                                                                                                                                                                                                              |

**Coverage: ✅ 4/4 features**

---

### 8. Service Launcher (`/service/start`, `/service/update/:endpointId`)

**Test files:** [`e2e/project/deployments/serving-deploy-lifecycle.spec.ts`](project/deployments/serving-deploy-lifecycle.spec.ts) (integration, `@integration @serving`)

| Feature                 | Status | Test                                                                                                             |
| ----------------------- | ------ | ---------------------------------------------------------------------------------------------------------------- |
| Create model service    | ✅     | `Admin can deploy a model service from the Deployments page` (Create Deployment, then an Advanced-mode revision) |
| Update existing service | ❌     | -                                                                                                                |
| Resource configuration  | ❌     | -                                                                                                                |
| Model folder selection  | ❌     | -                                                                                                                |
| Form validation         | ❌     | -                                                                                                                |

**Coverage: 🔶 1/5 features**

---

### 9. Data / VFolder (`/data`)

**Test files:** [`e2e/project/data/vfolder-crud.spec.ts`](project/data/vfolder-crud.spec.ts), [`e2e/project/data/vfolder-explorer-modal.spec.ts`](project/data/vfolder-explorer-modal.spec.ts), [`e2e/project/data/vfolder-consecutive-deletion.spec.ts`](project/data/vfolder-consecutive-deletion.spec.ts), [`e2e/project/data/file-upload.spec.ts`](project/data/file-upload.spec.ts), [`e2e/project/data/file-upload-dnd.spec.ts`](project/data/file-upload-dnd.spec.ts), [`e2e/project/data/file-upload-duplicate.spec.ts`](project/data/file-upload-duplicate.spec.ts), [`e2e/project/data/file-upload-subdirectory.spec.ts`](project/data/file-upload-subdirectory.spec.ts), [`e2e/project/data/file-create.spec.ts`](project/data/file-create.spec.ts), [`e2e/project/data/vfolder-type-selection.spec.ts`](project/data/vfolder-type-selection.spec.ts), [`e2e/project/data/vfolder-explorer-url-desync.spec.ts`](project/data/vfolder-explorer-url-desync.spec.ts), [`e2e/project/data/vfolder-explorer-side-panel-reset.spec.ts`](project/data/vfolder-explorer-side-panel-reset.spec.ts), [`e2e/admin/data/admin-data-folder-create.spec.ts`](admin/data/admin-data-folder-create.spec.ts)

**Tabs:** Active | Deleted
**Filter (Active tab):** all | general | pipeline | automount | model
**Primary action:** "Create Folder" → `FolderCreateModal`
**Table link:** Folder name → Folder Explorer
**Bulk actions (Active):** Move to Trash → `DeleteVFolderModal`
**Bulk actions (Deleted):** Restore → `RestoreVFolderModal`
**Row actions:** Share → `InviteFolderSettingModal`, Permission info → `SharedFolderPermissionInfoModal`

| Feature                                                                        | Status | Test                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create folder (default) → FolderCreateModal                                    | ✅     | `User can create a vFolder by selecting a specific location` (the default General folder, with a chosen host; the separate no-location test was dropped as a duplicate in #12083)                                                  |
| Create folder (specific location) → FolderCreateModal                          | ✅     | `User can create a vFolder by selecting a specific location`                                                                                                                                                                       |
| Create model folder → FolderCreateModal                                        | ✅     | `User can create cloneable Model vFolder` (checks the Model usage mode, then cloneable)                                                                                                                                            |
| Create cloneable model folder                                                  | ✅     | `User can create cloneable Model vFolder`                                                                                                                                                                                          |
| Create R/W folder                                                              | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Create R/O folder                                                              | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Create auto-mount folder                                                       | ✅     | `User is offered project auto-mount in a general project and can create an Auto Mount folder in the personal project` (`vfolder-type-selection.spec.ts`)                                                                           |
| Create project folder in a general project (visibility notice + confirm modal) | ✅     | `User can create a project folder in a general project after confirming its visibility` (#10501)                                                                                                                                   |
| Auto Mount offered only in the personal project                                | ✅     | same test, step `a general project offers auto-mount at project scope` (#10501)                                                                                                                                                    |
| Create modal resets its form after cancel                                      | ✅     | `User can reopen the folder creation modal with an empty form after canceling`                                                                                                                                                     |
| Delete / trash / restore / purge                                               | ✅     | `User can create, delete(move to trash), restore, delete forever vFolder`                                                                                                                                                          |
| Consecutive deletion                                                           | ✅     | `User can permanently delete multiple VFolders consecutively`                                                                                                                                                                      |
| Share folder → InviteFolderSettingModal                                        | ✅     | `Invitee can accept a shared vFolder and leave it` (shares, then the invitee sees the inviter email — FR-2982 — and accepts)                                                                                                       |
| Leave shared folder → SharedFolderPermissionInfoModal                          | ✅     | `Invitee can accept a shared vFolder and leave it`                                                                                                                                                                                 |
| File upload (button)                                                           | ✅     | `User can upload a single file and then several files via Upload button` (steps `upload one file`, `upload two files at once`)                                                                                                     |
| File upload (drag & drop)                                                      | ✅     | `User can upload a file via drag and drop`                                                                                                                                                                                         |
| File upload (duplicate handling)                                               | ✅     | `User can cancel, overwrite, or partly skip an upload that collides with existing files` (steps `cancel a duplicate upload`, `see the colliding file listed and overwrite it`, `deselect the collision and still upload the rest`) |
| File upload (permissions)                                                      | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| File upload (subdirectory)                                                     | ✅     | `User can upload a file to a subdirectory`                                                                                                                                                                                         |
| Explorer modal (CRUD)                                                          | ✅     | `User can open a folder they created, see its details and write actions, and close the explorer` (Upload and Create Folder enabled)                                                                                                |
| Explorer modal (read-only)                                                     | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Explorer modal (error handling)                                                | ✅     | `User sees error message when accessing non-existent VFolder`                                                                                                                                                                      |
| Explorer modal (open/close)                                                    | ✅     | `User can open a folder they created, see its details and write actions, and close the explorer`                                                                                                                                   |
| Explorer modal (file browser)                                                  | ✅     | `User can access File Browser from VFolder explorer modal`                                                                                                                                                                         |
| Explorer modal (file browser fallback, `defaultFileBrowserImage` unset)        | ✅     | `File Browser button falls back to an installed image when defaultFileBrowserImage is unset` (env-gated `@requires-image-filebrowser`)                                                                                             |
| Explorer modal (details view)                                                  | ✅     | `User can open a folder they created, see its details and write actions, and close the explorer` (owner email and mount permission)                                                                                                |
| Explorer modal (opens despite suspending detail query, URL-param desync)       | ✅     | `clicking a folder opens the explorer even when the detail query suspends inside the nuqs transition` (FR-3358 regression)                                                                                                         |
| Explorer modal (side panel resets to Metadata per session)                     | ✅     | `User can see the side panel start on Metadata when opening another folder after viewing the Audit Log` (steps `the first folder opens on Metadata; switch to Audit Log`, `a different folder opens on Metadata again`; FR-4005)   |
| File creation (Create File button)                                             | ✅     | `User can create text and yaml files in the file explorer` (opens the Create File modal)                                                                                                                                           |
| File creation (new file)                                                       | ✅     | same test, step `create ${fileName}` for a text file                                                                                                                                                                               |
| File creation (yaml config)                                                    | ✅     | same test, step `create ${fileName}` for a yaml file                                                                                                                                                                               |
| File creation (empty name validation)                                          | ✅     | `User cannot create a file with an empty name or a path separator in it`                                                                                                                                                           |
| File creation (invalid chars validation)                                       | ✅     | same test (`/` and `\` in the name)                                                                                                                                                                                                |
| File creation (read-only disabled)                                             | ❌     | - (the skipped read-only test was removed in #12083)                                                                                                                                                                               |
| Type selection: User-type default                                              | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Type selection: Project-type (admin)                                           | ✅     | `folder created from the admin Data page lands in the project chosen in the modal` (`admin/data/admin-data-folder-create.spec.ts`)                                                                                                 |
| Type selection: Project disabled for model mode                                | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Type selection: Project disabled for automount                                 | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Type selection: Project enabled for general                                    | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Type selection: User-only for regular user                                     | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Type selection: Both types for admin                                           | ❌     | - (no such test existed before #12083 either; the row was stale)                                                                                                                                                                   |
| Edit labels (Labels column hover action) and filter by clicking a label        | ✅     | `User can edit labels on a folder and filter the list by a label`                                                                                                                                                                  |
| Bulk add labels to selected folders                                            | ✅     | `User can add labels to multiple selected folders`                                                                                                                                                                                 |
| Explorer Metadata tab: edit labels from the Labels row                         | ✅     | `User can edit folder labels from the explorer Metadata tab`                                                                                                                                                                       |
| Explorer Metadata tab: Edit labels disabled without UPDATE permission          | ✅     | `User cannot edit labels of a folder without update permission in the explorer` (permissions mocked)                                                                                                                               |
| Active/Deleted tab switching                                                   | ❌     | -                                                                                                                                                                                                                                  |
| Usage mode filtering (general/pipeline/automount/model)                        | ❌     | -                                                                                                                                                                                                                                  |
| Property filtering (name, status, location)                                    | ❌     | -                                                                                                                                                                                                                                  |
| Folder table sorting                                                           | ❌     | -                                                                                                                                                                                                                                  |
| Pagination                                                                     | ❌     | -                                                                                                                                                                                                                                  |
| Storage status / quota display                                                 | ❌     | -                                                                                                                                                                                                                                  |
| Bulk trash → DeleteVFolderModal                                                | ❌     | -                                                                                                                                                                                                                                  |
| Bulk restore → RestoreVFolderModal                                             | ❌     | -                                                                                                                                                                                                                                  |
| Invitation notifications                                                       | ❌     | -                                                                                                                                                                                                                                  |
| Shared folder permission → SharedFolderPermissionInfoModal                     | ❌     | -                                                                                                                                                                                                                                  |
| File download                                                                  | ❌     | -                                                                                                                                                                                                                                  |

**Coverage: 🔶 34/56 features** (3 rows were already stale before #12083; see their notes)

---

### 10. Model Store (`/model-store`)

**Test files:** [`e2e/project/model-store/model-card-drawer.spec.ts`](project/model-store/model-card-drawer.spec.ts)

**Drawer:** `ModelCardDrawer` (card click), **Modal:** `ModelCardDeployModal` (deploy)

| Feature                          | Status | Test                                                                                                                                                                                                                                                   |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Model card list rendering        | ✅     | `admin can open a model card drawer, read its details and close it` (step `clicking a card opens its drawer with the title and Deploy`)                                                                                                                |
| Model card drawer metadata       | ✅     | same test, steps `the drawer shows the description`, `the drawer shows task, category, label and license tags`, `the drawer shows the metadata table`, `the drawer renders the README as markdown`                                                     |
| Deploy modal (no presets)        | ✅     | `admin cannot deploy a model card without presets and sees why in the deploy modal`                                                                                                                                                                    |
| Deploy modal (multi-preset)      | ✅     | `admin can deploy with the default preset and resource group and lands on the deployment page`, `admin can pick another preset in the deploy modal and deploy with it`, `admin can pick a resource group and close the deploy modal without deploying` |
| Auto-deploy (single preset + RG) | ✅     | `admin can auto-deploy when single preset and resource group available`                                                                                                                                                                                |

**Coverage: ✅ 5/5 features** (post-deploy banners: see Deployments, `e2e-agent/project/deployments/deployment-lifecycle.e2e.ts`)

---

### 10b. Admin Model Store (`/admin-model-store`)

**Test files:** [`e2e/admin/deployments/model-store-management/admin-model-card-page-load.spec.ts`](admin/deployments/model-store-management/admin-model-card-page-load.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-filter.spec.ts`](admin/deployments/model-store-management/admin-model-card-filter.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-create.spec.ts`](admin/deployments/model-store-management/admin-model-card-create.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-edit.spec.ts`](admin/deployments/model-store-management/admin-model-card-edit.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-delete.spec.ts`](admin/deployments/model-store-management/admin-model-card-delete.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-access-control.spec.ts`](admin/deployments/model-store-management/admin-model-card-access-control.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-sort-refresh.spec.ts`](admin/deployments/model-store-management/admin-model-card-sort-refresh.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-url-state.spec.ts`](admin/deployments/model-store-management/admin-model-card-url-state.spec.ts)

**Requires:** Superadmin login
**Primary action:** "Create Model Card" → modal
**Row actions:** Edit (setting icon), Delete (trash icon)
**Bulk actions:** Bulk delete via header checkbox selection

| Feature                                                   | Status | Test                                                                                                                                                                                                        |
| --------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page load and table rendering                             | ✅     | `Superadmin can view the Admin Model Card management page with correct row data` (`admin-model-card-page-load.spec.ts`)                                                                                     |
| Column visibility and pagination                          | ✅     | same test, step `view the page, its toolbar and its columns`; `Superadmin can change page size in the pagination`                                                                                           |
| Name filter search                                        | ✅     | `Superadmin can persist filter and sort state in the URL query parameters` (step `filter state survives a reload`, a name filter leaves one matching row; `admin-model-card-url-state.spec.ts`)             |
| Filter clear and empty state                              | ✅     | `Superadmin sees an empty table for a non-matching filter and can clear it to restore the full list` (`admin-model-card-filter.spec.ts`)                                                                    |
| Open create modal                                         | ✅     | `Superadmin can open the Create Model Card modal and create a model card with all fields populated` (step `the Create modal shows every field`)                                                             |
| Create with required fields only                          | ✅     | `Superadmin can create a model card with only required fields`                                                                                                                                              |
| Create with all fields                                    | ✅     | same test, step `create with every field populated`                                                                                                                                                         |
| Create validation (name required)                         | ✅     | `Superadmin cannot create a model card without a Name or a Model Storage Folder, and can cancel the modal` (step `both required fields report an error`)                                                    |
| Create validation (VFolder required)                      | ✅     | same test, step `the missing folder alone still blocks the submit`                                                                                                                                          |
| Cancel create modal                                       | ✅     | same test, step `cancel without creating anything`                                                                                                                                                          |
| Open edit modal                                           | ✅     | `Superadmin can open the Edit Model Card modal, is stopped by validation, can cancel, and can update metadata` (step `open the Edit modal from the table row`)                                              |
| Update model card fields                                  | ✅     | same test, step `update the model card's metadata`                                                                                                                                                          |
| Edit validation                                           | ✅     | same test, step `cannot save with the Name cleared`                                                                                                                                                         |
| Cancel edit modal                                         | ✅     | same test, step `cancel the Edit modal without saving`                                                                                                                                                      |
| Single delete with confirmation                           | ✅     | `Superadmin can select and deselect a model card, cancel its deletion, and delete the card only` (step `delete the card only, with typed confirmation`)                                                     |
| Cancel single delete                                      | ✅     | same test, step `cancel a single-delete confirmation`                                                                                                                                                       |
| Delete card + folder together (checkbox)                  | ✅     | `Superadmin can delete a model card and its associated folder, and navigate to trash with folder filter`                                                                                                    |
| Notification + Go to Trash with folder filter             | ✅     | same test                                                                                                                                                                                                   |
| Delete card only, folder kept notification                | ✅     | `Superadmin can select and deselect a model card, cancel its deletion, and delete the card only` (step `delete the card only, with typed confirmation`)                                                     |
| Go to Trash without folder filter                         | ✅     | `Superadmin can bulk delete model cards and move their associated folders to trash` (lands on the Trash tab without a folder filter)                                                                        |
| Bulk select and delete                                    | ✅     | same test, step `bulk delete, keeping the folders`                                                                                                                                                          |
| Cancel bulk delete                                        | ✅     | same test, step `cancel a bulk deletion`                                                                                                                                                                    |
| Clear selection                                           | ✅     | `Superadmin can select and deselect a model card, cancel its deletion, and delete the card only` (step `clear a row selection with Deselect all`)                                                           |
| Select all via header checkbox                            | ✅     | same test, step `select all rows with the header checkbox`                                                                                                                                                  |
| Bulk delete + move folders to trash (checkbox)            | ✅     | `Superadmin can bulk delete model cards and move their associated folders to trash`                                                                                                                         |
| Bulk delete notification → Go to Trash (no folder filter) | ✅     | same test                                                                                                                                                                                                   |
| Non-admin access blocked                                  | ✅     | `Non-superadmin user can neither open the Admin Model Store page nor see its menu item` (`admin-model-card-access-control.spec.ts`)                                                                         |
| URL state persistence (filter/sort/pagination)            | ✅     | `Superadmin can persist filter and sort state in the URL query parameters`, `Superadmin can navigate pages and persist pagination state in the URL query parameters` (`admin-model-card-url-state.spec.ts`) |

**Coverage: ✅ 28/28 features**

---

### 11. Storage Host Settings (`/storage-settings/:hostname`)

**Test files:** None

| Feature              | Status | Test |
| -------------------- | ------ | ---- |
| Storage host details | ❌     | -    |
| Resource panel       | ❌     | -    |
| Quota settings       | ❌     | -    |

**Coverage: ❌ 0/3 features**

---

### 12. My Environment (`/my-environment`)

**Test files:** [`e2e/project/my-environment/my-environment.spec.ts`](project/my-environment/my-environment.spec.ts)

| Feature                   | Status | Test                                                                     |
| ------------------------- | ------ | ------------------------------------------------------------------------ |
| Custom image list         | ✅     | `User can see the custom image list with expected columns and search it` |
| Image management (search) | ✅     | same test, step `search by a word of the first row`                      |

**Coverage: ✅ 2/2 features**

---

### 13. Environment / Images (`/environment`)

**Test files:** None (`e2e/environment/environment.spec.ts` and `registry.spec.ts` were deleted in #10552)

**Tabs:** Images | Resource Presets | Container Registries (superadmin)

#### Images Tab

**Row actions:** `ImageInstallModal`, `ManageAppsModal`, `ManageImageResourceLimitModal`, Rescan (superadmin, ALIVE rows)
**Filter:** `BAIPropertyFilter` (Name, Architecture, Status, Type, Registry)

| Feature                                              | Status | Test                                                                                        |
| ---------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| Image list rendering                                 | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Image resource limit → ManageImageResourceLimitModal | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Image app management → ManageAppsModal               | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Image installation → ImageInstallModal               | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Rescan a single ALIVE image (row action)             | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Rescan hidden on non-ALIVE rows                      | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| BAIPropertyFilter UI rendering                       | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Filter by name (free text)                           | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Filter by architecture (strict selection)            | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Filter by status (strict selection)                  | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Filter by type (strict selection)                    | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Filter by registry (free text)                       | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Multiple filters with reset-all                      | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Clear single filter tag                              | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Clear all filters (reset-all button)                 | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Pagination reset on filter                           | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Strict selection rejects freeform                    | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Empty state for non-matching filter                  | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Table column settings → TableColumnsSettingModal     | ❌     | -                                                                                           |

#### Resource Presets Tab

**Primary action:** "+" → `ResourcePresetSettingModal`
**Row actions:** Edit → `ResourcePresetSettingModal`, Delete → Popconfirm

| Feature                                    | Status | Test |
| ------------------------------------------ | ------ | ---- |
| Preset list rendering                      | ❌     | -    |
| Create preset → ResourcePresetSettingModal | ❌     | -    |
| Edit preset → ResourcePresetSettingModal   | ❌     | -    |
| Delete preset → Popconfirm                 | ❌     | -    |

#### Container Registries Tab (superadmin)

**Primary action:** "+" → `ContainerRegistryEditorModal`
**Row actions:** Edit → `ContainerRegistryEditorModal`, Delete → Popconfirm, Enable/Disable toggle

| Feature                                        | Status | Test                                                                                        |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| Registry list rendering                        | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Create registry → ContainerRegistryEditorModal | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Edit registry → ContainerRegistryEditorModal   | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Delete registry → Popconfirm                   | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Enable/disable registry toggle                 | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |
| Registry filtering / search                    | ❌     | - (`e2e/environment/` specs were deleted in #10552, before #12083; no spec covers this now) |

**Coverage: ❌ 0/29 features** (the specs were deleted in #10552)

---

### 14. Configurations (`/admin/system-settings?tab=configurations`, formerly `/settings`)

**Test files:** [`e2e/common/config/page-access-control.spec.ts`](common/config/page-access-control.spec.ts)

**Modals:** `OverlayNetworkSettingModal`, `SchedulerSettingModal`

| Feature                                              | Status | Test                                                                                                                                                                                               |
| ---------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Block list menu hiding                               | ✅     | `Superadmin sees 404 page when accessing blocklisted pages directly` (the blocklisted items leave the sidebar)                                                                                     |
| Inactive list menu disabling                         | ✅     | `Superadmin sees pages in inactiveList as disabled in menu but can still open them` (step `Dashboard is disabled and clicking it does nothing`)                                                    |
| 404 for blocked pages                                | ✅     | `Superadmin sees 404 page when accessing blocklisted pages directly`                                                                                                                               |
| Project-admin page blocklist (canonical + legacy)    | ✅     | `User sees 404 page when accessing a blocklisted project-admin page`                                                                                                                               |
| 401 for unauthorized pages                           | ✅     | `Regular user sees 401 page when accessing admin/superadmin pages`                                                                                                                                 |
| Root redirect with blocklist                         | ✅     | `User sees 404 for a blocklisted dashboard and is redirected from root to the first available page` (steps `root skips the blocklisted dashboard`, `root also skips a newly blocklisted job page`) |
| Combined blocklist + inactiveList                    | ✅     | `User sees correct behavior when both blocklist and inactiveList are configured`                                                                                                                   |
| Config clear restore behavior                        | ✅     | `Configuration can be cleared to restore normal behavior after a reload`                                                                                                                           |
| showNonInstalledImages setting                       | ❌     | - (`e2e/config/config.spec.ts` was deleted in #10552; no spec covers this now)                                                                                                                     |
| Overlay network setting → OverlayNetworkSettingModal | ❌     | -                                                                                                                                                                                                  |
| Scheduler setting → SchedulerSettingModal            | ❌     | -                                                                                                                                                                                                  |

**Coverage: 🔶 8/11 features**

---

### 15. Resources (`/agent-summary`, `/agent`)

**Test files:** [`e2e/project/agent-summary/agent-summary.spec.ts`](project/agent-summary/agent-summary.spec.ts), [`e2e/admin/agent/agent-list-status-tabs.spec.ts`](admin/agent/agent-list-status-tabs.spec.ts), [`e2e/admin/agent/resource-group-detail-drawer.spec.ts`](admin/agent/resource-group-detail-drawer.spec.ts)

**Tabs:** Agents | Storage Proxies | Resource Groups

#### Agent Summary (`/agent-summary`)

| Feature                               | Status | Test                                                                                         |
| ------------------------------------- | ------ | -------------------------------------------------------------------------------------------- |
| Agent Summary list with columns       | ✅     | `Admin can see the Agent Summary columns and switch between Connected and Terminated agents` |
| Connected/Terminated filter switching | ✅     | same test, step `switch to Terminated and back to Connected`                                 |

#### Agents Tab

**Table link:** Agent name → `AgentDetailDrawer`

| Feature                                                      | Status | Test                                                               |
| ------------------------------------------------------------ | ------ | ------------------------------------------------------------------ |
| Agent list with connected agents                             | ❌     | - (`e2e/agent/agent.spec.ts` was deleted in #10552, before #12083) |
| Inactive tab lists LOST/RESTARTING agents with status badges | ✅     | `Admin can list LOST and RESTARTING agents in the Inactive tab`    |
| Agent name click → AgentDetailDrawer                         | ❌     | -                                                                  |

#### Storage Proxies Tab

| Feature                      | Status | Test |
| ---------------------------- | ------ | ---- |
| Storage proxy list rendering | ❌     | -    |

#### Resource Groups Tab

**Primary action:** "+" → `ResourceGroupSettingModal`
**Table link:** Name → `ResourceGroupInfoModal`
**Row actions:** Edit → `ResourceGroupSettingModal`, Delete → Popconfirm

| Feature                                            | Status | Test |
| -------------------------------------------------- | ------ | ---- |
| Resource group list rendering                      | ❌     | -    |
| Create resource group → ResourceGroupSettingModal  | ❌     | -    |
| Resource group name click → ResourceGroupInfoModal | ❌     | -    |
| Edit resource group → ResourceGroupSettingModal    | ❌     | -    |
| Delete resource group → Popconfirm                 | ❌     | -    |

**Coverage: 🔶 3/11 features**

---

### 16. Resource Policy (`/resource-policy`)

**Test files:** [`e2e/admin/resource-policy/resource-policy.spec.ts`](admin/resource-policy/resource-policy.spec.ts)

**Tabs:** Keypair Policies | User Policies | Project Policies

#### Keypair Policies Tab

**Primary action:** "+" → `KeypairResourcePolicySettingModal`
**Table link:** Info icon → `KeypairResourcePolicyInfoModal`
**Row actions:** Edit → `KeypairResourcePolicySettingModal`, Delete → mutation

| Feature                                                   | Status | Test                                                                                                                        |
| --------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------- |
| Keypair policy list rendering                             | ✅     | `Admin can list, create, edit and delete a Keypair policy` (step `Admin can see Keypair policy list with expected columns`) |
| Create keypair policy → KeypairResourcePolicySettingModal | ✅     | same test, step `Admin can create a Keypair policy`                                                                         |
| View keypair policy → KeypairResourcePolicyInfoModal      | ❌     | -                                                                                                                           |
| Edit keypair policy → KeypairResourcePolicySettingModal   | ✅     | same test, step `Admin can edit a Keypair policy`                                                                           |
| Delete keypair policy                                     | ✅     | same test, step `Admin can delete a Keypair policy`                                                                         |

#### User Policies Tab

**Primary action:** "+" → `UserResourcePolicySettingModal`
**Row actions:** Edit → `UserResourcePolicySettingModal`, Delete → Popconfirm

| Feature                                             | Status | Test                                                                                      |
| --------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------- |
| User policy list rendering                          | ✅     | `Admin can list, create and delete a User policy` (step `Admin can see User policy list`) |
| Create user policy → UserResourcePolicySettingModal | ✅     | same test, step `Admin can create a User policy`                                          |
| Edit user policy → UserResourcePolicySettingModal   | ❌     | -                                                                                         |
| Delete user policy → Popconfirm                     | ✅     | same test, step `Admin can delete a User policy`                                          |

#### Project Policies Tab

**Primary action:** "+" → `ProjectResourcePolicySettingModal`
**Row actions:** Edit → `ProjectResourcePolicySettingModal`, Delete → Popconfirm

| Feature                                                   | Status | Test                                                                                            |
| --------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| Project policy list rendering                             | ✅     | `Admin can list, create and delete a Project policy` (step `Admin can see Project policy list`) |
| Create project policy → ProjectResourcePolicySettingModal | ✅     | same test, step `Admin can create a Project policy`                                             |
| Edit project policy → ProjectResourcePolicySettingModal   | ❌     | -                                                                                               |
| Delete project policy → Popconfirm                        | ✅     | same test, step `Admin can delete a Project policy`                                             |

**Coverage: 🔶 10/13 features**

---

### 17. User Credentials (`/credential`)

**Test files:** [`e2e/admin/users/user-crud.spec.ts`](admin/users/user-crud.spec.ts), [`e2e/admin/users/bulk-user-creation.spec.ts`](admin/users/bulk-user-creation.spec.ts), [`e2e/admin/users/credential-keypair.spec.ts`](admin/users/credential-keypair.spec.ts), [`e2e/admin/users/user-ip-restriction-enforcement.spec.ts`](admin/users/user-ip-restriction-enforcement.spec.ts), [`e2e/admin/users/bulk-create-from-csv.spec.ts`](admin/users/bulk-create-from-csv.spec.ts), [`e2e/admin/users/bulk-create-from-csv-submit.spec.ts`](admin/users/bulk-create-from-csv-submit.spec.ts), [`e2e/admin/users/user-project-membership.spec.ts`](admin/users/user-project-membership.spec.ts), [`e2e/admin/users/user-login-unblock.spec.ts`](admin/users/user-login-unblock.spec.ts)

**Tabs:** Users | Credentials

#### Users Tab

**Primary action:** "+" → `UserSettingModal`
**Dropdown action:** "Bulk Create Users" → `UserSettingModal` (bulk mode)
**Table link:** User name → `UserInfoModal`
**Row actions:** Edit → `UserSettingModal`, Delete → Popconfirm, Unblock login (More actions) → confirm dialog
**Bulk actions:** Bulk edit → `UpdateUsersModal`, Bulk delete → `PurgeUsersModal`

| Feature                                                  | Status | Test                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create user → UserSettingModal                           | ✅     | `Admin can create, update, deactivate, reactivate and purge a user` (step `Admin can create a new user`)                                                                                                                                                                                                                                                                                                                         |
| Bulk create users → UserSettingModal                     | ✅     | `Admin can bulk create a single user and multiple users`                                                                                                                                                                                                                                                                                                                                                                         |
| Bulk create single user                                  | ✅     | same test, step `Admin can bulk create a single user with the default count`                                                                                                                                                                                                                                                                                                                                                     |
| Bulk create modal open/cancel                            | ✅     | `Admin can open the bulk create modal and cancel it without creating users`                                                                                                                                                                                                                                                                                                                                                      |
| Bulk create users from CSV (client-side validation)      | ✅     | `admin sees the CSV preview validate rows and apply the global default password` (`bulk-create-from-csv.spec.ts`); the per-row validation matrix (missing values, unsupported columns, "Only show errors", missing required column, empty CSV, passwordless rows, unknown project) is the Vitest suite [`BulkCreateUserFromCSVModal.test.tsx`](../react/src/pages/AdminUsersPage/components/BulkCreateUserFromCSVModal.test.tsx) |
| Bulk create users from CSV → real submit + purge cleanup | ✅     | `admin creates users from a valid CSV and they are persisted` (`bulk-create-from-csv-submit.spec.ts`)                                                                                                                                                                                                                                                                                                                            |
| Update user → UserSettingModal                           | ✅     | same user CRUD test, steps `Admin can update user information (password change)`, `Created user can log in through the login form with the changed password`                                                                                                                                                                                                                                                                     |
| Filter users by clicking a label token                   | ✅     | `Admin can filter the user list by clicking a label token`                                                                                                                                                                                                                                                                                                                                                                       |
| Update user in >10 projects keeps every membership       | ✅     | `Admin can save a user in more than 10 projects without losing memberships`                                                                                                                                                                                                                                                                                                                                                      |
| Deactivate user                                          | ✅     | same test, step `Admin can deactivate a user`                                                                                                                                                                                                                                                                                                                                                                                    |
| Reactivate user                                          | ✅     | same test, step `Admin can reactivate an inactive user`                                                                                                                                                                                                                                                                                                                                                                          |
| Purge user → PurgeUsersModal                             | ✅     | same test, step `Admin can deactivate and permanently delete (purge) a user`                                                                                                                                                                                                                                                                                                                                                     |
| Deleted user login blocked                               | ✅     | same test, step `Deleted user cannot log in`                                                                                                                                                                                                                                                                                                                                                                                     |
| Unblock login (More actions) → confirm → success toast   | ✅     | `User can log in again after admin unblocks their failed-login lock` (the admin unblocks from the user list)                                                                                                                                                                                                                                                                                                                     |
| Locked-out user signs in again after unblock             | ✅     | `User can log in again after admin unblocks their failed-login lock`                                                                                                                                                                                                                                                                                                                                                             |
| User Detail modal: edit labels from the Labels row       | ✅     | `Admin can edit a user's labels from the user info modal`                                                                                                                                                                                                                                                                                                                                                                        |
| Allowed IP restriction enforcement (active session)      | ✅     | `User keeps access while their IP is allowed and is denied once the admin allows another IP` (steps `User can access pages when their current IP is in the allowed list`, `User is denied access after admin revokes their IP and sets an arbitrary IP`)                                                                                                                                                                         |
| User name click → UserInfoModal                          | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Bulk edit → UpdateUsersModal                             | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                |
| User table filtering                                     | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                |
| User table sorting                                       | ❌     | -                                                                                                                                                                                                                                                                                                                                                                                                                                |

#### Credentials Tab

**Primary action:** "+" → `KeypairSettingModal`
**Table link:** Keypair name → `KeypairInfoModal`
**Row actions:** Edit → `KeypairSettingModal`, SSH → `SSHKeypairManagementModal`, Delete → Popconfirm

| Feature                                        | Status | Test                                                                                                                                  |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Keypair list rendering                         | ✅     | `Admin can see the credential list, open a keypair and filter by status` (step `Admin can see Credential list with expected columns`) |
| Keypair name click → KeypairInfoModal          | ✅     | same test, step `Admin can view Keypair info modal`                                                                                   |
| Active/Inactive filter                         | ✅     | same test, step `Admin can see Active/Inactive radio filter`                                                                          |
| Create keypair → KeypairSettingModal           | ❌     | -                                                                                                                                     |
| Edit keypair → KeypairSettingModal             | ❌     | -                                                                                                                                     |
| SSH key management → SSHKeypairManagementModal | ❌     | -                                                                                                                                     |

**Coverage: 🔶 20/27 features**

---

### 18. Maintenance (`/maintenance`)

**Test files:** None (`e2e/maintenance/maintenance.spec.ts` was deleted in #10552)

| Feature                   | Status | Test                                                                           |
| ------------------------- | ------ | ------------------------------------------------------------------------------ |
| Recalculate usage         | ❌     | - (`e2e/maintenance/maintenance.spec.ts` was deleted in #10552, before #12083) |
| Rescan images             | ❌     | - (see above)                                                                  |
| Other maintenance actions | ❌     | -                                                                              |

**Coverage: ❌ 0/3 features** (the system announcement moved to System Settings in #10713)

---

### 19. User Settings (`/usersettings`)

**Test files:** [`e2e/project/settings/my-keypair-management.spec.ts`](project/settings/my-keypair-management.spec.ts)

**Tabs:** General | Logs

#### General Tab

**Modals:** `MyKeypairManagementModal` (keypair info/management), `SSHKeypairManagementModal`, `ShellScriptEditModal`

| Feature                                            | Status | Test                                                                                                                                                                                                                                                                            |
| -------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language selection                                 | ❌     | -                                                                                                                                                                                                                                                                               |
| Desktop notifications toggle                       | ❌     | -                                                                                                                                                                                                                                                                               |
| Compact sidebar toggle                             | ❌     | -                                                                                                                                                                                                                                                                               |
| Auto-logout configuration                          | ❌     | -                                                                                                                                                                                                                                                                               |
| My keypair management → MyKeypairManagementModal   | ✅     | `User can view, filter, refresh, page and configure the My Keypair Management modal`, `User can issue a new keypair and see it in the table`, `User can set as main, deactivate, restore and delete a keypair, cancelling each confirm first` (`my-keypair-management.spec.ts`) |
| SSH keypair management → SSHKeypairManagementModal | ❌     | -                                                                                                                                                                                                                                                                               |
| Bootstrap script → ShellScriptEditModal            | ❌     | -                                                                                                                                                                                                                                                                               |
| User config script → ShellScriptEditModal          | ❌     | -                                                                                                                                                                                                                                                                               |
| Experimental features toggle                       | ❌     | -                                                                                                                                                                                                                                                                               |

#### Logs Tab

| Feature           | Status | Test |
| ----------------- | ------ | ---- |
| Error log viewing | ❌     | -    |

**Coverage: 🔶 1/10 features**

---

### 20. Project (`/project`)

**Test files:** [`e2e/admin/project/project-crud.spec.ts`](admin/project/project-crud.spec.ts)

**Primary action:** "Create Project" → `BAIProjectSettingModal`
**Table link:** Project name → `BAIProjectSettingModal` (edit mode)
**Bulk action:** "Bulk Edit" → `BAIProjectBulkEditModal`

| Feature                                            | Status | Test                                                                                                                                                   |
| -------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Project list rendering                             | ✅     | `Admin can see the project list, whose default filter hides personal projects until removed` (step `Admin can see project list with expected columns`) |
| Create project → BAIProjectSettingModal            | ✅     | `Admin can create, edit, filter and delete a project` (step `Admin can create a new project`)                                                          |
| Project name click → BAIProjectSettingModal (edit) | ✅     | same test, step `Admin can edit a project`                                                                                                             |
| Project filtering                                  | ✅     | same test, steps `Admin can filter projects by name`, `Admin can clear the name filter`                                                                |
| Bulk edit → BAIProjectBulkEditModal                | ❌     | -                                                                                                                                                      |
| Delete project                                     | ✅     | same test, step `Admin can delete a project`                                                                                                           |

**Coverage: 🔶 5/6 features**

---

### 21. Statistics (`/statistics`)

**Test files:** [`e2e/project/statistics/statistics.spec.ts`](project/statistics/statistics.spec.ts)

**Tabs:** Usage History | User Session History (conditional)

| Feature                  | Status | Test                                                                          |
| ------------------------ | ------ | ----------------------------------------------------------------------------- |
| Allocation history tab   | ✅     | `Admin can see the Allocation History tab and switch to User Session History` |
| User session history tab | ✅     | same test, step `switch to User Session History`                              |

**Coverage: ✅ 2/2 features**

---

### 22. Scheduler (`/scheduler`)

**Test files:** [`e2e/common/config/page-access-control.spec.ts`](common/config/page-access-control.spec.ts)

**Primary action:** Refresh (auto-update 7s)
**Resource group selector:** `SharedResourceGroupSelectForCurrentProject`
**Table link:** Session name → `SessionDetailAndContainerLogOpenerLegacy` drawer

| Feature                                       | Status | Test                                             |
| --------------------------------------------- | ------ | ------------------------------------------------ |
| Superadmin opens it from the menu and the URL | ✅     | `Superadmin can see and open the Scheduler page` |
| Pending session list rendering                | ❌     | -                                                |
| Resource group filtering                      | ❌     | -                                                |
| Session name click → SessionDetail drawer     | ❌     | -                                                |
| Auto-refresh (7s interval)                    | ❌     | -                                                |
| Pagination and page size                      | ❌     | -                                                |
| Column visibility settings                    | ❌     | -                                                |

**Coverage: 🔶 1/7 features**

---

### 23. Information (`/information`)

**Test files:** [`e2e/admin/information/information.spec.ts`](admin/information/information.spec.ts)

| Feature                          | Status | Test                                                 |
| -------------------------------- | ------ | ---------------------------------------------------- |
| Information page rendering       | ✅     | `Admin can see Information page with server details` |
| Server / cluster details display | ✅     | `Admin can see Information page with server details` |

**Coverage: ✅ 2/2 features**

---

### 24. Reservoir (`/reservoir`, `/reservoir/:artifactId`)

**Test files:** None

**Mode toggle:** Active (ALIVE) | Inactive (DELETED)
**Primary action:** "Pull from HuggingFace" → `ScanArtifactModelsFromHuggingFaceModal`
**Filter:** `BAIGraphQLPropertyFilter` (name, source, registry, type)
**Row actions:** Pull → `BAIImportArtifactModal`, Delete → `BAIDeactivateArtifactsModal`, Restore → `BAIActivateArtifactsModal`
**Bulk actions:** Deactivate / Activate

#### Main Page (`/reservoir`)

| Feature                                                        | Status | Test |
| -------------------------------------------------------------- | ------ | ---- |
| Artifact list rendering                                        | ❌     | -    |
| Mode toggle (Active/Inactive)                                  | ❌     | -    |
| Artifact filtering (name, source, registry, type)              | ❌     | -    |
| Pull from HuggingFace → ScanArtifactModelsFromHuggingFaceModal | ❌     | -    |
| Row action: Pull → BAIImportArtifactModal                      | ❌     | -    |
| Row action: Delete → BAIDeactivateArtifactsModal               | ❌     | -    |
| Row action: Restore → BAIActivateArtifactsModal                | ❌     | -    |
| Bulk deactivate/activate                                       | ❌     | -    |
| Pagination and page size                                       | ❌     | -    |

#### Detail Page (`/reservoir/:artifactId`)

**Primary action:** "Pull Latest Version"
**Filter:** `BAIGraphQLPropertyFilter` (status, version, size)
**Row actions:** Pull → `BAIImportArtifactModal`, Import to Folder → `ImportArtifactRevisionToFolderModal`, Delete → `BAIDeleteArtifactRevisionsModal`
**Bulk actions:** Pull selected, Import to folder, Delete selected

| Feature                                                            | Status | Test |
| ------------------------------------------------------------------ | ------ | ---- |
| Artifact info display                                              | ❌     | -    |
| Revision list rendering                                            | ❌     | -    |
| Revision filtering (status, version, size)                         | ❌     | -    |
| Pull latest version                                                | ❌     | -    |
| Row action: Pull revision → BAIImportArtifactModal                 | ❌     | -    |
| Row action: Import to folder → ImportArtifactRevisionToFolderModal | ❌     | -    |
| Row action: Delete revision → BAIDeleteArtifactRevisionsModal      | ❌     | -    |
| Bulk pull/import/delete selected revisions                         | ❌     | -    |
| Pulling status alert with progress                                 | ❌     | -    |

**Coverage: ❌ 0/18 features**

---

### 25. Branding (`/branding`)

**Test files:** None

**Primary actions:** "Preview" (opens new window), "JSON Config" → `ThemeJsonConfigModal`, "Reset All"
**Modals:** `ThemeJsonConfigModal`

#### Theme Customization

| Feature                                            | Status | Test |
| -------------------------------------------------- | ------ | ---- |
| Primary color picker                               | ❌     | -    |
| Header background color picker                     | ❌     | -    |
| Link / Info / Error / Success / Text color pickers | ❌     | -    |
| Individual color reset buttons                     | ❌     | -    |

#### Logo Customization

| Feature                                    | Status | Test |
| ------------------------------------------ | ------ | ---- |
| Wide logo size configuration               | ❌     | -    |
| Collapsed logo size configuration          | ❌     | -    |
| Light/Dark mode logo upload & preview      | ❌     | -    |
| Light/Dark collapsed logo upload & preview | ❌     | -    |
| Individual logo reset buttons              | ❌     | -    |

#### General

| Feature                                    | Status | Test |
| ------------------------------------------ | ------ | ---- |
| Preview in new window                      | ❌     | -    |
| JSON config editing → ThemeJsonConfigModal | ❌     | -    |
| Reset all to defaults                      | ❌     | -    |
| Search/filter settings                     | ❌     | -    |
| Setting persistence across reload          | ❌     | -    |

**Coverage: ❌ 0/14 features**

---

### 26. App Launcher (modal from Session page)

**Test files:** [`e2e/project/session/app-launcher-launch.spec.ts`](project/session/app-launcher-launch.spec.ts)

**Sub-modals:** `SFTPConnectionInfoModal`, `VNCConnectionInfoModal`, `XRDPConnectionInfoModal`, `VSCodeDesktopConnectionModal`, `TensorboardPathModal`, `AppLaunchConfirmationModal`, `TCPConnectionInfoModal`

| Feature                                                     | Status | Test                                                                                                                                                                  |
| ----------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open modal from session actions                             | ✅     | `User can open the app launcher modal from the session drawer and sees its apps by category with their titles` (merged from the deleted `app-launcher-basic.spec.ts`) |
| Apps grouped by category                                    | ✅     | same test, step `apps render in a grid under their categories`                                                                                                        |
| App icons and titles correct                                | ✅     | same test, step `each app shows its title`                                                                                                                            |
| Close modal                                                 | ✅     | `User can close app launcher modal`                                                                                                                                   |
| Launch Terminal (ttyd)                                      | ✅     | `User can launch Console (Terminal/ttyd) app in new browser tab`                                                                                                      |
| Launch Jupyter Notebook                                     | ✅     | `User can launch Jupyter Notebook app in new browser tab`                                                                                                             |
| Launch JupyterLab                                           | ✅     | `User can launch JupyterLab app in new browser tab`                                                                                                                   |
| Launch VS Code (web)                                        | ✅     | `User can launch Visual Studio Code app in new browser tab`                                                                                                           |
| SSH/SFTP → SFTPConnectionInfoModal                          | ✅     | `User sees SFTP connection info modal after launching SSH/SFTP app`                                                                                                   |
| VS Code Desktop → VSCodeDesktopConnectionModal              | ✅     | `User sees VS Code Desktop connection modal after launching VS Code Desktop app`                                                                                      |
| VNC → VNCConnectionInfoModal                                | ❌     | -                                                                                                                                                                     |
| XRDP → XRDPConnectionInfoModal                              | ❌     | -                                                                                                                                                                     |
| Tensorboard → TensorboardPathModal                          | ❌     | -                                                                                                                                                                     |
| NNI Board / MLflow UI → AppLaunchConfirmationModal          | ❌     | -                                                                                                                                                                     |
| Generic TCP apps → TCPConnectionInfoModal                   | ❌     | -                                                                                                                                                                     |
| Proxy worker unavailable → error, no bogus dialog (FR-3027) | ✅     | `User sees "Worker not available." error instead of a bogus connection dialog when the proxy worker is unavailable (FR-3027)`                                         |
| Pre-open port apps launch                                   | ❌     | -                                                                                                                                                                     |
| "Open to Public" option with client IPs                     | ❌     | -                                                                                                                                                                     |
| "Preferred Port" option                                     | ❌     | -                                                                                                                                                                     |

**Coverage: 🔶 11/19 features**

---

### 26b. Edu App Launcher (`/applauncher`, `/edu-applauncher`)

**Test files:** [`e2e/project/session/edu-applauncher-stoken.spec.ts`](project/session/edu-applauncher-stoken.spec.ts)

External portals (LMS) open these routes with a signed `sToken` plus the app and session to launch. The spec is fully mock-driven (`config.toml`, `/func/`, `/server/login-check`, `/server/token-login`) and needs no cluster; the sToken-authenticated happy path is validated by an out-of-tree manager `AUTHORIZE` hook plugin and cannot be minted in-tree.

| Feature                                                                  | Status | Test                                                                                                                                                                                      |
| ------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Invalid sToken → boundary error card (`/edu-applauncher`)                | ✅     | ``invalid sToken on `/edu-applauncher` surfaces the boundary error card and keeps the non-sToken URL params (app, session_id)``                                                           |
| Invalid sToken → same error card on `/applauncher` (legacy alias)        | ✅     | ``eduApp URL params (app, session_id, api_version, date, endpoint) all reach the token_login body, and the invalid sToken on `/applauncher` (legacy alias) surfaces the same error card`` |
| Non-sToken URL params preserved in the error state                       | ✅     | ``invalid sToken on `/edu-applauncher` surfaces the boundary error card and keeps the non-sToken URL params (app, session_id)``                                                           |
| eduApp URL params forwarded to `token_login`                             | ✅     | ``eduApp URL params (app, session_id, api_version, date, endpoint) all reach the token_login body, and the invalid sToken on `/applauncher` (legacy alias) surfaces the same error card`` |
| Missing sToken → missing-token error card, no `token_login` call         | ✅     | ``User cannot launch an app from `/applauncher` without an sToken and sees the missing-token error card``                                                                                 |
| Launch app for an existing `session_id` while already logged in (#9488)  | ❌     | -                                                                                                                                                                                         |
| Create a session from `session_template` and launch (#9490)              | ❌     | -                                                                                                                                                                                         |
| sToken-authenticated launch (needs an out-of-tree AUTHORIZE hook plugin) | ❌     | -                                                                                                                                                                                         |

**Coverage: 🔶 5/8 features**

---

### 27. Chat (`/chat/:id?`)

**Test files:** [`e2e/project/chat/chat.spec.ts`](project/chat/chat.spec.ts), [`e2e/project/chat/chat-sync.spec.ts`](project/chat/chat-sync.spec.ts), [`e2e/project/chat/chat-attachment.spec.ts`](project/chat/chat-attachment.spec.ts)

**Drawer:** `ChatHistoryDrawer`

| Feature                             | Status | Test                                                                                                                                                                                                                                                                                                 |
| ----------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat card interface                 | ✅     | `User can chat over several turns, clear the conversation and adjust parameters` (step `the endpoint and model selectors are shown`)                                                                                                                                                                 |
| Chat history → ChatHistoryDrawer    | ✅     | `User can find, reopen and delete previous chat sessions in the history drawer`                                                                                                                                                                                                                      |
| New chat creation                   | ✅     | same test, step `a new chat starts empty and joins the history`; `User can rename the open chat session and is sent to a new chat after deleting it`                                                                                                                                                 |
| Message sending/receiving           | ✅     | `User can chat over several turns, clear the conversation and adjust parameters` (steps `a sent message gets a streamed reply and the input clears`, `a follow-up message gets its own reply`)                                                                                                       |
| Provider/model selection            | ✅     | `Sending a message from one synced pane triggers send in all other synced panes` (step `pane 2 switches to the second endpoint, pane 1 keeps its own`; `chat-sync.spec.ts`)                                                                                                                          |
| Chat history deletion               | ✅     | `User can find, reopen and delete previous chat sessions in the history drawer` (step `a session that is not open can be deleted from the drawer`); `User can rename the open chat session and is sent to a new chat after deleting it` (step `deleting the open session redirects to a blank chat`) |
| File attachment delivery (data URL) | ✅     | `Attached file is sent to the model as a base64 data URL, not a blob URL`                                                                                                                                                                                                                            |

**Coverage: ✅ 7/7 features**

---

### 27. Plugin System (config-based)

**Test files:** None for the sidebar plugins (`e2e/plugin/plugin-system.spec.ts` was deleted in #10552). The login-form plugin slot is covered by [`e2e/common/plugin/login-plugin.spec.ts`](common/plugin/login-plugin.spec.ts) (`homepage-link plugin injects an external link into the login form`, `no link appears when the plugin slot is unset`), which has no row below.

**Plugin fixtures:** `test-plugin.js`, `admin-test-plugin.js`, `plugin-a.js`, `plugin-b.js`

| Feature                                              | Status | Test                                                                        |
| ---------------------------------------------------- | ------ | --------------------------------------------------------------------------- |
| Admin sees user-permission plugin in sidebar         | ❌     | - (`e2e/plugin/plugin-system.spec.ts` was deleted in #10552, before #12083) |
| User sees user-permission plugin in sidebar          | ❌     | - (see above)                                                               |
| Admin sees admin-permission plugin in Admin Settings | ❌     | - (see above)                                                               |
| No plugin menu without config                        | ❌     | - (see above)                                                               |
| No plugin menu when JS returns 404                   | ❌     | - (see above)                                                               |
| Plugin menu click opens new tab                      | ❌     | - (see above)                                                               |
| User cannot see admin-permission plugin              | ❌     | - (see above)                                                               |
| Blocklisted plugin is hidden                         | ❌     | - (see above)                                                               |
| Non-blocklisted plugin visible alongside blocklist   | ❌     | - (see above)                                                               |
| Multiple plugins visible simultaneously              | ❌     | - (see above)                                                               |
| Valid plugin visible when sibling fails to load      | ❌     | - (see above)                                                               |
| Plugin state persists after page reload              | ❌     | - (see above)                                                               |

**Coverage: ❌ 0/12 features** (the spec was deleted in #10552)

---

### 28. RBAC Management (`/rbac`)

**Test files:** [`e2e/admin/rbac/rbac-role-list.spec.ts`](admin/rbac/rbac-role-list.spec.ts), [`e2e/admin/rbac/rbac-role-crud.spec.ts`](admin/rbac/rbac-role-crud.spec.ts), [`e2e/admin/rbac/rbac-role-detail.spec.ts`](admin/rbac/rbac-role-detail.spec.ts), [`e2e/admin/rbac/rbac-role-preset.spec.ts`](admin/rbac/rbac-role-preset.spec.ts)

| Feature                                                       | Status | Test                                                                                                                                                                                |
| ------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Display RBAC management page with role list table             | ✅     | `Superadmin can see, refresh, switch status of and sort the role list on the RBAC page` (step `see the Roles tab with the role list table`)                                         |
| Switch between Active/Inactive role filters                   | ✅     | same test, step `switch to Inactive roles and back to Active`                                                                                                                       |
| Search for a role by name using property filter               | ✅     | `Superadmin can filter the role list by name and Source, with an empty state for no match` (step `search for a role by name`)                                                       |
| Filter roles by Source (SYSTEM or CUSTOM)                     | ✅     | same test, step `filter by Source = System`                                                                                                                                         |
| Empty state when no roles match search                        | ✅     | same test, step `see the empty state when no role matches`                                                                                                                          |
| Sort role list by Role Name column                            | ✅     | `Superadmin can see, refresh, switch status of and sort the role list on the RBAC page` (step `sort by the Role Name column`)                                                       |
| Refresh role list using refresh button                        | ✅     | same test, step `refresh the role list`                                                                                                                                             |
| Create a new custom role with name and description            | ✅     | `Superadmin can create, edit, deactivate, activate and purge a custom role` (step `create a role with name, description and scope`)                                                 |
| Edit a custom role name and description via drawer            | ✅     | same test, step `edit the role name and description in the drawer`                                                                                                                  |
| System role edit button absent                                | ✅     | `Superadmin can see read-only grants and a View Presets link to exactly its preset on a system role` (`rbac-role-preset.spec.ts`) (no Edit Role button on a system role)            |
| Deactivate (soft-delete) an active custom role                | ✅     | same CRUD test, step `deactivate (soft-delete) the active role`                                                                                                                     |
| Activate (restore) a soft-deleted role                        | ✅     | same CRUD test, step `activate (restore) the inactive role`                                                                                                                         |
| Purge (hard-delete) a soft-deleted role                       | ✅     | same CRUD test, step `purge (hard-delete) the role once inactive`                                                                                                                   |
| Open role detail drawer by clicking role name                 | ✅     | `Superadmin can open the role detail drawer from a role name, switch its tabs and close it`                                                                                         |
| Drawer shows Role Assignments and Permissions tabs            | ✅     | same test, step `switch between the Permissions and Role Assignments tabs`                                                                                                          |
| Close role detail drawer                                      | ✅     | same test, step `close the drawer`                                                                                                                                                  |
| Add a permission to a role                                    | ✅     | `Superadmin can see the role scope, filter the permission rows and save permission changes in the role drawer` (step `toggle permissions in the Read and Write grid and save them`) |
| Delete a permission from a role                               | ✅     | same test, same step (checks and unchecks grants, then saves)                                                                                                                       |
| Empty state in Permissions tab                                | ❌     | - (no test opens a role without permissions; the row named a test that did not exist before #12083 either)                                                                          |
| Assign a user to a role                                       | ✅     | `Superadmin can assign a user to a role and revoke it, seeing the empty state when none is assigned` (step `assign a user to the role`)                                             |
| Revoke a user from a role                                     | ✅     | same test, step `revoke the user from the role`; `Superadmin sees the refused user listed when a revoke partially fails`                                                            |
| Empty state in Role Assignments tab                           | ✅     | same test, step `see the empty state of a role with no users`                                                                                                                       |
| Sort role assignments by Granted At                           | ✅     | `Superadmin can sort role assignments by Granted At`                                                                                                                                |
| Filter roles by clicking a label token (mocked labels)        | ✅     | `Superadmin can filter the role list by clicking a label token`                                                                                                                     |
| Filter role presets by clicking a label token (mocked labels) | ✅     | `Superadmin can filter role presets by clicking a label token`                                                                                                                      |
| System role View Presets link opens its own preset            | ✅     | `Superadmin can see read-only grants and a View Presets link to exactly its preset on a system role` (`rbac-role-preset.spec.ts`)                                                   |

**Coverage: 🔶 25/26 features**

---

### 29. Admin Serving - Auto Scaling Rule Preset (`/admin-serving?tab=auto-scaling-rule`)

**Test files:** [`e2e/admin/deployments/prometheus-preset/preset-crud.spec.ts`](admin/deployments/prometheus-preset/preset-crud.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-filter-sort.spec.ts`](admin/deployments/prometheus-preset/preset-filter-sort.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-integration.spec.ts`](admin/deployments/prometheus-preset/preset-integration.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-table-settings.spec.ts`](admin/deployments/prometheus-preset/preset-table-settings.spec.ts)

**Requires:** Superadmin login, `prometheus-auto-scaling-rule` feature flag (manager ≥ 26.4.0)
**Primary action:** "Create Preset" → `AutoScalingRulePresetModal`
**Row actions (via hover):** Edit (pencil icon), Delete (trash icon) → `BAIConfirmModalWithInput`

#### Preset List

| Feature                                                     | Status | Test                                                                                                                                                      |
| ----------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tab visibility and toolbar (search, create button, refresh) | ✅     | `Superadmin can view the Auto Scaling Rule tab with all toolbar elements, table columns and pagination, and refresh it` (step `tab, toolbar and columns`) |
| Preset list pagination                                      | ✅     | same test, step `pagination caption`                                                                                                                      |

#### Create Preset

| Feature                                  | Status | Test                                                                                                                                                        |
| ---------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open Create Preset modal with all fields | ✅     | `Superadmin can open the Create Preset modal, cancel it, and create a preset with all fields populated` (step `the modal shows every field and no preview`) |
| Create with required fields only         | ✅     | `Superadmin cannot create a preset without its required fields, and can create one with only required fields` (step `with only the required fields`)        |
| Create with all fields                   | ✅     | `Superadmin can open the Create Preset modal, cancel it, and create a preset with all fields populated` (step `create with all fields`)                     |
| Validation: Name required                | ✅     | `Superadmin cannot create a preset without its required fields, and can create one with only required fields` (step `without a Name`)                       |
| Validation: Metric Name required         | ✅     | same test, step `without a Metric Name`                                                                                                                     |
| Validation: Query Template required      | ✅     | same test, step `without a Query Template`                                                                                                                  |
| Cancel Create modal                      | ✅     | `Superadmin can open the Create Preset modal, cancel it, and create a preset with all fields populated` (step `cancel creates nothing`)                     |
| Duplicate name rejected                  | 🚧     | `fixme`: `Superadmin cannot create a preset with a duplicate name`                                                                                          |

#### Edit Preset

| Feature                                          | Status | Test                                                                                                                                                                                                                 |
| ------------------------------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open Edit modal with pre-filled values & preview | ✅     | `Superadmin can open the Edit Preset modal pre-filled with a live preview, is blocked from saving without Name or Metric Name, and can cancel without saving` (step `the modal is pre-filled and shows the preview`) |
| Update Metric Name                               | ✅     | `Superadmin can update the Metric Name, Time Window and labels of an existing preset`                                                                                                                                |
| Update Time Window                               | ✅     | `Superadmin can update the Metric Name, Time Window and labels of an existing preset`                                                                                                                                |
| Add Filter Labels and Group Labels               | ✅     | `Superadmin can update the Metric Name, Time Window and labels of an existing preset`                                                                                                                                |
| Validation: Name required                        | ✅     | same Edit test, step `cannot save without a Name`                                                                                                                                                                    |
| Validation: Metric Name required                 | ✅     | same Edit test, step `cannot save without a Metric Name`                                                                                                                                                             |
| Cancel Edit modal                                | ✅     | `Superadmin can open the Edit Preset modal pre-filled with a live preview, is blocked from saving without Name or Metric Name, and can cancel without saving` (step `cancel keeps the saved values`)                 |

#### Delete Preset

| Feature                              | Status | Test                                                                                                                                                |
| ------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Delete with exact name confirmation  | ✅     | `Superadmin can delete a preset only by typing its exact name in the confirmation modal` (step `the exact name enables Delete and removes the row`) |
| Delete blocked by wrong confirmation | ✅     | same test, step `a wrong string keeps Delete disabled`                                                                                              |
| Cancel delete confirmation           | ✅     | same test, step `cancel without typing keeps the preset`                                                                                            |

#### Filter & Sort

| Feature                            | Status | Test                                                                                                                                                                        |
| ---------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Filter presets by name             | ✅     | `Superadmin can filter presets by name, sees an empty table when nothing matches, and can clear the filter to restore the list` (step `a matching filter shows the preset`) |
| Empty state when no presets match  | ✅     | same test, step `a non-matching filter shows the empty state`                                                                                                               |
| Clear active filter                | ✅     | same test, step `removing the filter restores the list`                                                                                                                     |
| Sort by Name ascending             | ✅     | `Superadmin can sort presets by Name in ascending and descending order`                                                                                                     |
| Sort by Name descending            | ✅     | `Superadmin can sort presets by Name in ascending and descending order`                                                                                                     |
| Sort by Created At (hidden column) | ✅     | `Superadmin can show the hidden Created At and Updated At columns, sort by them, and hide them again` (step `sort by Created At and by Updated At`)                         |
| Sort by Updated At (hidden column) | ✅     | same test, same step                                                                                                                                                        |

#### Table Settings

| Feature                                     | Status | Test                                                                                                                                                              |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show hidden Created At / Updated At columns | ✅     | `Superadmin can show the hidden Created At and Updated At columns, sort by them, and hide them again` (steps `hidden by default`, `show both via Table Settings`) |
| Hide columns after enabling                 | ✅     | same test, step `hide them one at a time`                                                                                                                         |
| Refresh preset list                         | ✅     | `Superadmin can view the Auto Scaling Rule tab with all toolbar elements, table columns and pagination, and refresh it` (step `refresh refetches the list`)       |
| Copy Query Template via copy icon           | ✅     | `Superadmin can copy the Query Template text from the table row via copy icon`                                                                                    |

#### Integration

| Feature                                                        | Status | Test                                                                                                                                                                      |
| -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preset appears in Auto Scaling Rule Editor Prometheus dropdown | ✅     | `Superadmin can find a newly created preset in the auto-scaling rule editor Prometheus dropdown`                                                                          |
| Metric Name auto-filled when selecting preset with Time Window | ✅     | `Superadmin can find a newly created preset in the auto-scaling rule editor Prometheus dropdown` (the preset has a Time Window; the hidden Metric Name is filled from it) |

**Coverage: 🔶 32/33 features** (1 `fixme`)

---

### 30. Deployments (`/deployments`, `/deployments/:id`)

**Test files:** [`e2e-agent/project/deployments/deployment-lifecycle.e2e.ts`](../e2e-agent/project/deployments/deployment-lifecycle.e2e.ts) (moved to the `e2e-agent` suite in #11509; the List Page, Detail Page, Add Revision and Auto-scaling rows below are its tests), [`e2e/project/deployments/deployment-access-token.spec.ts`](project/deployments/deployment-access-token.spec.ts), [`e2e/admin/deployments/admin-deployment-filter.spec.ts`](admin/deployments/admin-deployment-filter.spec.ts)

**Requires:** Superadmin login; `deployment-preset` feature flag (manager ≥ 26.4.x) for the revision-attach and access-token tests (they skip with an auditable reason otherwise), plus at least one `bai/ngc-pytorch` or python image. No hand-seeded preset or folder is required — [`e2e/utils/deployment-fixtures.ts`](utils/deployment-fixtures.ts) self-provisions the preset (find-or-create) and model folder per run.
**Primary action:** "Create Deployment" → detail page → "Add Revision" (`Preset` / `Advanced` mode)

#### List Page

| Feature                                                                                         | Status | Test                                                                          |
| ----------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------- |
| List columns, Serving/Paused/Terminated tabs with help tooltips, reload & Create controls       | ✅     | `Admin can view the deployments list with expected columns and controls`      |
| Zero Desired Replicas lists under Paused (not Serving), tab kept in URL across reload           | ✅     | `Admin can find a deployment with zero Desired Replicas under the Paused tab` |
| Create deployment (defaults, auto-redirect) + typed-name permanent delete                       | ✅     | `Admin can create a new deployment and permanently delete it`                 |
| Paused row reads `Paused · Set by user` in Lifecycle (READY status mocked, real replica counts) | ✅     | `Admin can see why a paused deployment is paused`                             |

#### Admin List — Filters and Status Tabs (`/admin/deployments`)

| Feature                                                                                       | Status | Test                                                                                                        |
| --------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------- |
| Owner filter (`createdUserId`) shows the owner email, not a UUID                              | ✅     | `Admin can filter deployments by owner`                                                                     |
| Tags-column click filters by the exact tag (`iEquals`)                                        | ❌     | - (no tag-click filter test in `admin-deployment-filter.spec.ts` before or after #12083; the row was stale) |
| Edit labels, filter by Label key / Label value, label on detail card                          | ✅     | `Admin can filter deployments by label`                                                                     |
| Serving / Paused / Terminated tabs (Serving default); zero Desired Replicas only under Paused | ✅     | `Admin can switch the admin deployment list between Serving, Paused and Terminated tabs`                    |

#### Detail Page

| Feature                                                                                                            | Status | Test                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basic Information card, revision tabs, Replicas / Auto-scaling sections, Access Tokens disabled without a revision | ✅     | `Admin can view the Basic Information and empty-state sections of a newly created deployment`                                                                                                                                                              |
| Edit deployment — Desired Replicas save persists; Cancel does not                                                  | ✅     | `Admin can update a deployment's Desired Replicas via the Edit modal`                                                                                                                                                                                      |
| Revision History tab — URL tab param, filter, table structure, empty state                                         | ✅     | `Admin can view the Revision History tab structure`                                                                                                                                                                                                        |
| "Deployment is ready" banner + "Test in Chat" → `/chat?deploymentId=` (status/replicas mocked over a real shell)   | ✅     | `admin sees the "Deployment is ready" banner when the deployment is ready with a running replica` / `admin can open the chat page from "Test in Chat" in the ready banner` (e2e-agent)                                                                     |
| Replica warnings (desired 0 / none running) replace the ready banner; hidden once stopped                          | ✅     | `admin sees a warning instead of the ready banner when the desired replica count is 0`, `admin sees a warning instead of the ready banner when no replica is running`, `admin does not see the replica warning once the deployment is stopped` (e2e-agent) |
| "No revision is deployed" hidden once stopped; "Test in Chat" hidden when chat is blocklisted                      | ✅     | `admin does not see the "No revision is deployed" warning once the deployment is stopped` / `admin cannot see "Test in Chat" when chat is in the menu blocklist` (e2e-agent)                                                                               |

#### Add Revision Modal

| Feature                                                        | Status | Test                                                                  |
| -------------------------------------------------------------- | ------ | --------------------------------------------------------------------- |
| Preset Mode field set renders                                  | ✅     | `Admin can view Preset Mode fields in the Add Revision modal`         |
| Advanced Mode field set renders                                | ✅     | `Admin can view Advanced Mode fields in the Add Revision modal`       |
| Add revision in Preset Mode (found-or-created preset + folder) | ✅     | `Admin can add a revision in Preset Mode and see it attached`         |
| Add revision manually in Advanced Mode (no preset)             | ✅     | `Admin can add a revision manually in Advanced Mode without a preset` |

#### Auto-scaling

| Feature                                           | Status | Test                                                    |
| ------------------------------------------------- | ------ | ------------------------------------------------------- |
| Add Auto Scaling Rule modal field set renders     | ✅     | `Admin can view the Add Auto Scaling Rule modal fields` |
| Create + delete an auto-scaling rule (`cpu_util`) | ✅     | `Admin can create and then delete an auto-scaling rule` |

#### Access Tokens

| Feature                                                                            | Status | Test                                                                                                                     |
| ---------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| Create Access Token disabled without a revision → enabled after one → token issued | ✅     | `Admin can issue an access token after adding a revision to a deployment`                                                |
| Access token table paginates past 10 tokens (mocked token list)                    | ✅     | `Admin can page through more than 10 access tokens on a deployment`                                                      |
| Issued token appears as a table row / revoke                                       | ❌     | Deferred — list-refresh is non-deterministic while the deployment is still Deploying; belongs to backend-surface testing |
| Replica scheduling completion (Lifecycle leaves Pending → replica scheduled)       | ❌     | Deferred — measured ~40s–20min+ on the shared cluster; out of scope for webui e2e                                        |
| Revision rollback / promote from Revision History                                  | ❌     | -                                                                                                                        |

**Coverage: 🔶 21/25 features** (the uncovered rows are deferred to backend-surface testing or future work)

---

### 31. Admin - Runtime Parameter Metadata (`/admin/deployments?tab=runtime-variant-presets`)

**Test files:** [`e2e/admin/deployments/runtime-variant-presets/preset-ui-metadata.spec.ts`](admin/deployments/runtime-variant-presets/preset-ui-metadata.spec.ts)

**Requires:** Superadmin login, manager ≥ 26.9 (`@requires-manager-v26.9`).
**Primary action:** "Create Parameter" → `BAIRuntimeVariantPresetSettingModal`
**Row actions:** Edit → `BAIRuntimeVariantPresetSettingModal`, Delete → `BAIDeleteConfirmModal` (`requireConfirmInput`, so the spec types the parameter name before confirming)

#### Create Parameter — Category / Display Name / UI Option

| Feature                                                                          | Status | Test                                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create with Category, Display Name, SELECT UI option (add + remove a choice row) | ✅     | `Superadmin can create a SELECT preset with Category and Display Name, and editing it re-populates every field and choice row` (steps `add three choice rows and remove the third`, `create`) |
| Create with a SLIDER UI option, values round-trip on reopen                      | ✅     | `Superadmin cannot save a SLIDER UI option without Minimum/Maximum or with a negative Step, and can create a valid one` (step `a valid slider is created and round-trips`)                    |
| Validation: Slider Minimum and Maximum both required                             | ✅     | same test, step `Minimum and Maximum are required`                                                                                                                                            |
| Validation: Slider Step must be positive                                         | ✅     | same test, step `Step must be positive`                                                                                                                                                       |

#### Edit Parameter

| Feature                                                                    | Status | Test                                                                                                                                                                                 |
| -------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Edit round-trip preserves Category, Display Name, and multiple choice rows | ✅     | `Superadmin can create a SELECT preset with Category and Display Name, and editing it re-populates every field and choice row` (step `edit re-populates every field and choice row`) |

**Coverage: ✅ 5/5 features**

---

### 32. Project-Agnostic Scope — header project context (the project-agnostic `/admin/*` routes)

**Test files:** [`e2e/admin/header/admin-header-project-selector.spec.ts`](admin/header/admin-header-project-selector.spec.ts), [`e2e/admin/data/admin-data-folder-create.spec.ts`](admin/data/admin-data-folder-create.spec.ts)

FR-3414 / FR-3415 / ADR-0001: the project-agnostic routes — every `/admin/*`
route except `admin-dashboard`, which still depends on the ambient project and
is deliberately out of scope — operate above project scope — the header project selector is hidden there, folder creation asks for the target project inside the modal, and the Environments page selects its project in the page. The route list is derived from `react/src/helper/projectAgnosticRoutes.ts` (minus the feature-flag-gated `scheduler` / `rbac` / `reservoir`, which are not navigable on every test cluster), so a newly gated page is covered automatically.

| Feature                                                                  | Covered | Test                                                                                                              |
| ------------------------------------------------------------------------ | :-----: | ----------------------------------------------------------------------------------------------------------------- |
| Header project selector absent on every project-agnostic route           |   ✅    | `selector is absent on every project-agnostic route and the selection survives leaving them` (one step per route) |
| Environments page offers in-page project selection instead               |   ✅    | same test, the `admin/environment` step                                                                           |
| Header project selector present on the user Data page                    |   ✅    | same test (each step starts and ends on the user Data page)                                                       |
| Leaving an admin route restores the previous selection untouched         |   ✅    | same test, every route step and `a full reload of admin routes keeps the selection too`                           |
| Folder created from admin Data page lands in the in-modal chosen project |   ✅    | `folder created from the admin Data page lands in the project chosen in the modal`                                |

**Coverage: ✅ 5/5 features**

---

### 33. Global Search Palette (header, every route)

**Test files:** [`e2e/common/global-search/global-search-palette.spec.ts`](common/global-search/global-search-palette.spec.ts)

| Feature                                       | Status | Test                                                                                                                                     |
| --------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Open from the header button                   | ✅     | `user can open the palette, arrow-select a page hit and find it under Recent` (step `open from the header button and close with Escape`) |
| Open with `mod+k`                             | ✅     | same test, step `open with the keyboard shortcut`                                                                                        |
| Escape closes                                 | ✅     | same test, step `open from the header button and close with Escape`                                                                      |
| Page hit → route                              | ✅     | same test, step `arrow-select a page hit and land on that page`                                                                          |
| Tab hit → `?tab=`                             | ✅     | `user can select tab and setting hits and run the theme action` (step `select a tab hit and land on the deep-linked tab`)                |
| Setting hit → `?setting=` arrival + highlight | ✅     | same test, step `select a setting hit and arrive on the highlighted item`                                                                |
| Action hit (theme) → effect                   | ✅     | same test, step `run the theme action`                                                                                                   |
| Recents in the empty state                    | ✅     | `user can open the palette, arrow-select a page hit and find it under Recent` (step `see the picked page under Recent when reopening`)   |

**Coverage: ✅ 8/8 features**

---

### 34. System Settings (`/admin/system-settings`) — config.toml → app config (#10436), save on change (#10941)

**Test files:** [`e2e-agent/admin/system-settings/webui-settings.e2e.ts`](../e2e-agent/admin/system-settings/webui-settings.e2e.ts) — act-only drafts ported from the removed Playwright spec (#10941); the automation adds the checks below back.

**Helpers:** [`e2e/utils/webui-settings-util.ts`](utils/webui-settings-util.ts) — the row table mirroring `WEBUI_SETTING_DEFINITIONS`, `WebUISettingsApi` (snapshot / write / restore of the `settings` sub-key per scope, `expectSaved` to wait for a background write), `effectiveValuesOf` / `readEffectiveWebUISetting` (the value the app uses: domain document, then public document for public keys, then the code default; settings are no longer on `backendaiclient._config`), row helpers, `enablePublicSlice` for the anonymous `publicConfigByDomain` read.

The spec writes the cluster-wide `settings` documents, so it runs sequentially (`test.describe.configure({ mode: 'default' })`), clears both documents around each test, and restores the pre-run snapshot in `afterAll`.

| Feature                                                                                                                                                                                                      | Status | Test                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------- |
| Every group renders for a superadmin                                                                                                                                                                         | ✅     | `superadmin sees every group and every row with its code default`                                               |
| Row inventory equals the definition table (`data-testid="webui-setting-<key>"`)                                                                                                                              | ✅     | same test                                                                                                       |
| Each row shows the code default, no changed marker                                                                                                                                                           | ✅     | same test                                                                                                       |
| Save-on-change notice shown; no Apply button                                                                                                                                                                 | ✅     | same test                                                                                                       |
| Domain admin cannot open System Settings (superadmin-only route, no menu item)                                                                                                                               | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| Checkbox row saves on change; per-row reset removes the saved key                                                                                                                                            | ✅     | `a checkbox row saves on change and its reset removes the saved key`                                            |
| Number row saves on commit; per-row reset removes the saved key                                                                                                                                              | ✅     | `a number row saves on commit and its reset removes the saved key`                                              |
| Toolbar Reset deletes both saved documents after a typed confirmation, without a reload                                                                                                                      | ✅     | `the Reset button deletes both saved documents after a typed confirmation`                                      |
| A saved change survives a reload; the stored document and the effective values carry it                                                                                                                      | ✅     | `changes save only the changed keys, survive a reload, and resetting them removes the document`                 |
| Only changed keys are saved; resetting them removes the `settings` sub-key                                                                                                                                   | ✅     | same test                                                                                                       |
| Superadmin saves a Sign-in row into the public document                                                                                                                                                      | ✅     | `superadmin saves a Sign-in row into the public document`                                                       |
| A failed background save rolls the row back and names it in the "not saved" modal                                                                                                                            | ✅     | `a failed save rolls the row back and names the setting`                                                        |
| A change reaches the running app without a reload (Downloads menu item)                                                                                                                                      | ✅     | `a change reaches the running app without a reload`                                                             |
| `domainConfig.settings` overrides the default for every domain key (effective value and page rows after a fresh sign-in)                                                                                     | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| Wrong-typed value / absent key keeps the default (effective value and page)                                                                                                                                  | ✅     | `a wrong-typed value or an absent key keeps the default`                                                        |
| A key saved under the other scope is ignored (effective value and interactive-login page)                                                                                                                    | ✅     | `a key saved under the other scope is ignored`                                                                  |
| Public document overrides the login page before sign-in (switch, SSO, debug)                                                                                                                                 | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| Key absent from the public document keeps the login-page default                                                                                                                                             | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `hideAgents` → Agent Summary menu and launcher agent selector                                                                                                                                                | ✅     | `hideAgents controls the Agent Summary menu and the launcher agent selector`                                    |
| `menuBlocklist` → sidebar item hidden, route 404; System Settings cannot be hidden or disabled                                                                                                               | ✅     | `menuBlocklist from the domain document hides a page from the sidebar and its route, but never System Settings` |
| `maxCPUCoresPerContainer` → session launcher CPU cap                                                                                                                                                         | ✅     | `maxCPUCoresPerContainer from the domain document caps the session launcher`                                    |
| `allowAppDownloadPanel` / `allowCLIDownloadPanel` → Downloads menu item                                                                                                                                      | ✅     | `download panel keys from the domain document remove the Downloads menu item`                                   |
| `enableModelFolders` → Models on the Data page                                                                                                                                                               | ✅     | `enableModelFolders from the domain document removes Models from the Data page`                                 |
| `pluginLogin` / `pluginPage` → login plugin and page plugin loaded                                                                                                                                           | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| Cleanup touches only the `settings` sub-key (`appearance`, `announcement` kept)                                                                                                                              | ✅     | `clearing the settings sub-key leaves the other sub-keys of both documents untouched`                           |
| `autoLogout` (tab-close choreography)                                                                                                                                                                        | ❌     | -                                                                                                               |
| `menuInactivelist`, `enableReservoir`, `fasttrackEndpoint`, `allowSignout`, `enableExtendLoginSession`, `allowAppDownloadPanel`/`allowCLIDownloadPanel`, `cliDownloadUrl` → sidebar, header, Downloads modal | ✅     | `sidebar, header and Downloads keys from the domain document`                                                   |
| `maskUserInfo`, `enableInteractiveLoginAccountSwitch` → interactive-login page                                                                                                                               | ✅     | `maskUserInfo and enableInteractiveLoginAccountSwitch on the interactive-login page`                            |
| `allowThemeMode` → theme family row in user settings                                                                                                                                                         | ✅     | `allowThemeMode shows the theme family row in user settings`                                                    |
| `defaultSessionEnvironment`, `allowManualImageNameForSession`, `allowCustomResourceAllocation`, `maxMemoryPerContainer`, `maxCountForPreopenPorts`, `showNonInstalledImages` → session launcher              | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `isDirectorySizeVisible`, `maxFileUploadSize` → folder explorer; `systemSSHImage`, `defaultFileBrowserImage` → session request body                                                                          | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `defaultImportEnvironment` → Import Notebook launcher URL                                                                                                                                                    | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `storageWarningThreshold` → Diagnostics storage warning                                                                                                                                                      | ✅     | `storageWarningThreshold from the domain document turns the diagnostics warning on`                             |
| `allowSignupWithoutConfirmation` → sign-up modal invitation token (public)                                                                                                                                   | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `openPortToPublic`, `allowPreferredPort`, `allowNonAuthTCP` → app launcher modal of a running session                                                                                                        | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `enableContainerCommit` → Request Container Commit button of a running session                                                                                                                               | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| `appDownloadUrl` → Desktop App download URL                                                                                                                                                                  | 🔶     | the tab is asserted; the URL goes through `window.open` and is not                                              |
| `maxShmPerContainer` → launcher shmem cap                                                                                                                                                                    | ❌     | - (no longer among the e2e-agent drafts since #11778, before #12083)                                            |
| Accelerator caps other than CPU (`maxCUDADevicesPerContainer`, …)                                                                                                                                            | ❌     | need the device in the resource group                                                                           |

**Coverage: 🔶 24/39 features**

---

## Visual Regression Tests

Visual regression tests exist for most pages but only capture screenshots, not functional behavior.

| Page              | Visual Test |
| ----------------- | ----------- |
| Login             | ✅          |
| Start             | ✅          |
| Summary/Dashboard | ✅          |
| Session           | ✅          |
| Serving           | ✅          |
| VFolder/Data      | ✅          |
| Environments      | ✅          |
| My Environments   | ✅          |
| Resources         | ✅          |
| Resource Policy   | ✅          |
| Users/Credentials | ✅          |
| Configurations    | ✅          |
| Maintenance       | ✅          |
| Information       | ✅          |
| AI Agents         | ✅          |
| Import            | ✅          |
| Dashboard         | ✅          |

---

## Priority Recommendations for New E2E Tests

### Priority 1: Critical - High User Impact, High Risk

These are core user workflows that affect the largest number of users.

| #   | Page/Feature                                               | Reason                                                                                                                                         | Estimated Complexity |
| --- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| 1   | **Environment - Images & Registries** (`/environment`)     | 24 features lost their tests when `e2e/environment/` was deleted in #10552: image list, filters, rescan, resource limits, apps, registry CRUD. | High                 |
| 2   | **Session Launcher - Advanced Options** (`/session/start`) | Resource allocation, VFolder mounting, and form validation are critical for correct session behavior.                                          | Medium               |

### Priority 2: Important - Admin Features, Data Integrity

| #   | Page/Feature                                         | Reason                                                                                                             | Estimated Complexity |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------- |
| 3   | **User Settings Persistence** (`/usersettings`)      | 2 tabs, 4 modals. Language, auto-logout, SSH keys, shell scripts must persist correctly.                           | Low                  |
| 4   | **VFolder - Filtering, Sorting, Bulk ops** (`/data`) | Data page has good CRUD but table interactions and bulk modals (DeleteVFolderModal, RestoreVFolderModal) untested. | Low                  |
| 5   | **Credential - Keypairs Tab** (`/credential`)        | API access keys (3 uncovered features). Security-critical.                                                         | Medium               |
| 6   | **Reservoir - Artifact Management** (`/reservoir`)   | 18 features across main and detail pages. HuggingFace import, revision management, bulk operations.                | High                 |

### Priority 3: Nice to Have - Edge Cases, Admin Tools

| #   | Page/Feature                                                  | Reason                                                                                                     | Estimated Complexity |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------- |
| 7   | **Plugin System - sidebar plugins** (config-based)            | 12 features lost their tests when `e2e/plugin/plugin-system.spec.ts` was deleted in #10552.                | Medium               |
| 8   | **Session - Filtering, Drawer** (`/session`)                  | Session list already has creation/lifecycle coverage. SessionDetailDrawer is significant.                  | Low                  |
| 9   | **Environment - Presets** (`/environment`)                    | 4 uncovered features for Resource Presets tab. Each with CRUD modals.                                      | Medium               |
| 10  | **Resources - Resource Groups** (`/agent`)                    | 5 uncovered features with 3 modals (create/edit/info). Agent drawer also untested.                         | Medium               |
| 11  | **Maintenance** (`/maintenance`)                              | Recalculate Usage and Rescan Images lost their tests when `e2e/maintenance/` was deleted in #10552.        | Low                  |
| 12  | **Scheduler** (`/scheduler`)                                  | 6 uncovered features. Pending session queue monitoring. Superadmin access control is covered.              | Low                  |
| 13  | **Branding** (`/branding`)                                    | 14 features. Theme/logo customization. Admin tool.                                                         | Medium               |
| 14  | **Storage Host Settings** (`/storage-settings/:hostname`)     | Niche admin feature.                                                                                       | Low                  |
| 15  | **Chat** (`/chat/:id?`)                                       | ✅ Covered. Mock-based tests for chat UI, history, multi-pane, sync.                                       | -                    |
| 16  | **Edu App Launcher - cluster-backed launch** (`/applauncher`) | Already-logged-in `session_id` launch (#9488) and `session_template` creation (#9490) need a live cluster. | Medium               |

---

## Test Infrastructure

### Existing Page Object Models

| Class                 | Location                                                                                           | Purpose                        |
| --------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------ |
| `BasePage`            | [`e2e/utils/classes/base/BasePage.ts`](utils/classes/base/BasePage.ts)                             | Base page class                |
| `BaseModal`           | [`e2e/utils/classes/base/BaseModal.ts`](utils/classes/base/BaseModal.ts)                           | Base modal class               |
| `StartPage`           | [`e2e/utils/classes/common/StartPage.ts`](utils/classes/common/StartPage.ts)                       | Start page helpers             |
| `SessionLauncher`     | [`e2e/utils/classes/session/SessionLauncher.ts`](utils/classes/session/SessionLauncher.ts)         | Session creation helpers       |
| `SessionDetailPage`   | [`e2e/utils/classes/session/SessionDetailPage.ts`](utils/classes/session/SessionDetailPage.ts)     | Session detail helpers         |
| `AppLauncherModal`    | [`e2e/utils/classes/session/AppLauncherModal.ts`](utils/classes/session/AppLauncherModal.ts)       | App launcher helpers           |
| `FolderCreationModal` | [`e2e/utils/classes/vfolder/FolderCreationModal.ts`](utils/classes/vfolder/FolderCreationModal.ts) | Folder creation helpers        |
| `FolderExplorerModal` | [`e2e/utils/classes/vfolder/FolderExplorerModal.ts`](utils/classes/vfolder/FolderExplorerModal.ts) | Folder explorer helpers        |
| `UserSettingModal`    | [`e2e/utils/classes/user/UserSettingModal.ts`](utils/classes/user/UserSettingModal.ts)             | User settings helpers          |
| `PurgeUsersModal`     | [`e2e/utils/classes/user/PurgeUsersModal.ts`](utils/classes/user/PurgeUsersModal.ts)               | User deletion helpers          |
| `BulkCreateUserModal` | [`e2e/utils/classes/user/BulkCreateUserModal.ts`](utils/classes/user/BulkCreateUserModal.ts)       | Bulk user creation helpers     |
| `NotificationHandler` | [`e2e/utils/classes/common/NotificationHandler.ts`](utils/classes/common/NotificationHandler.ts)   | Notification assertion helpers |

### Shared Utilities

| Utility                  | Location                                                                                     | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `test-util.ts`           | [`e2e/utils/test-util.ts`](utils/test-util.ts)                                               | Login, config modification (`fetchConfigToml` / `modifyConfigToml`), TOML helpers, sidebar (`getSideNavItem`) and route-error screen locators (`notFoundPageHeading` / `forbiddenPageHeading`)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `webui-settings-util.ts` | [`e2e/utils/webui-settings-util.ts`](utils/webui-settings-util.ts)                           | System Settings rows (`WEBUI_SETTING_ROWS`), `WebUISettingsApi` for the `settings` app-config documents (snapshot / write / restore / `expectSaved`), effective-value helpers (`effectiveValuesOf`, `readEffectiveWebUISetting`), row helpers, `enablePublicSlice`                                                                                                                                                                                                                                                                                                                                                 |
| `test-util-antd.ts`      | [`e2e/utils/test-util-antd.ts`](utils/test-util-antd.ts)                                     | Ant Design component interaction helpers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `SessionAPIHelper`       | [`e2e/utils/classes/session/SessionAPIHelper.ts`](utils/classes/session/SessionAPIHelper.ts) | Create and manage sessions via Backend.AI API (image from the `defaultImportEnvironment` System Setting)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `admin-api.ts`           | [`e2e/utils/admin-api.ts`](utils/admin-api.ts)                                               | Admin GraphQL context (`createAdminApiContext`, `gqlAdmin`) and the shared create / delete / sweep helpers: users, keypairs, keypair resource policies, projects, resource groups, deployments (`findDeploymentByName`, `setDeploymentTagsViaApi`, `sweepLeftoverDeploymentsViaApi`), folders (`purgeVFoldersByNameViaApi`, `sweepE2EVFoldersViaApi`), Prometheus presets, roles                                                                                                                                                                                                                                   |
| `api/*.ts`               | [`e2e/utils/api/`](utils/api/)                                                               | Per-area API fixtures, each create paired with its delete, so a spec drives only the screen under test: `vfolder.ts` (`createVFolderViaApi`, `purgeFixtureVFoldersViaApi`, `cancelPendingVFolderSharesViaApi`), `project-deployments.ts` (model folders with files, deployment shells, `deleteDeploymentsAndPurgeFolders`), `admin-deployments.ts` (model cards, model store folders, Prometheus presets), `admin-users.ts` (`setUserStatusViaApi`, `purgeUsersViaApi`, `canLogInViaApi`), `rbac.ts` (`createRoleViaApi`, `assignRoleViaApi`), `session.ts` (`findInstalledSessionImage`, `computeSessionBlocker`) |
| `test-resources.ts`      | [`e2e/utils/test-resources.ts`](utils/test-resources.ts)                                     | Per-test resource registry (`createTestResources`): declared names are deleted through the API in `cleanup()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `run-registry.ts`        | [`e2e/utils/run-registry.ts`](utils/run-registry.ts)                                         | Records the folders this run creates (`trackVFoldersCreatedIn` / `trackVFoldersCreatedBy`, `recordCreatedVFolder`), so the global teardown ([`global-cleanup.teardown.ts`](global-cleanup.teardown.ts), API only) purges exactly those plus `e2e-*` folders more than a day old                                                                                                                                                                                                                                                                                                                                    |
| `entity-label-mock.ts`   | [`e2e/utils/entity-label-mock.ts`](utils/entity-label-mock.ts)                               | Mocks an entity label onto a list's first row (`mockEntityLabelOnFirstRow`) and waits for GraphQL request variables, for label flows on shared entities                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

### Page Object Models Needed

To efficiently build new E2E tests, these POMs should be created:

| POM                   | For Page           | Priority |
| --------------------- | ------------------ | -------- |
| `ServingPage`         | `/serving`         | P1       |
| `ServiceLauncherPage` | `/service/start`   | P1       |
| `ResourcePolicyPage`  | `/resource-policy` | -        |
| `UserSettingsPage`    | `/usersettings`    | P2       |

---

## Coverage Matrix (Quick Reference)

| Page Route                             | Functional Tests | Visual Tests | Priority |
| -------------------------------------- | :--------------: | :----------: | :------: |
| `/interactive-login`                   |        🔶        |      ✅      |    -     |
| `/change-password`                     |        ✅        |      ❌      |    -     |
| `/start`                               |        🔶        |      ✅      |    -     |
| `/dashboard`                           |        🔶        |      ✅      |    -     |
| `/session`                             |        🔶        |      ✅      |    P3    |
| `/session/start`                       |        🔶        |      ✅      |    P1    |
| `/serving` (redirects to Deployments)  |        🔶        |      ✅      |    -     |
| `/service/start` (redirects)           |        🔶        |      ❌      |    -     |
| `/service/update/:endpointId`          |        ❌        |      ❌      |    P3    |
| `/deployments`, `/deployments/:id`     |        🔶        |      ❌      |    -     |
| `/data`                                |        🔶        |      ✅      |    P2    |
| `/model-store`                         |        ✅        |      ❌      |    -     |
| `/storage-settings/:hostname`          |        ❌        |      ❌      |    P3    |
| `/my-environment`                      |        ✅        |      ✅      |    -     |
| `/environment`                         |        ❌        |      ✅      |  **P1**  |
| `/settings` (config)                   |        🔶        |      ✅      |    -     |
| `/agent-summary`                       |        🔶        |      ✅      |    P3    |
| `/agent`                               |        🔶        |      ✅      |    P3    |
| `/resource-policy`                     |        🔶        |      ✅      |    -     |
| `/credential`                          |        🔶        |      ✅      |    P2    |
| `/maintenance`                         |        ❌        |      ✅      |    P3    |
| `/project`                             |        🔶        |      ❌      |    -     |
| `/statistics`                          |        ✅        |      ❌      |    -     |
| `/usersettings`                        |        🔶        |      ❌      |  **P2**  |
| `/scheduler`                           |        🔶        |      ❌      |    P3    |
| `/information`                         |        ✅        |      ✅      |    -     |
| `/reservoir`                           |        ❌        |      ❌      |    P2    |
| `/branding`                            |        ❌        |      ❌      |    P3    |
| `/chat/:id?`                           |        ✅        |      ✅      |    -     |
| App Launcher (modal)                   |        🔶        |      ❌      |    -     |
| `/applauncher`, `/edu-applauncher`     |        🔶        |      ❌      |    -     |
| Global Search Palette (header)         |        ✅        |      ❌      |    -     |
| Plugin System (config-based)           |        ❌        |      ❌      |    P3    |
| `/admin-serving?tab=auto-scaling-rule` |        🔶        |      ❌      |    -     |
| `/admin/system-settings`               |        🔶        |      ❌      |    -     |

---

## How to Update This Report

When adding new E2E tests:

1. Add the test file to the relevant section under "Detailed Coverage by Page"
2. Update the feature table: change `❌` to `✅` and add test name
3. Update the "Coverage Summary" table counts
4. Update the "Coverage Matrix" quick reference
5. Remove completed items from "Priority Recommendations"
6. Update the "Last Updated" date at the top
