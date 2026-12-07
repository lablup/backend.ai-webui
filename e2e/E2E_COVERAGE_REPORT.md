# E2E Test Coverage Report

> **Last Updated:** 2026-12-08
> **Router Source:** [`react/src/routes.tsx`](../react/src/routes.tsx)
> **E2E Root:** [`e2e/`](.)
>
> **Note:** Feature counts and coverage status may contain inaccuracies or omissions. If you find discrepancies, please update accordingly.

---

## Coverage Summary

**Scope:** Coverage metrics apply only to the routes listed below and do **not** include all entries from `react/src/routes.tsx`. Routes such as `/admin-dashboard` (not yet exposed in menu) and `/ai-agent` (experimental) are currently out of scope.

**Overall (in-scope routes): 428 / 582 features covered (74%)**

| Page                     | Route                                            | Features | Covered | Status  |
| ------------------------ | ------------------------------------------------ | :------: | :-----: | :-----: |
| Authentication           | `/interactive-login`                             |    39    |   37    | 🔶 95%  |
| Change Password          | `/change-password`                               |    9     |    9    | ✅ 100% |
| Start Page               | `/start`                                         |    8     |    6    | 🔶 75%  |
| Dashboard                | `/dashboard`                                     |    17    |   15    | 🔶 88%  |
| Session List             | `/session`                                       |    27    |   19    | 🔶 70%  |
| Session Launcher         | `/session/start`                                 |    13    |    3    | 🔶 23%  |
| Serving                  | `/serving`                                       |    7     |    2    | 🔶 29%  |
| Endpoint Detail          | `/serving/:serviceId`                            |    19    |    8    | 🔶 42%  |
| Service Launcher         | `/service/start`                                 |    5     |    1    | 🔶 20%  |
| VFolder / Data           | `/data`                                          |    56    |   43    | 🔶 77%  |
| Model Store              | `/model-store`                                   |    5     |    5    | ✅ 100% |
| Admin Model Store        | `/admin-model-store`                             |    28    |   28    | ✅ 100% |
| Storage Host             | `/storage-settings/:hostname`                    |    3     |    0    |  ❌ 0%  |
| My Environment           | `/my-environment`                                |    2     |    2    | ✅ 100% |
| Environment              | `/environment`                                   |    29    |   23    | 🔶 79%  |
| Configurations           | `/admin/system-settings?tab=configurations`      |    11    |    9    | 🔶 82%  |
| Resources                | `/agent-summary`, `/agent`                       |    11    |    4    | 🔶 36%  |
| Resource Policy          | `/resource-policy`                               |    13    |   10    | 🔶 77%  |
| User Credentials         | `/credential`                                    |    27    |   20    | 🔶 74%  |
| Maintenance              | `/maintenance`                                   |    3     |    2    | 🔶 67%  |
| User Settings            | `/usersettings`                                  |    10    |    1    | 🔶 10%  |
| Project                  | `/project`                                       |    6     |    5    | 🔶 83%  |
| Statistics               | `/statistics`                                    |    2     |    2    | ✅ 100% |
| Scheduler                | `/scheduler`                                     |    7     |    1    | 🔶 14%  |
| Information              | `/information`                                   |    2     |    2    | ✅ 100% |
| Reservoir                | `/reservoir`, `/reservoir/:artifactId`           |    18    |    0    |  ❌ 0%  |
| Branding                 | `/branding`                                      |    14    |    0    |  ❌ 0%  |
| App Launcher             | (modal)                                          |    19    |   11    | 🔶 58%  |
| Edu App Launcher         | `/applauncher`, `/edu-applauncher`               |    8     |    5    | 🔶 63%  |
| Chat                     | `/chat/:id?`                                     |    7     |    7    | ✅ 100% |
| Plugin System            | (config-based)                                   |    12    |   12    | ✅ 100% |
| RBAC Management          | `/rbac`                                          |    26    |   25    | 🔶 96%  |
| Auto Scaling Rule Preset | `/admin-serving?tab=auto-scaling-rule`           |    33    |   32    | 🔶 97%  |
| Deployments              | `/deployments`, `/deployments/:id`               |    26    |   22    | 🔶 85%  |
| Admin Deployment Preset  | `/admin/deployments/deployment-presets/new`      |    5     |    5    | ✅ 100% |
| Runtime Parameters       | `/admin/deployments?tab=runtime-variant-presets` |    5     |    5    | ✅ 100% |
| Project-Agnostic Scope   | `/admin/*` (except `admin-dashboard`)            |    5     |    5    | ✅ 100% |
| Global Search Palette    | (header, every route)                            |    8     |    8    | ✅ 100% |
| System Settings          | `/admin/system-settings`                         |    38    |   35    | 🔶 92%  |
| **Total**                |                                                  | **583**  | **429** | **74%** |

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

| Feature                                              | Status | Test                                                                                                           |
| ---------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| Display login form                                   | ✅     | `should display the login form`                                                                                |
| Successful login & redirect                          | ✅     | `should redirect to the Summary`                                                                               |
| Invalid email error                                  | ✅     | `should display error message for non-existent email`                                                          |
| Invalid password error                               | ✅     | `should display error message for incorrect password`                                                          |
| Endpoint URL normalization (trailing slash)          | ✅     | `user can login with endpoint that has a single trailing slash`                                                |
| Endpoint URL normalization (multiple slashes)        | ✅     | `user can login with endpoint that has multiple trailing slashes`                                              |
| Endpoint URL normalization (double-slash prevention) | ✅     | `API requests do not contain double-slash after endpoint normalization`                                        |
| Password expiry modal display                        | ✅     | `user sees the password change modal when their password has expired`                                          |
| Password expiry modal not blocked by login           | ✅     | `the login modal does not block the password change modal when password has expired`                           |
| Password expiry modal cancel                         | ✅     | `user can cancel the password change modal and return to the login form`                                       |
| Password change empty validation                     | ✅     | `password change form shows a validation error when submitted empty`                                           |
| Password change same-password rejection              | ✅     | `password change form rejects a new password that is the same as the current one`                              |
| Full password change flow (real account)             | ✅     | `user can complete the password change flow with a real account and re-login is attempted`                     |
| Forgot password modal open/close                     | ✅     | `User can open the forgot password modal from login page`, `User can close the modal and return to login form` |
| Forgot password email send success                   | ✅     | `User can send a password change email successfully`                                                           |
| Forgot password email send error                     | ✅     | `User sees an error when email sending fails`                                                                  |
| Forgot password form validation (empty)              | ✅     | `User cannot submit without email`                                                                             |
| Forgot password form validation (invalid email)      | ✅     | `User cannot submit with invalid email format`                                                                 |
| Forgot password link config-driven visibility        | ✅     | `"Forgot password?" link is hidden when config is disabled`                                                    |
| Concurrent session guard (409 modal)                 | ✅     | `user sees concurrent session modal when another session is active`                                            |
| Concurrent session cancel & credential preservation  | ✅     | `user can cancel concurrent session modal and return to login form with credentials preserved`                 |
| Force login (force=true)                             | ✅     | `clicking Proceed to Login sends a second login request with force=true`                                       |
| Force login + TOTP persistence                       | ✅     | `TOTP is required after force login approval — force flag persists when submitting OTP`                        |
| Silent re-login skips concurrent modal               | ✅     | `page refresh does not show concurrent session modal for silent re-login attempts`                             |
| Invalid API params error (missing username)          | ✅     | `invalid API params (missing username) shows login failed notification`                                        |
| Invalid API params error (missing password)          | ✅     | `invalid API params (missing password) shows login failed notification`                                        |
| Brute-force block (too many failures)                | ✅     | `too many login failures shows brute-force block notification`                                                 |
| Auth failed — credential mismatch                    | ✅     | `credential mismatch shows login information mismatch notification`                                            |
| Auth failed — inactive account                       | ✅     | `inactive account shows login information mismatch notification`                                               |
| Auth failed — email verification required            | ✅     | `email verification required shows email verification notification`                                            |
| Auth failed — missing keypair                        | ✅     | `missing keypair shows login information mismatch notification`                                                |
| Active login session exists notification             | ✅     | `active login session exists shows session exists notification`                                                |
| Monitor role login forbidden                         | ✅     | `monitor role user sees login forbidden notification`                                                          |
| OpenID login failure banner (`bai_error`)            | ✅     | `User sees an OpenID login failure banner that does not come back after a reload`                              |
| OpenID login failure — unknown error code            | ✅     | `User sees the error code in a generic banner for an unknown OpenID error`                                     |
| Sign-in mode switch locked when apiEndpoint is set   | ✅     | `User cannot switch to API sign-in when apiEndpoint is configured`                                             |
| Sign-in mode switch usable when apiEndpoint is empty | ✅     | `User can switch to API sign-in when apiEndpoint is empty`                                                     |
| OAuth/SSO login flow                                 | ❌     | -                                                                                                              |
| Session persistence                                  | ❌     | -                                                                                                              |

**Coverage: 🔶 37/39 features**

---

### 1b. Change Password (`/change-password`)

**Test files:** [`e2e/common/auth/forgot-password.spec.ts`](common/auth/forgot-password.spec.ts)

| Feature                                       | Status | Test                                                                   |
| --------------------------------------------- | ------ | ---------------------------------------------------------------------- |
| Display password change form with valid token | ✅     | `User sees the password change form with a valid token`                |
| Successful password change                    | ✅     | `User can successfully change password with valid token`               |
| Redirect to login after success               | ✅     | `User is redirected to login page after closing the success modal`     |
| Invalid token view (no token)                 | ✅     | `User sees invalid token view when accessing the page without a token` |
| Invalid token view (server rejection)         | ✅     | `User sees invalid token view when server rejects the token`           |
| Email mismatch error                          | ✅     | `User sees email mismatch error when email does not match the token`   |
| Form validation (empty fields)                | ✅     | `User cannot submit with empty fields`                                 |
| Form validation (weak password)               | ✅     | `User cannot submit with a weak password`                              |
| Form validation (password mismatch)           | ✅     | `User cannot submit when passwords do not match`                       |

**Coverage: ✅ 9/9 features**

---

### 2. Start Page (`/start`)

**Test files:** [`e2e/project/start/start-page.spec.ts`](project/start/start-page.spec.ts)

**Modals:** `FolderCreateModal`, `StartFromURLModal`

| Feature                                                    | Status | Test                                                                                                           |
| ---------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| Board layout rendering                                     | ✅     | `Admin can see draggable cards on the Start page board`                                                        |
| Quick action: Create folder → FolderCreateModal            | ✅     | `Admin can open the Create Folder modal from the Start page` / `Admin can create a folder from the Start page` |
| Quick action: Start interactive session → `/session/start` | ✅     | `Admin can navigate to the Session Launcher from the "Start Interactive Session" card`                         |
| Quick action: Start batch session → `/session/start`       | ✅     | `Admin can navigate to the Session Launcher in batch mode`                                                     |
| Quick action: Start model service → `/service/start`       | ✅     | `Admin can navigate to the Model Service creation page`                                                        |
| Quick action: Import from URL → StartFromURLModal          | ✅     | `Admin can open the "Start From URL" modal from the Start page`                                                |
| Board item drag & reorder                                  | ❌     | -                                                                                                              |
| VFolder invitation notifications                           | ❌     | -                                                                                                              |

**Coverage: 🔶 6/8 features**

---

### 3. Dashboard (`/dashboard`)

**Test files:** [`e2e/project/dashboard/dashboard.spec.ts`](project/dashboard/dashboard.spec.ts), [`e2e/admin/dashboard/admin-dashboard.spec.ts`](admin/dashboard/admin-dashboard.spec.ts), [`e2e/project-admin/dashboard/project-admin-dashboard.spec.ts`](project-admin/dashboard/project-admin-dashboard.spec.ts)

| Feature                             | Status | Test                                                                             |
| ----------------------------------- | ------ | -------------------------------------------------------------------------------- |
| Dashboard rendering                 | ✅     | `Admin can see all expected dashboard widgets`                                   |
| Session count cards                 | ✅     | `Admin can see session type breakdown in the session count widget`               |
| Resource usage display (MyResource) | ✅     | `Admin can view CPU and Memory usage in the My Resources widget`                 |
| Resource usage per resource group   | ✅     | `Admin can view resource usage scoped to the current resource group`             |
| Agent statistics (admin)            | ✅     | `Admin can view cluster-level resource statistics in the Agent Stats widget`     |
| Active agents list (admin)          | ❌     | -                                                                                |
| Recent sessions list                | ✅     | `Admin can view the recently created sessions list on the Dashboard`             |
| Auto-refresh (15s)                  | ❌     | -                                                                                |
| Dashboard item drag/resize          | ✅     | `Admin sees drag and resize handles on the dashboard board`                      |
| Edit sider open/close (breadcrumb)  | ✅     | `Admin can open and close the dashboard edit sider`                              |
| Custom panel add (edit sider/modal) | ✅     | `Admin can add a custom table panel from the dashboard edit sider`               |
| Project admin dashboard cards       | ✅     | `Admin can view the project admin dashboard cards`                               |
| Project admin Audit Log failures    | ✅     | `Admin can toggle "Show failures only" on the project admin Audit Log card`      |
| Admin dashboard sidebar entry       | ✅     | `Admin can open the admin dashboard from the admin sidebar menu`                 |
| Legacy `/admin-dashboard` redirect  | ✅     | `Admin is redirected from the legacy admin dashboard URL to the admin dashboard` |
| Card header preset time range       | ✅     | `Admin can pick a preset period in a dashboard card header`                      |
| Card header custom time range       | ✅     | `Admin can pick a custom period in a dashboard card header`                      |

**Coverage: 🔶 15/17 features**

---

### 4. Session List (`/session`)

**Test files:** [`e2e/project/session/session-creation.spec.ts`](project/session/session-creation.spec.ts), [`e2e/project/session/session-lifecycle.spec.ts`](project/session/session-lifecycle.spec.ts), [`e2e/project/session/session-scheduling-history-modal.spec.ts`](project/session/session-scheduling-history-modal.spec.ts), [`e2e/project/session/session-dependency.spec.ts`](project/session/session-dependency.spec.ts), [`e2e/project/session/session-detail-drawer-transition-delay.spec.ts`](project/session/session-detail-drawer-transition-delay.spec.ts), [`e2e/project/session/session-status-kernel-breakdown.spec.ts`](project/session/session-status-kernel-breakdown.spec.ts)

**Tabs:** `all` | `interactive` | `batch` | `inference` | `system`
**Sub-tabs:** Running | Finished
**Modals/Drawers:** `TerminateSessionModal`, `SessionDetailDrawer` (via name click), `SessionSchedulingHistoryModal`

| Feature                                                  | Status | Test                                                                                                                                                 |
| -------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create interactive session (Start page)                  | ✅     | `User can create interactive session on the Start page`                                                                                              |
| Create batch session (Start page)                        | ✅     | `User can create batch session on the Start page`                                                                                                    |
| Create interactive session (Session page)                | ✅     | `User can create interactive session from the quick-action card`                                                                                     |
| Create batch session (Session page)                      | ✅     | Via session creation tests                                                                                                                           |
| Session lifecycle (create/monitor/terminate)             | ✅     | `Create, monitor, and terminate interactive session`                                                                                                 |
| Batch session auto-completion                            | ✅     | `Create and wait for batch session completion`                                                                                                       |
| View container logs                                      | ✅     | `View session container logs`                                                                                                                        |
| Monitor resource usage                                   | ✅     | `Monitor session resource usage`                                                                                                                     |
| Status transitions                                       | ✅     | `Session status transitions are correct`                                                                                                             |
| Bulk terminate disabled for terminated                   | ✅     | `Cannot select terminated sessions for bulk operations`                                                                                              |
| Sensitive env vars cleared on reload                     | ✅     | `Sensitive environment variables are cleared`                                                                                                        |
| Scheduling history modal                                 | ✅     | `Session Scheduling History Modal` (via mocked GraphQL)                                                                                              |
| Session name click → SessionDetailDrawer                 | 🚧     | `Session detail drawer renders correctly and can show dependency info` (fixme: requires running agent)                                               |
| Drawer opens promptly under held refetch (FR-3568)       | ✅     | `User can open the session detail drawer promptly while a session-list refetch is held in flight` (`session-detail-drawer-transition-delay.spec.ts`) |
| Multi-node status badge kernel breakdown (FR-3924)       | ✅     | `User can see the per-kernel status breakdown when hovering a creating multi-node session badge` + 1 more (via mocked GraphQL)                       |
| Dependencies column toggle                               | ✅     | `Dependencies column can be enabled via table settings`                                                                                              |
| Session type filtering (interactive/batch/inference)     | ❌     | -                                                                                                                                                    |
| Running/Finished status toggle                           | ❌     | -                                                                                                                                                    |
| Property filtering (name, resource group, agent)         | ❌     | -                                                                                                                                                    |
| Session table sorting                                    | ❌     | -                                                                                                                                                    |
| Pagination                                               | ❌     | -                                                                                                                                                    |
| Batch terminate → TerminateSessionModal                  | ❌     | -                                                                                                                                                    |
| Scheduling history modal → SessionSchedulingHistoryModal | ✅     | `Admin can see the scheduling history button` + 18 more tests                                                                                        |
| Session detail audit log Action column and filter        | ✅     | `Admin can filter a session audit log by action name` (via mocked GraphQL)                                                                           |
| Resource policy warnings                                 | 🚧     | Skipped: `superadmin to modify keypair resource policy`                                                                                              |
| Header session monitor chip (experimental setting)       | ✅     | `User can enable the session monitor and see their unfinished session count in the header`                                                           |
| Session monitor popover → SessionDetailDrawer            | ✅     | `User can open a watched session in the detail drawer from the session monitor popover` (via mocked GraphQL)                                         |

**Coverage: 🔶 19/27 features**

---

### 5. Session Launcher (`/session/start`)

**Test files:** Covered indirectly via [`e2e/project/session/session-creation.spec.ts`](project/session/session-creation.spec.ts), [`e2e/project/session/session-template-modal.spec.ts`](project/session/session-template-modal.spec.ts), [`e2e/project/session/session-cluster-mode.spec.ts`](project/session/session-cluster-mode.spec.ts), [`e2e/project/session/session-dependency.spec.ts`](project/session/session-dependency.spec.ts)

**Steps:** 1.Session Type → 2.Environments & Resource → 3.Data & Storage → 4.Network → 5.Confirm
**Modals:** `SessionTemplateModal` (recent history)

| Feature                                | Status | Test                                                                                                           |
| -------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| Basic session creation                 | ✅     | Via session creation tests                                                                                     |
| Multi-step form navigation (5 steps)   | ❌     | -                                                                                                              |
| Environment/image selection            | 🔶     | Partial (used in creation tests)                                                                               |
| Resource allocation (CPU/memory/GPU)   | ❌     | -                                                                                                              |
| Resource presets                       | ❌     | -                                                                                                              |
| HPC optimization settings              | ❌     | -                                                                                                              |
| VFolder mounting (Step 3)              | ❌     | -                                                                                                              |
| Port configuration (Step 4)            | ❌     | -                                                                                                              |
| Batch schedule/timeout options         | ❌     | -                                                                                                              |
| Session dependency via useStartSession | 🚧     | `Creates batch + interactive session with dependency` (fixme: requires running agent)                          |
| Form validation errors                 | ❌     | -                                                                                                              |
| Cluster mode warning (multi-node x1)   | 🔶     | `session-cluster-mode.spec.ts` (10 tests: 5 active, 5 skipped due to cluster-size limits/capacity constraints) |
| Session history → SessionTemplateModal | ✅     | `session-template-modal.spec.ts` (7 tests)                                                                     |

**Coverage: 🔶 3/13 features (most only indirectly tested)**

---

### 6. Serving / Model Service (`/serving`)

**Test files:** [`e2e/project/deployments/serving-deploy-lifecycle.spec.ts`](project/deployments/serving-deploy-lifecycle.spec.ts) (integration, `@integration @serving`)

**Filter:** Active | Destroyed (radio)
**Primary action:** "Start Service" → navigates to `/service/start`
**Table link:** Endpoint name → navigates to `/serving/:serviceId`
**Row actions:** Edit → `/service/update/:endpointId`, Delete → confirm modal

| Feature                                                   | Status | Test                                                                                             |
| --------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| Endpoint list rendering                                   | ✅     | `Admin can deploy a model service via ServiceLauncher UI` (verifies row visible in serving list) |
| "Start Service" → navigate to `/service/start`            | ❌     | -                                                                                                |
| Endpoint name click → EndpointDetailPage                  | ❌     | -                                                                                                |
| Status filtering (Active/Destroyed)                       | ❌     | -                                                                                                |
| Property filtering                                        | ❌     | -                                                                                                |
| Edit endpoint → navigate to `/service/update/:endpointId` | ❌     | -                                                                                                |
| Delete endpoint → confirm dialog                          | ✅     | `Admin can terminate a deployed service`                                                         |

**Coverage: 🔶 2/7 features**

---

### 7. Endpoint Detail (`/serving/:serviceId`)

**Test files:** [`e2e/project/deployments/endpoint-route-table.spec.ts`](project/deployments/endpoint-route-table.spec.ts)

**Cards:** ServiceInfo, AutoScalingRules, GeneratedTokens, Routes
**Modals:** `AutoScalingRuleEditorModal`, `EndpointTokenGenerationModal`, `BAIJSONViewerModal`, `SessionDetailDrawer`, `InferenceSessionErrorModal`
**Mocks:** [`e2e/mocks/serving/endpoint-detail-mock.ts`](mocks/serving/endpoint-detail-mock.ts), [`e2e/mocks/serving/endpoint-list-mock.ts`](mocks/serving/endpoint-list-mock.ts)

| Feature                                                 | Status | Test                                                                                                           |
| ------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| Service info display                                    | ❌     | -                                                                                                              |
| Edit button → navigate to `/service/update/:endpointId` | ❌     | -                                                                                                              |
| "Add Rules" → AutoScalingRuleEditorModal (create)       | ❌     | -                                                                                                              |
| Edit scaling rule → AutoScalingRuleEditorModal (edit)   | ❌     | -                                                                                                              |
| Delete scaling rule → Popconfirm                        | ❌     | -                                                                                                              |
| "Generate Token" → EndpointTokenGenerationModal         | ❌     | -                                                                                                              |
| Token list display                                      | ❌     | -                                                                                                              |
| Route-node table (`BAIRouteNodes`)                      | ✅     | `1.1 Admin sees the BAIRouteNodes table`                                                                       |
| Routes table display (columns, tags, values)            | ✅     | `4.1`–`4.7` (column headers, status tags, traffic tags, traffic ratio, session ID dash)                        |
| Route category toggle (Running/Finished)                | ✅     | `2.1`–`2.3` (default Running, switch to Finished, switch back)                                                 |
| Route property filtering (Traffic Status)               | ✅     | `3.1`–`3.4` (filter selector, filter by trafficStatus ACTIVE, filter by trafficStatus INACTIVE, remove filter) |
| Route table sorting                                     | ✅     | `7.1`–`7.3` (sort by Status, sort by Traffic Ratio, Session ID no sorter)                                      |
| Route table pagination                                  | ✅     | `6.1`–`6.2` (total count display, navigate to page 2)                                                          |
| Route empty state                                       | ✅     | `9.1`–`9.2` (empty Running, empty Finished)                                                                    |
| Route error → BAIJSONViewerModal                        | ✅     | `5.1`–`5.3` (error icon, open modal with JSON, close modal)                                                    |
| Route session ID click → SessionDetailDrawer            | ❌     | -                                                                                                              |
| Session error → InferenceSessionErrorModal              | ❌     | -                                                                                                              |
| "Clear Errors" action                                   | ❌     | -                                                                                                              |
| Chat test link                                          | ❌     | -                                                                                                              |

**Coverage: 🔶 8/19 features**

---

### 7b. Deployment — Add Revision (`/deployments/:deploymentId`)

**Test files:**

- [`e2e/project/deployments/add-revision-manual-image.spec.ts`](project/deployments/add-revision-manual-image.spec.ts) (integration; requires a live backend with an existing deployment; the #10038 Additional Mounts test provisions its own deployment and folders)
- [`e2e/project/deployments/add-revision-command-shell.spec.ts`](project/deployments/add-revision-command-shell.spec.ts) (hybrid mock — real deployment shell + live model folder, modal-internal GraphQL stubbed; FR-3205)
- [`e2e/project/deployments/add-revision-runtime-defaults.spec.ts`](project/deployments/add-revision-runtime-defaults.spec.ts) (hybrid mock — real deployment shell, runtime-variant / defaults / runtime-parameter schema GraphQL stubbed; FR-3342, #11731)

**Shared drivers / mocks:** [`e2e/mocks/serving/add-revision-support.ts`](mocks/serving/add-revision-support.ts), [`e2e/mocks/serving/add-revision-mock.ts`](mocks/serving/add-revision-mock.ts)

**Modal:** `DeploymentAddRevisionModal` (Advanced/Custom mode)

| Feature                                                                                                                                                                                                                            | Status | Test                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Manual image name accepted → revision mutation carries resolved id (FR-3278)                                                                                                                                                       | ✅     | `a manually entered image is accepted and submitted as a resolved image`                                                              |
| Custom-mode Start Command: Execution (Shell/Exec) + Shell input appear immediately, no Basic/Advanced toggle (FR-3205; toggle removed per devops feedback, 2026-08-07)                                                             | ✅     | `Admin sees Execution and Shell controls immediately, and Exec hides Shell`                                                           |
| Start Command is optional — empty submit reaches the mutation (FR-3205)                                                                                                                                                            | ✅     | `Admin can add a revision with an empty Start Command (the command is optional)`                                                      |
| Raw command sent verbatim (no tokenization), shell = `/bin/bash` by default when left unchanged (FR-3205)                                                                                                                          | ✅     | `Admin submits the raw command verbatim, with shell = /bin/bash (the default) when left unchanged`                                    |
| Shell mode submits `shell` = the chosen shell binary (FR-3205)                                                                                                                                                                     | ✅     | `Admin submits shell = the chosen shell binary when Shell mode overrides the default`                                                 |
| Exec mode submits `shell` = null (FR-3205)                                                                                                                                                                                         | ✅     | `Admin submits shell = null in Exec mode`                                                                                             |
| Model Definition File Path restored under Advanced Settings, optional (FR-3205)                                                                                                                                                    | ✅     | `Admin finds the restored Model Definition File Path under Advanced Settings`                                                         |
| Config-reading variant shows Service Configuration; hides runtime-parameter presets (FR-3342)                                                                                                                                      | ✅     | `Admin sees the Service Configuration section for a config-reading variant (custom)`                                                  |
| Non-config-reading variant shows runtime presets + default-command warning note (FR-3342)                                                                                                                                          | ✅     | `Admin sees runtime-parameter presets and the default-command note for a non-config-reading variant (vllm)`                           |
| DB `defaultModelDefinition` drives command / port / health-check placeholders (FR-3342)                                                                                                                                            | ✅     | `Admin sees the variant defaultModelDefinition fill the command / port / health-check placeholders`                                   |
| vfolder `model-definition.yaml` overrides DB-default placeholders (two-layer precedence) (FR-3342)                                                                                                                                 | ✅     | `Admin sees a selected model folder’s model-definition.yaml override the DB-default … placeholders`                                   |
| Partial vfolder `model-definition.yaml` overrides only its defined fields; the rest fall back to the DB baseline field-by-field (FR-3342)                                                                                          | ✅     | `Admin sees a partial model-definition.yaml override only the fields it defines, falling back to the DB baseline for the rest`        |
| Model Definition File Path value does not feed back into the command placeholder (FR-3342)                                                                                                                                         | ✅     | `Admin sees the Model Definition File Path leave the command placeholder unchanged`                                                   |
| Model Definition File Path hidden for a non-config-reading variant (FR-3342)                                                                                                                                                       | ✅     | asserted inside `… default-command note for a non-config-reading variant (vllm)`                                                      |
| Old-manager name-based `readsVfolderConfigFiles` fallback, reachable from a fresh variant select — `BAIRuntimeVariantSelect` resolves the omitted flag via `?? name === 'custom'` before the modal ever sees `undefined` (FR-3342) | ✅     | `Admin sees the custom service config for an old-manager variant (readsVfolderConfigFiles omitted, name === custom)`                  |
| Health Check on with every detail field blank: fields optional, Path / Max Retries / Startup Grace Period placeholders from the model definition, the rest from manager defaults, mutation sends only `{ enable: true }` (#10223)  | ✅     | `Admin can add a revision with health check enabled and detail fields left blank`                                                     |
| Additional Mounts folder select: a general folder is listed, model folders (including the picked one) are not, the pick shows as a source → mount path row, and the added revision carries the mount (#10038)                      | ✅     | `Admin can add a revision that mounts an additional general folder`                                                                   |
| Runtime Parameters: a parameter picked from the `Add parameter` search becomes its own row with the typed value, and the result-arguments block shows `--flag value` (#11731)                                                      | ✅     | `Admin can add a runtime parameter by picking it from the search and see it in the resulting arguments`                               |
| Runtime Parameters (vLLM): an undefined flag is added as a custom argument and reaches the result arguments; typed-but-unapplied text left in the input shows the pending warning and stays out of the arguments (#11731)          | ✅     | `Admin can add a custom argument for vLLM and sees a warning when typed arguments are left unapplied`                                 |
| Old-manager name-based `readsVfolderConfigFiles` fallback via the "Load current revision" prefill path                                                                                                                             | ⏸️     | deferred — needs a full `DeploymentDetailPageQuery` mock with a `currentRevision` whose variant name is `custom` and the flag omitted |
| Command prefill suppressed when the source revision's variant does not read config files (FR-3342)                                                                                                                                 | ⏸️     | same prefill path as the row above — needs the deferred `DeploymentDetailPageQuery` mock                                              |
| `definitionPath` sent as null for a non-config-reading variant (FR-3342)                                                                                                                                                           | ⏸️     | submit-path guard; the field is unreachable in the UI for those variants, so only the mutation payload shows it                       |

**Coverage: ✅ 19 features (FR-3278 regression guard + FR-3205 Start Command redesign + FR-3342 runtime-variant defaults + #10223 optional health-check fields + #10038 Additional Mounts folder select + #11731 one-at-a-time runtime parameters); 3 deferred**

> The FR-3205 preset-side change (the Admin Deployment Preset form no longer coerces
> Basic mode's `shell` to the client default) has its own suite — see
> "7c. Admin Deployment Preset — Service Configuration" below.

---

### 7c. Admin Deployment Preset — Service Configuration (`/admin/deployments/deployment-presets/new`)

**Test files:**

- [`e2e/admin/deployments/admin-preset-service-config.spec.ts`](admin/deployments/admin-preset-service-config.spec.ts) (hybrid mock — real login + navigation to the create-preset wizard, page-internal GraphQL stubbed by operation name; FR-3474)

**Shared mocks:** [`e2e/mocks/serving/admin-preset-mock.ts`](mocks/serving/admin-preset-mock.ts)

**Page:** `AdminDeploymentPresetSettingPageContent` (create-preset wizard, Basic Info step)

| Feature                                                                                                                                                                                                                                                                                                     | Status | Test                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service Configuration shown for a config-reading variant; Start Command / Port optional (BA-6613); Execution/Shell always visible, no Basic/Advanced toggle; Shell pre-filled with the backend default; Exec hides Shell (FR-3474)                                                                          | ✅     | `Admin sees Service Configuration is optional, Execution/Shell always visible with Shell pre-filled, and Exec hides Shell`                         |
| Full Create submission carries Service Configuration / Health Check / Pre-Start Actions in the expected nested `modelDefinition.models[0].service` shape (FR-3474)                                                                                                                                          | ✅     | `Admin creates a preset carrying Service Configuration, Health Check, and a Pre-Start Action`                                                      |
| Leaving Start Command and Port blank still submits successfully — `command` omitted, `port` falls back to the submit-mapping layer's default (FR-3474/BA-6613)                                                                                                                                              | ✅     | `Admin creates a preset with Start Command and Port left blank`                                                                                    |
| Legacy manager (`preset-model-config-type` off): Service Configuration/Health Check/Pre-Start Actions render nested inside Model Definition rather than independently in Basic Info, and the create mutation still carries the required `name`/`modelPath` plus the full nested `service` payload (FR-3481) | ✅     | `Admin sees Service Configuration/Health Check/Pre-Start Actions nested inside Model Definition, and the mutation carries required name/modelPath` |
| Health Check on with every detail field blank: placeholders show the preset defaults (`/health`, 10, 10, 15, 200, 1800), Create sends only `{ enable: true }` (#10223)                                                                                                                                      | ✅     | `Admin can save a deployment preset with health check enabled and blank detail fields`                                                             |

**Coverage: ✅ 5 features**

---

### 8. Service Launcher (`/service/start`, `/service/update/:endpointId`)

**Test files:** [`e2e/project/deployments/serving-deploy-lifecycle.spec.ts`](project/deployments/serving-deploy-lifecycle.spec.ts) (integration, `@integration @serving`)

| Feature                 | Status | Test                                                      |
| ----------------------- | ------ | --------------------------------------------------------- |
| Create model service    | ✅     | `Admin can deploy a model service via ServiceLauncher UI` |
| Update existing service | ❌     | -                                                         |
| Resource configuration  | ❌     | -                                                         |
| Model folder selection  | ❌     | -                                                         |
| Form validation         | ❌     | -                                                         |

**Coverage: 🔶 1/5 features**

---

### 9. Data / VFolder (`/data`)

**Test files:** [`e2e/project/data/vfolder-crud.spec.ts`](project/data/vfolder-crud.spec.ts), [`e2e/project/data/vfolder-explorer-modal.spec.ts`](project/data/vfolder-explorer-modal.spec.ts), [`e2e/project/data/vfolder-consecutive-deletion.spec.ts`](project/data/vfolder-consecutive-deletion.spec.ts), [`e2e/project/data/file-upload.spec.ts`](project/data/file-upload.spec.ts), [`e2e/project/data/file-upload-dnd.spec.ts`](project/data/file-upload-dnd.spec.ts), [`e2e/project/data/file-upload-duplicate.spec.ts`](project/data/file-upload-duplicate.spec.ts), [`e2e/vfolder/file-upload-permissions.spec.ts`](vfolder/file-upload-permissions.spec.ts), [`e2e/project/data/file-upload-subdirectory.spec.ts`](project/data/file-upload-subdirectory.spec.ts), [`e2e/project/data/file-create.spec.ts`](project/data/file-create.spec.ts), [`e2e/project/data/vfolder-type-selection.spec.ts`](project/data/vfolder-type-selection.spec.ts), [`e2e/project/data/vfolder-explorer-url-desync.spec.ts`](project/data/vfolder-explorer-url-desync.spec.ts), [`e2e/project/data/vfolder-explorer-side-panel-reset.spec.ts`](project/data/vfolder-explorer-side-panel-reset.spec.ts)

**Tabs:** Active | Deleted
**Filter (Active tab):** all | general | pipeline | automount | model
**Primary action:** "Create Folder" → `FolderCreateModal`
**Table link:** Folder name → Folder Explorer
**Bulk actions (Active):** Move to Trash → `DeleteVFolderModal`
**Bulk actions (Deleted):** Restore → `RestoreVFolderModal`
**Row actions:** Share → `InviteFolderSettingModal`, Permission info → `SharedFolderPermissionInfoModal`

| Feature                                                                        | Status | Test                                                                                                                                   |
| ------------------------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Create folder (default) → FolderCreateModal                                    | ✅     | `User can create default vFolder`                                                                                                      |
| Create folder (specific location) → FolderCreateModal                          | ✅     | `User can create a vFolder by selecting a specific location`                                                                           |
| Create model folder → FolderCreateModal                                        | ✅     | `User can create Model vFolder`                                                                                                        |
| Create cloneable model folder                                                  | ✅     | `User can create cloneable Model vFolder`                                                                                              |
| Create R/W folder                                                              | ✅     | `User can create Read & Write vFolder`                                                                                                 |
| Create R/O folder                                                              | ✅     | `User can create Read Only vFolder`                                                                                                    |
| Create auto-mount folder                                                       | ✅     | `User can create Auto Mount vFolder`                                                                                                   |
| Create project folder in a general project (visibility notice + confirm modal) | ✅     | `User can create a project folder in a general project after confirming its visibility` (#10501)                                       |
| Auto Mount offered only in the personal project                                | ✅     | `User can create an Auto Mount folder only in the personal project` (#10501)                                                           |
| Create modal resets its form after cancel                                      | ✅     | `User can reopen the folder creation modal with an empty form after canceling`                                                         |
| Delete / trash / restore / purge                                               | ✅     | `User can create, delete(move to trash), restore, delete forever`                                                                      |
| Consecutive deletion                                                           | ✅     | `User can create and permanently delete multiple VFolders`                                                                             |
| Share folder → InviteFolderSettingModal                                        | ✅     | `User can share vFolder` (also asserts inviter email shown in invitation modal — FR-2982)                                              |
| Leave shared folder → SharedFolderPermissionInfoModal                          | ✅     | `Invitee can leave a shared vFolder`                                                                                                   |
| File upload (button)                                                           | ✅     | `User can upload a single/multiple files via Upload button`                                                                            |
| File upload (drag & drop)                                                      | ✅     | `User can upload a file via drag and drop`                                                                                             |
| File upload (duplicate handling)                                               | ✅     | `User sees duplicate confirmation` / `User can cancel duplicate`                                                                       |
| File upload (permissions)                                                      | ✅     | `User cannot upload files to read-only VFolder`                                                                                        |
| File upload (subdirectory)                                                     | ✅     | `User can upload a file to a subdirectory`                                                                                             |
| Explorer modal (CRUD)                                                          | ✅     | `User can create folders and upload files`                                                                                             |
| Explorer modal (read-only)                                                     | ✅     | `User can view files but cannot upload to read-only`                                                                                   |
| Explorer modal (error handling)                                                | ✅     | `User sees error message when accessing non-existent`                                                                                  |
| Explorer modal (open/close)                                                    | ✅     | `User can open and close VFolder explorer modal`                                                                                       |
| Explorer modal (file browser)                                                  | ✅     | `User can access File Browser from VFolder explorer`                                                                                   |
| Explorer modal (file browser fallback, `defaultFileBrowserImage` unset)        | ✅     | `File Browser button falls back to an installed image when defaultFileBrowserImage is unset` (env-gated `@requires-image-filebrowser`) |
| Explorer modal (details view)                                                  | ✅     | `User can view VFolder details in the explorer`                                                                                        |
| Explorer modal (opens despite suspending detail query, URL-param desync)       | ✅     | `clicking a folder opens the explorer even when the detail query suspends inside the nuqs transition` (FR-3358 regression)             |
| Explorer modal (side panel resets to Metadata per session)                     | ✅     | `User can see the side panel start on Metadata when opening another folder after viewing the Audit Log` (FR-4005)                      |
| File creation (Create File button)                                             | ✅     | `User can see Create File button in file explorer`                                                                                     |
| File creation (new file)                                                       | ✅     | `User can create a new file in the file explorer`                                                                                      |
| File creation (yaml config)                                                    | ✅     | `User can create a yaml configuration file`                                                                                            |
| File creation (empty name validation)                                          | ✅     | `User cannot create a file with empty name`                                                                                            |
| File creation (invalid chars validation)                                       | ✅     | `User cannot create a file with invalid characters in name`                                                                            |
| File creation (read-only disabled)                                             | 🚧     | Skipped: `User cannot create files in read-only VFolder`                                                                               |
| Type selection: User-type default                                              | ✅     | `User can create a User-type vfolder with default selection`                                                                           |
| Type selection: Project-type (admin)                                           | ✅     | `Admin can create a Project-type vfolder`                                                                                              |
| Type selection: Project disabled for model mode                                | ✅     | `Project radio is disabled when usage mode is model (non-model-store project)`                                                         |
| Type selection: Project disabled for automount                                 | ✅     | `Project radio is disabled when usage mode is automount`                                                                               |
| Type selection: Project enabled for general                                    | ✅     | `Project radio is enabled when usage mode is general`                                                                                  |
| Type selection: User-only for regular user                                     | ✅     | `Regular user sees only User-type radio (no Project radio)`                                                                            |
| Type selection: Both types for admin                                           | ✅     | `Admin sees both User-type and Project-type radios`                                                                                    |
| Edit labels (Labels column hover action) and filter by clicking a label        | ✅     | `User can edit labels on a folder and filter the list by a label`                                                                      |
| Bulk add labels to selected folders                                            | ✅     | `User can add labels to multiple selected folders`                                                                                     |
| Explorer Metadata tab: edit labels from the Labels row                         | ✅     | `User can edit folder labels from the explorer Metadata tab`                                                                           |
| Explorer Metadata tab: Edit labels disabled without UPDATE permission          | ✅     | `User cannot edit labels of a folder without update permission in the explorer` (permissions mocked)                                   |
| Active/Deleted tab switching                                                   | ❌     | -                                                                                                                                      |
| Usage mode filtering (general/pipeline/automount/model)                        | ❌     | -                                                                                                                                      |
| Property filtering (name, status, location)                                    | ❌     | -                                                                                                                                      |
| Folder table sorting                                                           | ❌     | -                                                                                                                                      |
| Pagination                                                                     | ❌     | -                                                                                                                                      |
| Storage status / quota display                                                 | ❌     | -                                                                                                                                      |
| Bulk trash → DeleteVFolderModal                                                | ❌     | -                                                                                                                                      |
| Bulk restore → RestoreVFolderModal                                             | ❌     | -                                                                                                                                      |
| Invitation notifications                                                       | ❌     | -                                                                                                                                      |
| Shared folder permission → SharedFolderPermissionInfoModal                     | ❌     | -                                                                                                                                      |
| File download                                                                  | ❌     | -                                                                                                                                      |

**Coverage: 🔶 41/54 features (includes 1 skipped)**

---

### 10. Model Store (`/model-store`)

**Test files:** [`e2e/project/model-store/model-card-drawer.spec.ts`](project/model-store/model-card-drawer.spec.ts)

**Drawer:** `ModelCardDrawer` (card click), **Modal:** `ModelCardDeployModal` (deploy)

| Feature                          | Status | Test                                                                                              |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| Model card list rendering        | ✅     | `admin can open model card drawer by clicking a card`                                             |
| Model card drawer metadata       | ✅     | `admin can see model description / metadata tags / metadata table / README content in the drawer` |
| Deploy modal (no presets)        | ✅     | `admin sees "No deployment presets available" in the deploy modal / cannot deploy from the modal` |
| Deploy modal (multi-preset)      | ✅     | `admin can open the Deploy Model modal / see the preset options / change the preset selection`    |
| Auto-deploy (single preset + RG) | ✅     | `admin can auto-deploy when single preset and resource group available`                           |

**Coverage: ✅ 5/5 features** (post-deploy banners: see Deployments, `deployment-lifecycle.spec.ts`)

---

### 10b. Admin Model Store (`/admin-model-store`)

**Test files:** [`e2e/admin/deployments/model-store-management/admin-model-card-page-load.spec.ts`](admin/deployments/model-store-management/admin-model-card-page-load.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-filter.spec.ts`](admin/deployments/model-store-management/admin-model-card-filter.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-create.spec.ts`](admin/deployments/model-store-management/admin-model-card-create.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-edit.spec.ts`](admin/deployments/model-store-management/admin-model-card-edit.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-delete.spec.ts`](admin/deployments/model-store-management/admin-model-card-delete.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-access-control.spec.ts`](admin/deployments/model-store-management/admin-model-card-access-control.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-sort-refresh.spec.ts`](admin/deployments/model-store-management/admin-model-card-sort-refresh.spec.ts), [`e2e/admin/deployments/model-store-management/admin-model-card-url-state.spec.ts`](admin/deployments/model-store-management/admin-model-card-url-state.spec.ts)

**Requires:** Superadmin login
**Primary action:** "Create Model Card" → modal
**Row actions:** Edit (setting icon), Delete (trash icon)
**Bulk actions:** Bulk delete via header checkbox selection

| Feature                                                   | Status | Test                                                             |
| --------------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| Page load and table rendering                             | ✅     | `admin-model-card-page-load.spec.ts`                             |
| Column visibility and pagination                          | ✅     | `admin-model-card-page-load.spec.ts`                             |
| Name filter search                                        | ✅     | `admin-model-card-filter.spec.ts`                                |
| Filter clear and empty state                              | ✅     | `admin-model-card-filter.spec.ts`                                |
| Open create modal                                         | ✅     | `admin-model-card-create.spec.ts`                                |
| Create with required fields only                          | ✅     | `Superadmin can create a model card with only required fields`   |
| Create with all fields                                    | ✅     | `Superadmin can create a model card with all fields populated`   |
| Create validation (name required)                         | ✅     | `admin-model-card-create.spec.ts`                                |
| Create validation (VFolder required)                      | ✅     | `admin-model-card-create.spec.ts`                                |
| Cancel create modal                                       | ✅     | `admin-model-card-create.spec.ts`                                |
| Open edit modal                                           | ✅     | `Superadmin can open the Edit Model Card modal from a table row` |
| Update model card fields                                  | ✅     | `Superadmin can update a model card's metadata fields`           |
| Edit validation                                           | ✅     | `Superadmin cannot save an edit when the Name field is cleared`  |
| Cancel edit modal                                         | ✅     | `Superadmin can cancel the Edit modal without saving changes`    |
| Single delete with confirmation                           | ✅     | `admin-model-card-delete.spec.ts`                                |
| Cancel single delete                                      | ✅     | `admin-model-card-delete.spec.ts`                                |
| Delete card + folder together (checkbox)                  | ✅     | `admin-model-card-delete.spec.ts`                                |
| Notification + Go to Trash with folder filter             | ✅     | `admin-model-card-delete.spec.ts`                                |
| Delete card only, folder kept notification                | ✅     | `admin-model-card-delete.spec.ts`                                |
| Go to Trash without folder filter                         | ✅     | `admin-model-card-delete.spec.ts`                                |
| Bulk select and delete                                    | ✅     | `admin-model-card-delete.spec.ts`                                |
| Cancel bulk delete                                        | ✅     | `admin-model-card-delete.spec.ts`                                |
| Clear selection                                           | ✅     | `admin-model-card-delete.spec.ts`                                |
| Select all via header checkbox                            | ✅     | `admin-model-card-delete.spec.ts`                                |
| Bulk delete + move folders to trash (checkbox)            | ✅     | `admin-model-card-delete.spec.ts`                                |
| Bulk delete notification → Go to Trash (no folder filter) | ✅     | `admin-model-card-delete.spec.ts`                                |
| Non-admin access blocked                                  | ✅     | `admin-model-card-access-control.spec.ts`                        |
| URL state persistence (filter/sort/pagination)            | ✅     | `admin-model-card-url-state.spec.ts`                             |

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

| Feature                   | Status | Test                                                   |
| ------------------------- | ------ | ------------------------------------------------------ |
| Custom image list         | ✅     | `User can see custom image list with expected columns` |
| Image management (search) | ✅     | `User can search custom images`                        |

**Coverage: ✅ 2/2 features**

---

### 13. Environment / Images (`/environment`)

**Test files:** [`e2e/environment/environment.spec.ts`](environment/environment.spec.ts), [`e2e/environment/registry.spec.ts`](environment/registry.spec.ts)

**Tabs:** Images | Resource Presets | Container Registries (superadmin)

#### Images Tab

**Row actions:** `ImageInstallModal`, `ManageAppsModal`, `ManageImageResourceLimitModal`, Rescan (superadmin, ALIVE rows)
**Filter:** `BAIPropertyFilter` (Name, Architecture, Status, Type, Registry)

| Feature                                              | Status | Test                                                                        |
| ---------------------------------------------------- | ------ | --------------------------------------------------------------------------- |
| Image list rendering                                 | ✅     | `Rendering Image List`                                                      |
| Image resource limit → ManageImageResourceLimitModal | ✅     | `user can modify image resource limit`                                      |
| Image app management → ManageAppsModal               | ✅     | `user can manage apps`                                                      |
| Image installation → ImageInstallModal               | 🚧     | Skipped: `user can install image`                                           |
| Rescan a single ALIVE image (row action)             | ✅     | `Superadmin can rescan a single ALIVE image from the Images list`           |
| Rescan hidden on non-ALIVE rows                      | ✅     | `Superadmin cannot see the Rescan button on a non-ALIVE image row`          |
| BAIPropertyFilter UI rendering                       | ✅     | `Admin can see the BAIPropertyFilter on the Images tab`                     |
| Filter by name (free text)                           | ✅     | `Admin can filter images by name using a text value`                        |
| Filter by architecture (strict selection)            | ✅     | `Admin can filter images by architecture using strict selection`            |
| Filter by status (strict selection)                  | ✅     | `Admin can filter images by status using strict selection`                  |
| Filter by type (strict selection)                    | ✅     | `Admin can filter images by type using strict selection`                    |
| Filter by registry (free text)                       | ✅     | `Admin can filter images by registry using a text value`                    |
| Multiple filters with reset-all                      | ✅     | `Admin can apply multiple filters simultaneously and see reset-all button`  |
| Clear single filter tag                              | ✅     | `Admin can clear a single filter tag by clicking its close button`          |
| Clear all filters (reset-all button)                 | ✅     | `Admin can clear all filters at once using the reset-all button`            |
| Pagination reset on filter                           | ✅     | `Admin sees pagination reset to page 1 when a filter is applied on page 2`  |
| Strict selection rejects freeform                    | ✅     | `Admin cannot add a filter for architecture with an invalid freeform value` |
| Empty state for non-matching filter                  | ✅     | `Admin sees empty state when filtering by a non-existent image name`        |
| Table column settings → TableColumnsSettingModal     | ❌     | -                                                                           |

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

| Feature                                        | Status | Test                                                           |
| ---------------------------------------------- | ------ | -------------------------------------------------------------- |
| Registry list rendering                        | ✅     | `Admin can see the registry table with all expected columns`   |
| Create registry → ContainerRegistryEditorModal | ✅     | `Admin can add a new registry with required fields only`       |
| Edit registry → ContainerRegistryEditorModal   | ✅     | `Admin can edit the registry URL and project name`             |
| Delete registry → Popconfirm                   | ✅     | `Admin can delete the registry with correct name confirmation` |
| Enable/disable registry toggle                 | ✅     | `Registry Control Operations` suite                            |
| Registry filtering / search                    | ✅     | `Registry Filtering` suite                                     |

**Coverage: 🔶 23/29 features**

---

### 14. Configurations (`/admin/system-settings?tab=configurations`, formerly `/settings`)

**Test files:** [`e2e/config/config.spec.ts`](config/config.spec.ts), [`e2e/common/config/page-access-control.spec.ts`](common/config/page-access-control.spec.ts)

**Modals:** `OverlayNetworkSettingModal`, `SchedulerSettingModal`

| Feature                                              | Status | Test                                        |
| ---------------------------------------------------- | ------ | ------------------------------------------- |
| Block list menu hiding                               | ✅     | `block list`                                |
| Inactive list menu disabling                         | ✅     | `inactiveList`                              |
| 404 for blocked pages                                | ✅     | `404 page when accessing blocklisted pages` |
| Project-admin page blocklist (canonical + legacy)    | ✅     | `blocklisted project-admin page`            |
| 401 for unauthorized pages                           | ✅     | `Regular user sees 401 page`                |
| Root redirect with blocklist                         | ✅     | `redirected to first available page`        |
| Combined blocklist + inactiveList                    | ✅     | `correct behavior when both configured`     |
| Config clear restore behavior                        | ✅     | `Configuration can be cleared to restore`   |
| showNonInstalledImages setting                       | ✅     | `showNonInstalledImages`                    |
| Overlay network setting → OverlayNetworkSettingModal | ❌     | -                                           |
| Scheduler setting → SchedulerSettingModal            | ❌     | -                                           |

**Coverage: 🔶 9/11 features**

---

### 15. Resources (`/agent-summary`, `/agent`)

**Test files:** [`e2e/agent/agent.spec.ts`](agent/agent.spec.ts), [`e2e/project/agent-summary/agent-summary.spec.ts`](project/agent-summary/agent-summary.spec.ts), [`e2e/admin/agent/agent-list-status-tabs.spec.ts`](admin/agent/agent-list-status-tabs.spec.ts), [`e2e/admin/agent/resource-group-detail-drawer.spec.ts`](admin/agent/resource-group-detail-drawer.spec.ts)

**Tabs:** Agents | Storage Proxies | Resource Groups

#### Agent Summary (`/agent-summary`)

| Feature                               | Status | Test                                                       |
| ------------------------------------- | ------ | ---------------------------------------------------------- |
| Agent Summary list with columns       | ✅     | `Admin can see Agent Summary page with expected columns`   |
| Connected/Terminated filter switching | ✅     | `Admin can switch between Connected and Terminated agents` |

#### Agents Tab

**Table link:** Agent name → `AgentDetailDrawer`

| Feature                                                      | Status | Test                                                            |
| ------------------------------------------------------------ | ------ | --------------------------------------------------------------- |
| Agent list with connected agents                             | ✅     | `should have at least one connected agent`                      |
| Inactive tab lists LOST/RESTARTING agents with status badges | ✅     | `Admin can list LOST and RESTARTING agents in the Inactive tab` |
| Agent name click → AgentDetailDrawer                         | ❌     | -                                                               |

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

**Coverage: 🔶 4/11 features**

---

### 16. Resource Policy (`/resource-policy`)

**Test files:** [`e2e/admin/resource-policy/resource-policy.spec.ts`](admin/resource-policy/resource-policy.spec.ts)

**Tabs:** Keypair Policies | User Policies | Project Policies

#### Keypair Policies Tab

**Primary action:** "+" → `KeypairResourcePolicySettingModal`
**Table link:** Info icon → `KeypairResourcePolicyInfoModal`
**Row actions:** Edit → `KeypairResourcePolicySettingModal`, Delete → mutation

| Feature                                                   | Status | Test                                                      |
| --------------------------------------------------------- | ------ | --------------------------------------------------------- |
| Keypair policy list rendering                             | ✅     | `Admin can see Keypair policy list with expected columns` |
| Create keypair policy → KeypairResourcePolicySettingModal | ✅     | `Admin can create a Keypair policy`                       |
| View keypair policy → KeypairResourcePolicyInfoModal      | ❌     | -                                                         |
| Edit keypair policy → KeypairResourcePolicySettingModal   | ✅     | `Admin can edit a Keypair policy`                         |
| Delete keypair policy                                     | ✅     | `Admin can delete a Keypair policy`                       |

#### User Policies Tab

**Primary action:** "+" → `UserResourcePolicySettingModal`
**Row actions:** Edit → `UserResourcePolicySettingModal`, Delete → Popconfirm

| Feature                                             | Status | Test                             |
| --------------------------------------------------- | ------ | -------------------------------- |
| User policy list rendering                          | ✅     | `Admin can see User policy list` |
| Create user policy → UserResourcePolicySettingModal | ✅     | `Admin can create a User policy` |
| Edit user policy → UserResourcePolicySettingModal   | ❌     | -                                |
| Delete user policy → Popconfirm                     | ✅     | `Admin can delete a User policy` |

#### Project Policies Tab

**Primary action:** "+" → `ProjectResourcePolicySettingModal`
**Row actions:** Edit → `ProjectResourcePolicySettingModal`, Delete → Popconfirm

| Feature                                                   | Status | Test                                |
| --------------------------------------------------------- | ------ | ----------------------------------- |
| Project policy list rendering                             | ✅     | `Admin can see Project policy list` |
| Create project policy → ProjectResourcePolicySettingModal | ✅     | `Admin can create a Project policy` |
| Edit project policy → ProjectResourcePolicySettingModal   | ❌     | -                                   |
| Delete project policy → Popconfirm                        | ✅     | `Admin can delete a Project policy` |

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

| Feature                                                  | Status | Test                                                                                                                        |
| -------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------- |
| Create user → UserSettingModal                           | ✅     | `Admin can create a new user`                                                                                               |
| Bulk create users → UserSettingModal                     | ✅     | `Admin can bulk create multiple users`                                                                                      |
| Bulk create single user                                  | ✅     | `Admin can bulk create a single user`                                                                                       |
| Bulk create modal open/cancel                            | ✅     | `Admin can open bulk create modal from dropdown` / `Admin can cancel bulk user creation`                                    |
| Bulk create users from CSV (client-side validation)      | ✅     | `bulk-create-from-csv.spec.ts` (preview stats + submit enable/disable)                                                      |
| Bulk create users from CSV → real submit + purge cleanup | ✅     | `bulk-create-from-csv-submit.spec.ts` (creates users on backend, then deactivates + purges)                                 |
| Update user → UserSettingModal                           | ✅     | `Admin can update user information`                                                                                         |
| Filter users by clicking a label token                   | ✅     | `Admin can filter the user list by clicking a label token`                                                                  |
| Update user in >10 projects keeps every membership       | ✅     | `Admin can save a user in more than 10 projects without losing memberships`                                                 |
| Deactivate user                                          | ✅     | `Admin can deactivate a user`                                                                                               |
| Reactivate user                                          | ✅     | `Admin can reactivate an inactive user`                                                                                     |
| Purge user → PurgeUsersModal                             | ✅     | `Admin can deactivate and permanently delete`                                                                               |
| Deleted user login blocked                               | ✅     | `Deleted user cannot log in`                                                                                                |
| Unblock login (More actions) → confirm → success toast   | ✅     | `Admin can unblock a user's failed-login lock from the user list`                                                           |
| Locked-out user signs in again after unblock             | ✅     | `User can log in again after admin unblocks their failed-login lock`                                                        |
| User Detail modal: edit labels from the Labels row       | ✅     | `Admin can edit a user's labels from the user info modal`                                                                   |
| Allowed IP restriction enforcement (active session)      | ✅     | `User can access pages when their current IP is in the allowed list` / `User is denied access after admin revokes their IP` |
| User name click → UserInfoModal                          | ❌     | -                                                                                                                           |
| Bulk edit → UpdateUsersModal                             | ❌     | -                                                                                                                           |
| User table filtering                                     | ❌     | -                                                                                                                           |
| User table sorting                                       | ❌     | -                                                                                                                           |

#### Credentials Tab

**Primary action:** "+" → `KeypairSettingModal`
**Table link:** Keypair name → `KeypairInfoModal`
**Row actions:** Edit → `KeypairSettingModal`, SSH → `SSHKeypairManagementModal`, Delete → Popconfirm

| Feature                                        | Status | Test                                                  |
| ---------------------------------------------- | ------ | ----------------------------------------------------- |
| Keypair list rendering                         | ✅     | `Admin can see Credential list with expected columns` |
| Keypair name click → KeypairInfoModal          | ✅     | `Admin can view Keypair info modal`                   |
| Active/Inactive filter                         | ✅     | `Admin can see Active/Inactive radio filter`          |
| Create keypair → KeypairSettingModal           | ❌     | -                                                     |
| Edit keypair → KeypairSettingModal             | ❌     | -                                                     |
| SSH key management → SSHKeypairManagementModal | ❌     | -                                                     |

**Coverage: 🔶 20/27 features**

---

### 18. Maintenance (`/maintenance`)

**Test files:** [`e2e/maintenance/maintenance.spec.ts`](maintenance/maintenance.spec.ts)

| Feature                   | Status | Test                                 |
| ------------------------- | ------ | ------------------------------------ |
| Recalculate usage         | ✅     | `click the Recalculate Usage button` |
| Rescan images             | ✅     | `click the Rescan Images button`     |
| Other maintenance actions | ❌     | -                                    |

**Coverage: 🔶 2/3 features** (the system announcement moved to System Settings in #10713)

---

### 19. User Settings (`/usersettings`)

**Test files:** [`e2e/project/settings/my-keypair-management.spec.ts`](project/settings/my-keypair-management.spec.ts)

**Tabs:** General | Logs

#### General Tab

**Modals:** `MyKeypairManagementModal` (keypair info/management), `SSHKeypairManagementModal`, `ShellScriptEditModal`

| Feature                                            | Status | Test                                        |
| -------------------------------------------------- | ------ | ------------------------------------------- |
| Language selection                                 | ❌     | -                                           |
| Desktop notifications toggle                       | ❌     | -                                           |
| Compact sidebar toggle                             | ❌     | -                                           |
| Auto-logout configuration                          | ❌     | -                                           |
| My keypair management → MyKeypairManagementModal   | ✅     | 25 tests in `my-keypair-management.spec.ts` |
| SSH keypair management → SSHKeypairManagementModal | ❌     | -                                           |
| Bootstrap script → ShellScriptEditModal            | ❌     | -                                           |
| User config script → ShellScriptEditModal          | ❌     | -                                           |
| Experimental features toggle                       | ❌     | -                                           |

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

| Feature                                            | Status | Test                                               |
| -------------------------------------------------- | ------ | -------------------------------------------------- |
| Project list rendering                             | ✅     | `Admin can see project list with expected columns` |
| Create project → BAIProjectSettingModal            | ✅     | `Admin can create a new project`                   |
| Project name click → BAIProjectSettingModal (edit) | ✅     | `Admin can edit project`                           |
| Project filtering                                  | ✅     | `Admin can filter projects by name`                |
| Bulk edit → BAIProjectBulkEditModal                | ❌     | -                                                  |
| Delete project                                     | ✅     | `Admin can delete a project`                       |

**Coverage: 🔶 5/6 features**

---

### 21. Statistics (`/statistics`)

**Test files:** [`e2e/project/statistics/statistics.spec.ts`](project/statistics/statistics.spec.ts)

**Tabs:** Usage History | User Session History (conditional)

| Feature                  | Status | Test                                                        |
| ------------------------ | ------ | ----------------------------------------------------------- |
| Allocation history tab   | ✅     | `Admin can see Statistics page with Allocation History tab` |
| User session history tab | ✅     | `Admin can switch to User Session History tab`              |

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

**Test files:** [`e2e/project/session/app-launcher-basic.spec.ts`](project/session/app-launcher-basic.spec.ts), [`e2e/project/session/app-launcher-launch.spec.ts`](project/session/app-launcher-launch.spec.ts)

**Sub-modals:** `SFTPConnectionInfoModal`, `VNCConnectionInfoModal`, `XRDPConnectionInfoModal`, `VSCodeDesktopConnectionModal`, `TensorboardPathModal`, `AppLaunchConfirmationModal`, `TCPConnectionInfoModal`

| Feature                                                     | Status | Test                                                                                                                          |
| ----------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Open modal from session actions                             | ✅     | `User can open app launcher modal`                                                                                            |
| Apps grouped by category                                    | ✅     | `User sees apps grouped by category`                                                                                          |
| App icons and titles correct                                | ✅     | `User sees correct app icons and titles`                                                                                      |
| Close modal                                                 | ✅     | `User can close app launcher modal`                                                                                           |
| Launch Terminal (ttyd)                                      | ✅     | `User can launch Console app`                                                                                                 |
| Launch Jupyter Notebook                                     | ✅     | `User can launch Jupyter Notebook app`                                                                                        |
| Launch JupyterLab                                           | ✅     | `User can launch JupyterLab app`                                                                                              |
| Launch VS Code (web)                                        | ✅     | `User can launch Visual Studio Code app`                                                                                      |
| SSH/SFTP → SFTPConnectionInfoModal                          | ✅     | `User sees SFTP connection info modal`                                                                                        |
| VS Code Desktop → VSCodeDesktopConnectionModal              | ✅     | `User sees VS Code Desktop connection modal`                                                                                  |
| VNC → VNCConnectionInfoModal                                | ❌     | -                                                                                                                             |
| XRDP → XRDPConnectionInfoModal                              | ❌     | -                                                                                                                             |
| Tensorboard → TensorboardPathModal                          | ❌     | -                                                                                                                             |
| NNI Board / MLflow UI → AppLaunchConfirmationModal          | ❌     | -                                                                                                                             |
| Generic TCP apps → TCPConnectionInfoModal                   | ❌     | -                                                                                                                             |
| Proxy worker unavailable → error, no bogus dialog (FR-3027) | ✅     | `User sees "Worker not available." error instead of a bogus connection dialog when the proxy worker is unavailable (FR-3027)` |
| Pre-open port apps launch                                   | ❌     | -                                                                                                                             |
| "Open to Public" option with client IPs                     | ❌     | -                                                                                                                             |
| "Preferred Port" option                                     | ❌     | -                                                                                                                             |

**Coverage: 🔶 11/19 features**

---

### 26b. Edu App Launcher (`/applauncher`, `/edu-applauncher`)

**Test files:** [`e2e/project/session/edu-applauncher-stoken.spec.ts`](project/session/edu-applauncher-stoken.spec.ts)

External portals (LMS) open these routes with a signed `sToken` plus the app and session to launch. The spec is fully mock-driven (`config.toml`, `/func/`, `/server/login-check`, `/server/token-login`) and needs no cluster; the sToken-authenticated happy path is validated by an out-of-tree manager `AUTHORIZE` hook plugin and cannot be minted in-tree.

| Feature                                                                  | Status | Test                                                                                                      |
| ------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------- |
| Invalid sToken → boundary error card (`/edu-applauncher`)                | ✅     | ``invalid sToken on `/edu-applauncher` surfaces the boundary error card``                                 |
| Invalid sToken → same error card on `/applauncher` (legacy alias)        | ✅     | ``invalid sToken on `/applauncher` (legacy alias) surfaces the same error card``                          |
| Non-sToken URL params preserved in the error state                       | ✅     | `error state keeps non-sToken URL params intact (app, session_id)`                                        |
| eduApp URL params forwarded to `token_login`                             | ✅     | `eduApp URL params (app, session_id, api_version, date, endpoint) all reach the token_login body`         |
| Missing sToken → missing-token error card, no `token_login` call         | ✅     | ``User cannot launch an app from `/applauncher` without an sToken and sees the missing-token error card`` |
| Launch app for an existing `session_id` while already logged in (#9488)  | ❌     | -                                                                                                         |
| Create a session from `session_template` and launch (#9490)              | ❌     | -                                                                                                         |
| sToken-authenticated launch (needs an out-of-tree AUTHORIZE hook plugin) | ❌     | -                                                                                                         |

**Coverage: 🔶 5/8 features**

---

### 27. Chat (`/chat/:id?`)

**Test files:** [`e2e/project/chat/chat.spec.ts`](project/chat/chat.spec.ts), [`e2e/project/chat/chat-sync.spec.ts`](project/chat/chat-sync.spec.ts), [`e2e/project/chat/chat-attachment.spec.ts`](project/chat/chat-attachment.spec.ts)

**Drawer:** `ChatHistoryDrawer`

| Feature                             | Status | Test                                                                          |
| ----------------------------------- | ------ | ----------------------------------------------------------------------------- |
| Chat card interface                 | ✅     | `User can see the chat page with endpoint and model selectors`                |
| Chat history → ChatHistoryDrawer    | ✅     | `User can see chat history drawer after sending a message`                    |
| New chat creation                   | ✅     | `User can rename a chat session from the page title`                          |
| Message sending/receiving           | ✅     | `User can send a message and receive a streaming response`                    |
| Provider/model selection            | ✅     | `User can select different endpoints in each chat pane`                       |
| Chat history deletion               | ✅     | `User is redirected to a new chat when deleting the currently active session` |
| File attachment delivery (data URL) | ✅     | `Attached file is sent to the model as a base64 data URL, not a blob URL`     |

**Coverage: ✅ 7/7 features**

---

### 27. Plugin System (config-based)

**Test files:** [`e2e/plugin/plugin-system.spec.ts`](plugin/plugin-system.spec.ts)

**Plugin fixtures:** `test-plugin.js`, `admin-test-plugin.js`, `plugin-a.js`, `plugin-b.js`

| Feature                                              | Status | Test                                                                             |
| ---------------------------------------------------- | ------ | -------------------------------------------------------------------------------- |
| Admin sees user-permission plugin in sidebar         | ✅     | `Admin can see user-permission plugin menu item in sidebar`                      |
| User sees user-permission plugin in sidebar          | ✅     | `User can see user-permission plugin menu item in sidebar`                       |
| Admin sees admin-permission plugin in Admin Settings | ✅     | `Admin can see admin-permission plugin in Admin Settings panel`                  |
| No plugin menu without config                        | ✅     | `Admin cannot see extra plugin menu when plugin.page is not set`                 |
| No plugin menu when JS returns 404                   | ✅     | `Admin cannot see plugin menu when plugin JS file returns 404`                   |
| Plugin menu click opens new tab                      | ✅     | `Admin can open external link plugin in new tab`                                 |
| User cannot see admin-permission plugin              | ✅     | `User cannot see admin-permission plugin menu item`                              |
| Blocklisted plugin is hidden                         | ✅     | `Admin cannot see plugin that is in the blocklist`                               |
| Non-blocklisted plugin visible alongside blocklist   | ✅     | `Admin can see plugin that is not in the blocklist while blocked item is hidden` |
| Multiple plugins visible simultaneously              | ✅     | `Admin can see multiple plugin menu items when multiple plugins are configured`  |
| Valid plugin visible when sibling fails to load      | ✅     | `Admin can see valid plugin when one of multiple plugins fails to load`          |
| Plugin state persists after page reload              | ✅     | `Admin can see plugin menu item after page reload`                               |

**Coverage: ✅ 12/12 features**

---

### 28. RBAC Management (`/rbac`)

**Test files:** [`e2e/admin/rbac/rbac-role-list.spec.ts`](admin/rbac/rbac-role-list.spec.ts), [`e2e/admin/rbac/rbac-role-crud.spec.ts`](admin/rbac/rbac-role-crud.spec.ts), [`e2e/admin/rbac/rbac-role-detail.spec.ts`](admin/rbac/rbac-role-detail.spec.ts), [`e2e/admin/rbac/rbac-role-preset.spec.ts`](admin/rbac/rbac-role-preset.spec.ts)

| Feature                                                       | Status | Test                                                                                  |
| ------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| Display RBAC management page with role list table             | ✅     | `Superadmin can view the RBAC management page with role list table`                   |
| Switch between Active/Inactive role filters                   | ✅     | `Superadmin can switch to Inactive roles filter and back to Active`                   |
| Search for a role by name using property filter               | ✅     | `Superadmin can search for a role by name using the property filter`                  |
| Filter roles by Source (SYSTEM or CUSTOM)                     | 🚧     | `Superadmin can filter roles by Source (SYSTEM or CUSTOM)`                            |
| Empty state when no roles match search                        | ✅     | `Superadmin sees empty state message when no roles match the search`                  |
| Sort role list by Role Name column                            | ✅     | `Superadmin can sort role list by Role Name column`                                   |
| Refresh role list using refresh button                        | ✅     | `Superadmin can refresh the role list using the refresh button`                       |
| Create a new custom role with name and description            | ✅     | `Superadmin can create a new custom role with name and description`                   |
| Edit a custom role name and description via drawer            | ✅     | `Superadmin can edit a custom role name and description via drawer`                   |
| System role edit button absent                                | ✅     | `Superadmin cannot edit a system role name or description (edit button absent)`       |
| Deactivate (soft-delete) an active custom role                | ✅     | `Superadmin can delete (soft-delete) an active custom role`                           |
| Activate (restore) a soft-deleted role                        | ✅     | `Superadmin can activate (restore) a soft-deleted role`                               |
| Purge (hard-delete) a soft-deleted role                       | ✅     | `Superadmin can purge (hard-delete) a soft-deleted role`                              |
| Open role detail drawer by clicking role name                 | ✅     | `Superadmin can open the role detail drawer by clicking a role name`                  |
| Drawer shows Role Assignments and Permissions tabs            | ✅     | `Drawer shows "Role Assignments" and "Permissions" tabs`                              |
| Close role detail drawer                                      | ✅     | `Superadmin can close the role detail drawer`                                         |
| Add a permission to a role                                    | ✅     | `Superadmin can add a permission to a role`                                           |
| Delete a permission from a role                               | ✅     | `Superadmin can delete a permission from a role`                                      |
| Empty state in Permissions tab                                | ✅     | `Superadmin sees empty state in Permissions tab when role has no permissions`         |
| Assign a user to a role                                       | ✅     | `Superadmin can assign a user to a role`                                              |
| Revoke a user from a role                                     | ✅     | `Superadmin can revoke a single user from a role`                                     |
| Empty state in Role Assignments tab                           | ✅     | `Superadmin sees empty state in Role Assignments tab when role has no users`          |
| Sort role assignments by Granted At                           | ✅     | `Superadmin can sort role assignments by Granted At`                                  |
| Filter roles by clicking a label token (mocked labels)        | ✅     | `Superadmin can filter the role list by clicking a label token`                       |
| Filter role presets by clicking a label token (mocked labels) | ✅     | `Superadmin can filter role presets by clicking a label token`                        |
| System role View Presets link opens its own preset            | ✅     | `Superadmin can open exactly the preset of a system role from the role detail drawer` |

**Coverage: 🔶 25/26 features**

---

### 29. Admin Serving - Auto Scaling Rule Preset (`/admin-serving?tab=auto-scaling-rule`)

**Test files:** [`e2e/admin/deployments/prometheus-preset/preset-crud.spec.ts`](admin/deployments/prometheus-preset/preset-crud.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-filter-sort.spec.ts`](admin/deployments/prometheus-preset/preset-filter-sort.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-integration.spec.ts`](admin/deployments/prometheus-preset/preset-integration.spec.ts), [`e2e/admin/deployments/prometheus-preset/preset-table-settings.spec.ts`](admin/deployments/prometheus-preset/preset-table-settings.spec.ts)

**Requires:** Superadmin login, `prometheus-auto-scaling-rule` feature flag (manager ≥ 26.4.0)
**Primary action:** "Create Preset" → `AutoScalingRulePresetModal`
**Row actions (via hover):** Edit (pencil icon), Delete (trash icon) → `BAIConfirmModalWithInput`

#### Preset List

| Feature                                                     | Status | Test                                                                                        |
| ----------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| Tab visibility and toolbar (search, create button, refresh) | ✅     | `Superadmin can view the Auto Scaling Rule tab with all toolbar elements and table columns` |
| Preset list pagination                                      | ✅     | `Superadmin can see pagination controls on the preset list`                                 |

#### Create Preset

| Feature                                  | Status | Test                                                                      |
| ---------------------------------------- | ------ | ------------------------------------------------------------------------- |
| Open Create Preset modal with all fields | ✅     | `Superadmin can open the Create Preset modal with all form fields`        |
| Create with required fields only         | ✅     | `Superadmin can create a new preset with only required fields`            |
| Create with all fields                   | ✅     | `Superadmin can create a new preset with all fields populated`            |
| Validation: Name required                | ✅     | `Superadmin cannot create a preset without a Name`                        |
| Validation: Metric Name required         | ✅     | `Superadmin cannot create a preset without a Metric Name`                 |
| Validation: Query Template required      | ✅     | `Superadmin cannot create a preset without a Query Template`              |
| Cancel Create modal                      | ✅     | `Superadmin can cancel the Create Preset modal without creating anything` |
| Duplicate name rejected                  | 🚧     | Skipped: `Superadmin cannot create a preset with a duplicate name`        |

#### Edit Preset

| Feature                                          | Status | Test                                                                                |
| ------------------------------------------------ | ------ | ----------------------------------------------------------------------------------- |
| Open Edit modal with pre-filled values & preview | ✅     | `Superadmin can open the Edit Preset modal with pre-filled values and live preview` |
| Update Metric Name                               | ✅     | `Superadmin can update the Metric Name of an existing preset`                       |
| Update Time Window                               | ✅     | `Superadmin can update the Time Window of an existing preset`                       |
| Add Filter Labels and Group Labels               | ✅     | `Superadmin can add Filter Labels and Group Labels when editing a preset`           |
| Validation: Name required                        | ✅     | `Superadmin cannot save an edited preset without a Name`                            |
| Validation: Metric Name required                 | ✅     | `Superadmin cannot save an edited preset without a Metric Name`                     |
| Cancel Edit modal                                | ✅     | `Superadmin can cancel the Edit Preset modal without saving changes`                |

#### Delete Preset

| Feature                              | Status | Test                                                                                |
| ------------------------------------ | ------ | ----------------------------------------------------------------------------------- |
| Delete with exact name confirmation  | ✅     | `Superadmin can delete a preset by typing its exact name in the confirmation modal` |
| Delete blocked by wrong confirmation | ✅     | `Superadmin cannot delete a preset with an incorrect confirmation string`           |
| Cancel delete confirmation           | ✅     | `Superadmin can cancel the delete confirmation modal without deleting the preset`   |

#### Filter & Sort

| Feature                            | Status | Test                                                                         |
| ---------------------------------- | ------ | ---------------------------------------------------------------------------- |
| Filter presets by name             | ✅     | `Superadmin can filter presets by name using the property filter bar`        |
| Empty state when no presets match  | ✅     | `Superadmin sees an empty table when no presets match the filter`            |
| Clear active filter                | ✅     | `Superadmin can clear an active filter to restore the full list`             |
| Sort by Name ascending             | ✅     | `Superadmin can sort presets by Name in ascending order`                     |
| Sort by Name descending            | ✅     | `Superadmin can sort presets by Name in descending order`                    |
| Sort by Created At (hidden column) | ✅     | `Superadmin can sort presets by Created At after enabling the hidden column` |
| Sort by Updated At (hidden column) | ✅     | `Superadmin can sort presets by Updated At after enabling the hidden column` |

#### Table Settings

| Feature                                     | Status | Test                                                                                  |
| ------------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| Show hidden Created At / Updated At columns | ✅     | `Superadmin can show the hidden Created At and Updated At columns via table settings` |
| Hide columns after enabling                 | ✅     | `Superadmin can hide the Created At and Updated At columns after enabling them`       |
| Refresh preset list                         | ✅     | `Superadmin can refresh the preset list using the refresh button`                     |
| Copy Query Template via copy icon           | ✅     | `Superadmin can copy the Query Template text from the table row via copy icon`        |

#### Integration

| Feature                                                        | Status | Test                                                                                             |
| -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| Preset appears in Auto Scaling Rule Editor Prometheus dropdown | ✅     | `Superadmin can find a newly created preset in the auto-scaling rule editor Prometheus dropdown` |
| Metric Name auto-filled when selecting preset with Time Window | ✅     | `Superadmin sees Metric Name auto-filled when selecting a preset with Time Window in the editor` |

**Coverage: 🔶 32/33 features (1 skipped)**

---

### 30. Deployments (`/deployments`, `/deployments/:id`)

**Test files:** [`e2e/project/deployments/deployment-lifecycle.spec.ts`](project/deployments/deployment-lifecycle.spec.ts), [`e2e/project/deployments/deployment-access-token.spec.ts`](project/deployments/deployment-access-token.spec.ts), [`e2e/admin/deployments/admin-deployment-filter.spec.ts`](admin/deployments/admin-deployment-filter.spec.ts)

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

| Feature                                                                                       | Status | Test                                                                                     |
| --------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------- |
| Owner filter (`createdUserId`) shows the owner email, not a UUID                              | ✅     | `Admin can filter deployments by owner`                                                  |
| Tags-column click filters by the exact tag (`iEquals`)                                        | ✅     | `Admin can filter deployments by clicking a tag`                                         |
| Edit labels, filter by Label key / Label value, label on detail card                          | ✅     | `Admin can filter deployments by label`                                                  |
| Serving / Paused / Terminated tabs (Serving default); zero Desired Replicas only under Paused | ✅     | `Admin can switch the admin deployment list between Serving, Paused and Terminated tabs` |

#### Detail Page

| Feature                                                                                                            | Status | Test                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------- |
| Basic Information card, revision tabs, Replicas / Auto-scaling sections, Access Tokens disabled without a revision | ✅     | `Admin can view the Basic Information and empty-state sections of a newly created deployment`               |
| Edit deployment — Desired Replicas save persists; Cancel does not                                                  | ✅     | `Admin can update a deployment's Desired Replicas via the Edit modal`                                       |
| Revision History tab — URL tab param, filter, table structure, empty state                                         | ✅     | `Admin can view the Revision History tab structure`                                                         |
| "Deployment is ready" banner + "Test in Chat" → `/chat?deploymentId=` (status/replicas mocked over a real shell)   | ✅     | `admin sees the "Deployment is ready" banner …` / `admin can open the chat page from "Test in Chat" …`      |
| Replica warnings (desired 0 / none running) replace the ready banner; hidden once stopped                          | ✅     | `admin sees a warning instead of the ready banner when …` / `admin does not see the replica warning once …` |
| "No revision is deployed" hidden once stopped; "Test in Chat" hidden when chat is blocklisted                      | ✅     | `admin does not see the "No revision is deployed" warning …` / `admin cannot see "Test in Chat" …`          |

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

**Coverage: 🔶 22/26 features (4 deferred to backend-surface testing or future work)**

---

### 31. Admin - Runtime Parameter Metadata (`/admin/deployments?tab=runtime-variant-presets`)

**Test files:** [`e2e/admin/deployments/runtime-variant-presets/preset-ui-metadata.spec.ts`](admin/deployments/runtime-variant-presets/preset-ui-metadata.spec.ts)

**Requires:** Superadmin login, `runtime-variant-preset-ui-metadata` feature flag (manager ≥ 26.9.0) — tests skip gracefully on older managers instead of failing.
**Primary action:** "Create Parameter" → `BAIRuntimeVariantPresetSettingModal`
**Row actions:** Edit → `BAIRuntimeVariantPresetSettingModal`, Delete → `BAIDeleteConfirmModal` (`requireConfirmInput`, so the spec types the parameter name before confirming)

#### Create Parameter — Category / Display Name / UI Option

| Feature                                                                          | Status | Test                                                                                 |
| -------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------ |
| Create with Category, Display Name, SELECT UI option (add + remove a choice row) | ✅     | `Superadmin can create a preset with Category, Display Name, and a SELECT UI option` |
| Create with a SLIDER UI option, values round-trip on reopen                      | ✅     | `Superadmin can create a preset with a SLIDER UI option`                             |
| Validation: Slider Minimum and Maximum both required                             | ✅     | `Superadmin cannot save a SLIDER UI option without Minimum/Maximum`                  |
| Validation: Slider Step must be positive                                         | ✅     | `Superadmin cannot save a SLIDER UI option with a negative Step`                     |

#### Edit Parameter

| Feature                                                                    | Status | Test                                                                                |
| -------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------- |
| Edit round-trip preserves Category, Display Name, and multiple choice rows | ✅     | `Editing a SELECT preset re-populates category, display name, and every choice row` |

**Coverage: ✅ 5/5 features**

---

### 32. Project-Agnostic Scope — header project context (the project-agnostic `/admin/*` routes)

**Test files:** [`e2e/admin/header/admin-header-project-selector.spec.ts`](admin/header/admin-header-project-selector.spec.ts), [`e2e/admin/data/admin-data-folder-create.spec.ts`](admin/data/admin-data-folder-create.spec.ts)

FR-3414 / FR-3415 / ADR-0001: the project-agnostic routes — every `/admin/*`
route except `admin-dashboard`, which still depends on the ambient project and
is deliberately out of scope — operate above project scope — the header project selector is hidden there, folder creation asks for the target project inside the modal, and the Environments page selects its project in the page. The route list is derived from `react/src/helper/projectAgnosticRoutes.ts` (minus the feature-flag-gated `scheduler` / `rbac` / `reservoir`, which are not navigable on every test cluster), so a newly gated page is covered automatically.

| Feature                                                                  | Covered | Test                                                                               |
| ------------------------------------------------------------------------ | :-----: | ---------------------------------------------------------------------------------- |
| Header project selector absent on every project-agnostic route           |   ✅    | `selector is absent on every project-agnostic route`                               |
| Environments page offers in-page project selection instead               |   ✅    | `the Environments page selects its project in the page, not the header`            |
| Header project selector present on the user Data page                    |   ✅    | `selector is present on the user Data page`                                        |
| Leaving an admin route restores the previous selection untouched         |   ✅    | `leaving an admin route restores the previous selection untouched`                 |
| Folder created from admin Data page lands in the in-modal chosen project |   ✅    | `folder created from the admin Data page lands in the project chosen in the modal` |

**Coverage: 5 / 5 features (100%)**

---

### 33. Global Search Palette (header, every route)

**Test files:** [`e2e/common/global-search/global-search-palette.spec.ts`](common/global-search/global-search-palette.spec.ts)

| Feature                                       | Status | Test                                                                        |
| --------------------------------------------- | ------ | --------------------------------------------------------------------------- |
| Open from the header button                   | ✅     | `user can open the palette from the header button and close it with Escape` |
| Open with `mod+k`                             | ✅     | `user can open the palette with the keyboard shortcut`                      |
| Escape closes                                 | ✅     | `user can open the palette from the header button and close it with Escape` |
| Page hit → route                              | ✅     | `user can arrow-select a page hit and land on that page`                    |
| Tab hit → `?tab=`                             | ✅     | `user can select a tab hit and land on the deep-linked tab`                 |
| Setting hit → `?setting=` arrival + highlight | ✅     | `user can select a setting hit and arrive on the highlighted item`          |
| Action hit (theme) → effect                   | ✅     | `user can run the theme action from the palette`                            |
| Recents in the empty state                    | ✅     | `user sees the pages they picked under Recent when reopening`               |

**Coverage: ✅ 8/8 features**

---

### 34. System Settings (`/admin/system-settings`) — config.toml → app config (#10436), save on change (#10941)

**Test files:** [`e2e-agent/webui-settings/webui-settings.e2e.ts`](../e2e-agent/webui-settings/webui-settings.e2e.ts) — act-only drafts ported from the removed Playwright spec (#10941); the automation adds the checks below back.

**Helpers:** [`e2e/utils/webui-settings-util.ts`](utils/webui-settings-util.ts) — the row table mirroring `WEBUI_SETTING_DEFINITIONS`, `WebUISettingsApi` (snapshot / write / restore of the `settings` sub-key per scope, `expectSaved` to wait for a background write), `effectiveValuesOf` / `readEffectiveWebUISetting` (the value the app uses: domain document, then public document for public keys, then the code default; settings are no longer on `backendaiclient._config`), row helpers, `enablePublicSlice` for the anonymous `publicConfigByDomain` read.

The spec writes the cluster-wide `settings` documents, so it runs sequentially (`test.describe.configure({ mode: 'default' })`), clears both documents around each test, and restores the pre-run snapshot in `afterAll`.

| Feature                                                                                                                                                                                                      | Status | Test                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every group renders for a superadmin                                                                                                                                                                         | ✅     | `superadmin sees every group and every row with its code default`                                                                                                     |
| Row inventory equals the definition table (`data-testid="webui-setting-<key>"`)                                                                                                                              | ✅     | same test                                                                                                                                                             |
| Each row shows the code default, no changed marker                                                                                                                                                           | ✅     | same test                                                                                                                                                             |
| Save-on-change notice shown; no Apply button                                                                                                                                                                 | ✅     | same test                                                                                                                                                             |
| Domain admin cannot open System Settings (superadmin-only route, no menu item)                                                                                                                               | ✅     | `domain admin cannot open System Settings`                                                                                                                            |
| Checkbox row saves on change; per-row reset removes the saved key                                                                                                                                            | ✅     | `a checkbox row saves on change and its reset removes the saved key`                                                                                                  |
| Number row saves on commit; per-row reset removes the saved key                                                                                                                                              | ✅     | `a number row saves on commit and its reset removes the saved key`                                                                                                    |
| Toolbar Reset deletes both saved documents after a typed confirmation, without a reload                                                                                                                      | ✅     | `the Reset button deletes both saved documents after a typed confirmation`                                                                                            |
| A saved change survives a reload; the stored document and the effective values carry it                                                                                                                      | ✅     | `changes save only the changed keys, survive a reload, and resetting them removes the document`                                                                       |
| Only changed keys are saved; resetting them removes the `settings` sub-key                                                                                                                                   | ✅     | same test                                                                                                                                                             |
| Superadmin saves a Sign-in row into the public document                                                                                                                                                      | ✅     | `superadmin saves a Sign-in row into the public document`                                                                                                             |
| A failed background save rolls the row back and names it in the "not saved" modal                                                                                                                            | ✅     | `a failed save rolls the row back and names the setting`                                                                                                              |
| A change reaches the running app without a reload (Downloads menu item)                                                                                                                                      | ✅     | `a change reaches the running app without a reload`                                                                                                                   |
| `domainConfig.settings` overrides the default for every domain key (effective value and page rows after a fresh sign-in)                                                                                     | ✅     | `a value in the domain document overrides the default for every domain key`                                                                                           |
| Wrong-typed value / absent key keeps the default (effective value and page)                                                                                                                                  | ✅     | `a wrong-typed value or an absent key keeps the default`                                                                                                              |
| A key saved under the other scope is ignored (effective value and interactive-login page)                                                                                                                    | ✅     | `a key saved under the other scope is ignored`                                                                                                                        |
| Public document overrides the login page before sign-in (switch, SSO, debug)                                                                                                                                 | ✅     | `a value in the public document overrides the default on the login page before sign-in`                                                                               |
| Key absent from the public document keeps the login-page default                                                                                                                                             | ✅     | `a key absent from the public document keeps the login page default`                                                                                                  |
| `hideAgents` → Agent Summary menu and launcher agent selector                                                                                                                                                | ✅     | `hideAgents controls the Agent Summary menu and the launcher agent selector`                                                                                          |
| `menuBlocklist` → sidebar item hidden, route 404; System Settings cannot be hidden or disabled                                                                                                               | ✅     | `menuBlocklist from the domain document hides a page from the sidebar and its route, but never System Settings`                                                       |
| `maxCPUCoresPerContainer` → session launcher CPU cap                                                                                                                                                         | ✅     | `maxCPUCoresPerContainer from the domain document caps the session launcher`                                                                                          |
| `allowAppDownloadPanel` / `allowCLIDownloadPanel` → Downloads menu item                                                                                                                                      | ✅     | `download panel keys from the domain document remove the Downloads menu item`                                                                                         |
| `enableModelFolders` → Models on the Data page                                                                                                                                                               | ✅     | `enableModelFolders from the domain document removes Models from the Data page`                                                                                       |
| `pluginLogin` / `pluginPage` → login plugin and page plugin loaded                                                                                                                                           | ✅     | `plugin paths from the public document load the login plugin and the page plugin`                                                                                     |
| Cleanup touches only the `settings` sub-key (`appearance`, `announcement` kept)                                                                                                                              | ✅     | `clearing the settings sub-key leaves the other sub-keys of both documents untouched`                                                                                 |
| `autoLogout` (tab-close choreography)                                                                                                                                                                        | ❌     | -                                                                                                                                                                     |
| `menuInactivelist`, `enableReservoir`, `fasttrackEndpoint`, `allowSignout`, `enableExtendLoginSession`, `allowAppDownloadPanel`/`allowCLIDownloadPanel`, `cliDownloadUrl` → sidebar, header, Downloads modal | ✅     | `sidebar, header and Downloads keys from the domain document`                                                                                                         |
| `maskUserInfo`, `enableInteractiveLoginAccountSwitch` → interactive-login page                                                                                                                               | ✅     | `maskUserInfo and enableInteractiveLoginAccountSwitch on the interactive-login page`                                                                                  |
| `allowThemeMode` → theme family row in user settings                                                                                                                                                         | ✅     | `allowThemeMode shows the theme family row in user settings`                                                                                                          |
| `defaultSessionEnvironment`, `allowManualImageNameForSession`, `allowCustomResourceAllocation`, `maxMemoryPerContainer`, `maxCountForPreopenPorts`, `showNonInstalledImages` → session launcher              | ✅     | `session launcher keys from the domain document`, `allowCustomResourceAllocation off hides custom allocation and showNonInstalledImages off filters installed images` |
| `isDirectorySizeVisible`, `maxFileUploadSize` → folder explorer; `systemSSHImage`, `defaultFileBrowserImage` → session request body                                                                          | ✅     | `folder explorer keys from the domain document`                                                                                                                       |
| `defaultImportEnvironment` → Import Notebook launcher URL                                                                                                                                                    | ✅     | `defaultImportEnvironment is the environment of an imported notebook`                                                                                                 |
| `storageWarningThreshold` → Diagnostics storage warning                                                                                                                                                      | ✅     | `storageWarningThreshold from the domain document turns the diagnostics warning on`                                                                                   |
| `allowSignupWithoutConfirmation` → sign-up modal invitation token (public)                                                                                                                                   | ✅     | `allowSignupWithoutConfirmation from the public document controls the invitation token field`                                                                         |
| `openPortToPublic`, `allowPreferredPort`, `allowNonAuthTCP` → app launcher modal of a running session                                                                                                        | ✅     | `app launcher and commit controls follow the domain document (all on / all off)`                                                                                      |
| `enableContainerCommit` → Request Container Commit button of a running session                                                                                                                               | ✅     | same test                                                                                                                                                             |
| `appDownloadUrl` → Desktop App download URL                                                                                                                                                                  | 🔶     | the tab is asserted; the URL goes through `window.open` and is not                                                                                                    |
| `maxShmPerContainer` → launcher shmem cap                                                                                                                                                                    | ✅     | `maxShmPerContainer from the domain document caps the launcher shared memory`                                                                                         |
| Accelerator caps other than CPU (`maxCUDADevicesPerContainer`, …)                                                                                                                                            | ❌     | need the device in the resource group                                                                                                                                 |

**Coverage: 🔶 35/38 features**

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

| #   | Page/Feature                                                               | Reason                                                                                                | Estimated Complexity |
| --- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------- |
| 1   | **Serving - Create & Manage Model Service** (`/serving`, `/service/start`) | Core revenue feature. Zero coverage. Complete CRUD lifecycle needed.                                  | High                 |
| 2   | **Session Launcher - Advanced Options** (`/session/start`)                 | Resource allocation, VFolder mounting, and form validation are critical for correct session behavior. | Medium               |

### Priority 2: Important - Admin Features, Data Integrity

| #   | Page/Feature                                         | Reason                                                                                                             | Estimated Complexity |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------- |
| 3   | **User Settings Persistence** (`/usersettings`)      | 2 tabs, 4 modals. Language, auto-logout, SSH keys, shell scripts must persist correctly.                           | Low                  |
| 4   | **VFolder - Filtering, Sorting, Bulk ops** (`/data`) | Data page has good CRUD but table interactions and bulk modals (DeleteVFolderModal, RestoreVFolderModal) untested. | Low                  |
| 5   | **Credential - Keypairs Tab** (`/credential`)        | API access keys (3 uncovered features). Security-critical.                                                         | Medium               |
| 6   | **Reservoir - Artifact Management** (`/reservoir`)   | 18 features across main and detail pages. HuggingFace import, revision management, bulk operations.                | High                 |

### Priority 3: Nice to Have - Edge Cases, Admin Tools

| #   | Page/Feature                                                        | Reason                                                                                                     | Estimated Complexity |
| --- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------- |
| 7   | **Endpoint Detail - Auto-scaling & Tokens** (`/serving/:serviceId`) | 14 features with 5 modals. Complex admin feature, but lower user count.                                    | High                 |
| 8   | **Session - Filtering, Drawer** (`/session`)                        | Session list already has creation/lifecycle coverage. SessionDetailDrawer is significant.                  | Low                  |
| 9   | **Environment - Presets** (`/environment`)                          | 4 uncovered features for Resource Presets tab. Each with CRUD modals.                                      | Medium               |
| 10  | **Resources - Resource Groups** (`/agent`)                          | 5 uncovered features with 3 modals (create/edit/info). Agent drawer also untested.                         | Medium               |
| 11  | **Model Store** (`/model-store`)                                    | Browse/search models. ModelCardModal for detail. Read-only interface.                                      | Low                  |
| 12  | **Scheduler** (`/scheduler`)                                        | 6 uncovered features. Pending session queue monitoring. Superadmin access control is covered.              | Low                  |
| 13  | **Branding** (`/branding`)                                          | 14 features. Theme/logo customization. Admin tool.                                                         | Medium               |
| 14  | **Storage Host Settings** (`/storage-settings/:hostname`)           | Niche admin feature.                                                                                       | Low                  |
| 15  | **Chat** (`/chat/:id?`)                                             | ✅ Covered. Mock-based tests for chat UI, history, multi-pane, sync.                                       | -                    |
| 16  | **Edu App Launcher - cluster-backed launch** (`/applauncher`)       | Already-logged-in `session_id` launch (#9488) and `session_template` creation (#9490) need a live cluster. | Medium               |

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
| `NotificationHandler` | [`e2e/utils/classes/common/NotificationHandler.ts`](utils/classes/common/NotificationHandler.ts)   | Notification assertion helpers |

### Shared Utilities

| Utility                  | Location                                                                                     | Purpose                                                                                                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `test-util.ts`           | [`e2e/utils/test-util.ts`](utils/test-util.ts)                                               | Login, config modification (`fetchConfigToml` / `modifyConfigToml`), TOML helpers, sidebar (`getSideNavItem`) and route-error screen locators (`notFoundPageHeading` / `forbiddenPageHeading`)                                                                     |
| `webui-settings-util.ts` | [`e2e/utils/webui-settings-util.ts`](utils/webui-settings-util.ts)                           | System Settings rows (`WEBUI_SETTING_ROWS`), `WebUISettingsApi` for the `settings` app-config documents (snapshot / write / restore / `expectSaved`), effective-value helpers (`effectiveValuesOf`, `readEffectiveWebUISetting`), row helpers, `enablePublicSlice` |
| `test-util-antd.ts`      | [`e2e/utils/test-util-antd.ts`](utils/test-util-antd.ts)                                     | Ant Design component interaction helpers                                                                                                                                                                                                                           |
| `SessionAPIHelper`       | [`e2e/utils/classes/session/SessionAPIHelper.ts`](utils/classes/session/SessionAPIHelper.ts) | Create and manage sessions via Backend.AI API (image from the `defaultImportEnvironment` System Setting)                                                                                                                                                           |
| `admin-api.ts`           | [`e2e/utils/admin-api.ts`](utils/admin-api.ts)                                               | Admin GraphQL helpers: users, projects, deployments (`findDeploymentByName`, `setDeploymentTagsViaApi`, delete/sweep)                                                                                                                                              |
| `entity-label-mock.ts`   | [`e2e/utils/entity-label-mock.ts`](utils/entity-label-mock.ts)                               | Mocks an entity label onto a list's first row (`mockEntityLabelOnFirstRow`) and waits for GraphQL request variables, for label flows on shared entities                                                                                                            |

### Page Object Models Needed

To efficiently build new E2E tests, these POMs should be created:

| POM                   | For Page              | Priority |
| --------------------- | --------------------- | -------- |
| `ServingPage`         | `/serving`            | P1       |
| `ServiceLauncherPage` | `/service/start`      | P1       |
| `EndpointDetailPage`  | `/serving/:serviceId` | P3       |
| `ResourcePolicyPage`  | `/resource-policy`    | -        |
| `UserSettingsPage`    | `/usersettings`       | P2       |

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
| `/serving`                             |        ❌        |      ✅      |  **P1**  |
| `/serving/:serviceId`                  |        🔶        |      ❌      |    P3    |
| `/service/start`                       |        ❌        |      ❌      |  **P1**  |
| `/service/update/:endpointId`          |        ❌        |      ❌      |    P3    |
| `/deployments`, `/deployments/:id`     |        🔶        |      ❌      |    -     |
| `/data`                                |        🔶        |      ✅      |    P2    |
| `/model-store`                         |        ❌        |      ❌      |    P3    |
| `/storage-settings/:hostname`          |        ❌        |      ❌      |    P3    |
| `/my-environment`                      |        ✅        |      ✅      |    -     |
| `/environment`                         |        🔶        |      ✅      |    P3    |
| `/settings` (config)                   |        🔶        |      ✅      |    -     |
| `/agent-summary`                       |        🔶        |      ✅      |    P3    |
| `/agent`                               |        🔶        |      ✅      |    P3    |
| `/resource-policy`                     |        🔶        |      ✅      |    -     |
| `/credential`                          |        🔶        |      ✅      |    P2    |
| `/maintenance`                         |        🔶        |      ✅      |    -     |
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
| Plugin System (config-based)           |        ✅        |      ❌      |    -     |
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
