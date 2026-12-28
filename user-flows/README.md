# User flows

The flow files that the screen capture tool (`hejo preview flow run`) reads, and how to list the WebUI v2 user scenarios.
Each flow is one file, `user-flows/<flow>.md`. Flow files are written in Korean.

## Scenarios

The scenarios are the tests in `e2e/**/*.scenario.spec.ts`; no table lists them here. Their rules are in [`e2e/README.md`](../e2e/README.md#scenarios).

```bash
pnpm run e2e:scenarios list [--json]   # name, description, routes, test, status
pnpm run e2e:scenarios check           # exit 1 when a rule is broken
```

`:projectName` in a path is `default` on the local stack.

### Redirect-only paths

These have no screen of their own and move to another path. `access-control.md` checks representative ones.
`/usersettings` opens the preferences window for every role. `/admin-dashboard` and `/admin-chat` go to the project admin page for anyone but a system admin.
`?type=url&data=` on `/import` and `/github` opens the import window.

| Old path                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Goes to                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `/start`, `/dashboard`, `/summary`, `/session`, `/session/start`, `/job`, `/deployments`, `/deployments/:deploymentId`, `/serving`, `/serving/:serviceId`, `/service`, `/service/:endpointId`, `/model-store`, `/chat/:id?`, `/data`, `/my-environment`, `/agent-summary`, `/statistics`, `/ai-agent`, `/import`, `/github`                                                                                                                                                                                                       | the user page of the current project           |
| `/project-admin-session`, `/project-admin-users`, `/project-admin-deployments`, `/project-admin-deployments/:deploymentId`                                                                                                                                                                                                                                                                                                                                                                                                        | the project admin page                         |
| `/admin-session`, `/admin-deployments`, `/admin-deployments/deployment-presets/new`, `/admin-deployments/deployment-presets/:presetId/edit`, `/admin-deployments/:deploymentId`, `/admin-serving`, `/admin-serving/:serviceId`, `/admin-data`, `/admin-dashboard`, `/admin-chat`, `/credential`, `/environment`, `/resource-policy`, `/reservoir`, `/reservoir/:artifactId`, `/scheduler`, `/agent`, `/project`, `/settings`, `/maintenance`, `/diagnostics`, `/rbac`, `/branding`, `/information`, `/storage-settings/:hostname` | the admin page                                 |
| `/usersettings`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the preferences window over the current screen |
| `/admin/settings`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `/admin/system-settings?tab=configurations`    |
| `/app/index.html`, `/build/electron-app/app/index.html`                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | the first screen                               |

### Paths without a screen

| Path                                 | Note                   |
| ------------------------------------ | ---------------------- |
| `/logs`                              | nothing to render      |
| `/project/:projectName/stylex-probe` | for development checks |

### Screens that are blocked or limited on v2

Keep the step so that the blocked screen is captured.

- The app, terminal and SFTP buttons of a session are disabled, and the container log body is empty
- `/change-password` and `/verify-email` are unavailable pages. There is no forgot password link, no TOTP setup and no change of one's own password
- There is no storage usage, capacity or quota, no image install, no HuggingFace registry setting and no keypair management
- Folders shared to a project are not listed. Whether a deployment is public cannot be changed after it is created
- The file explorer shows no file list: folder create, file create and upload are disabled
- A data folder cannot be cloned
- The project admin's users page cannot add or remove members or change their roles

## Flow authoring rules

### Files and steps

- One concern per flow. File names match `[a-z0-9][a-z0-9-]*.md`
- One title (`#`), at most 100 steps (`##`)
- A step name is a Korean noun phrase (for example `로그인 세션`), unique within the file. Runs are compared by step name, so keep it while the meaning is the same
- The parser reads these Korean field names as written: `경로` (path), `하는 동작` (action), `기대 결과` (expected result), `실행` (command). The commands are `click`, `fill`, `press` and `wait`
- When `경로` equals the current address (path and query) the screen state is kept, otherwise the page is loaded again. A step that continues a modal or a half-filled form repeats the current address
- Each flow starts in a new browser, so it begins with the login step
- `fill` only an empty field. The runner does not clear the value of a React input and appends to it, so fill a field that still has a value on a page reloaded by changing `경로`
- When a command fails, the rest of that step is skipped, the screen is captured where it stopped, and the next step runs
- Every step `wait`s for an element that shows the expected result. Do not end a step with `wait <ms>` alone. When the screen needs time to draw, add `wait <ms>` after the element `wait`
- Do not use a selector that also matches the placeholder row of an empty list

### Selectors

- Prefer CSS selectors such as `data-testid`, `autocomplete` and `role`. `text=` depends on the browser language
- Do not pick a menu or list item by its position. Use something only that item has, such as its icon class (`[role=menuitem]:has(.lucide-log-out)`)
- Selectors are CSS read by the browser's `querySelector`, or `text=<text>`. Do not use Playwright-only selectors such as `:has-text()` and `:text()`
- There is no file upload command, so an upload goes only as far as the upload window

### Environment variables

`${NAME}` is replaced only in the value of `fill`, not in a `click` selector.

| Name                                                      | Value                                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `SERVER`                                                  | the address passed as `--api-server`                                          |
| `FLOW_USER_EMAIL`, `FLOW_USER_PASSWORD`                   | user                                                                          |
| `FLOW_PROJECT_ADMIN_EMAIL`, `FLOW_PROJECT_ADMIN_PASSWORD` | project admin                                                                 |
| `FLOW_ADMIN_EMAIL`, `FLOW_ADMIN_PASSWORD`                 | system admin                                                                  |
| `FLOW_DOMAIN_ADMIN_EMAIL`, `FLOW_DOMAIN_ADMIN_PASSWORD`   | domain admin                                                                  |
| `FLOW_EXPIRED_EMAIL`, `FLOW_EXPIRED_PASSWORD`             | a user who has to change the password                                         |
| `FLOW_LIMITED_EMAIL`, `FLOW_LIMITED_PASSWORD`             | a user limited to one concurrent login                                        |
| `FLOW_SCREENS_EMAIL`, `FLOW_SCREENS_PASSWORD`             | the user of `dashboard`, `header` and `ai-agent`, whose saved settings change |

### Data setup and cleanup

- Resources a flow creates have the fixed name `flow-<flow>-<thing>` (for example `flow-folder-data`). Selectors spell out the same value
- The last steps of the flow delete what it created
- When an earlier run failed halfway and left resources behind, delete them in the UI or through the API before the next run
- A flow does not depend on resources another flow created
- Do not change server-wide settings or the `default` resource policies

### Secrets

- `fill` a password only into a password field
- Do not open a screen that shows a key, token or secret in clear text. Captures are uploaded to hejo

## Running against a local v2 server

The v2 Manager sends no CORS headers, so the WebUI dev server forwards `/api` to the Manager and the WebUI address is used as the API server address.

1. Start the local stack from a backend.ai `v2` checkout. The `BAI_*` environment variables set the ports, and `BAI_STORAGE_PROXY_ALLOWED_ORIGIN` is the WebUI address.

   ```bash
   export BAI_K8S_CLUSTER=webui-flows BAI_LOCAL_MANAGER_PORT=18740 BAI_LOCAL_DB_PORT=18741 \
     BAI_STORAGE_PROXY_PORT=18742 BAI_STORAGE_PROXY_CLIENT_PORT=18743 \
     BAI_STORAGE_PROXY_ALLOWED_ORIGIN=http://127.0.0.1:9481
   scripts/k8s-local-stack.sh up
   ```

2. At the WebUI root run `pnpm install` and create `config.toml`. Leave the server address empty so that the login screen asks for it.

   ```toml
   [general]
   apiEndpoint = ""
   connectionMode = "SESSION"
   ```

3. Put a Vite config that adds the proxy at `react/node_modules/.cache/user-flows/vite.config.ts`.

   ```ts
   import type { ConfigEnv, UserConfig } from "vite";
   import base from "../../../vite.config";

   export default async (env: ConfigEnv): Promise<UserConfig> => {
     const config = await (typeof base === "function" ? base(env) : base);
     return {
       ...config,
       server: {
         ...config.server,
         proxy: { "/api": "http://127.0.0.1:18740" },
       },
     };
   };
   ```

4. Start the dev server from `react/`.

   ```bash
   PORT=9481 VITE_DEV_CSP=off VITE_DEV_REVIEW_OVERLAY=0 pnpm exec vite \
     --config node_modules/.cache/user-flows/vite.config.ts --host 127.0.0.1 --port 9481 --strictPort
   ```

5. Set the `FLOW_*` variables of the table above and run the setup scripts below (they need `curl` and `jq`). The system admin is the account the stack creates. The values of `FLOW_ADMIN_EMAIL` and `FLOW_ADMIN_PASSWORD` are in backend.ai's `scripts/k8s-local-stack.sh`, in the `POST /users` request that creates the user with `username: "admin"` (the email is the `user_email` variable, the password is the `password` of that request).

   ```bash
   user-flows/setup-local.sh
   user-flows/setup-serving.sh
   user-flows/setup-user-screens.sh
   user-flows/setup-people.sh
   user-flows/setup-accounts.sh
   ```

6. Run the flows. Both `--url` and `--api-server` are the WebUI address.

   ```bash
   hejo preview flow run . --app backend.ai-webui --main --url http://127.0.0.1:9481 \
     --commit "$(git rev-parse HEAD)" --api-server http://127.0.0.1:9481 --flow login --flow settings
   ```

## Setup scripts

Each script can be run again. They share `setup-common.sh`, accept only a loopback `FLOW_API` (Manager address, default `http://127.0.0.1:18740`) and need `FLOW_ADMIN_EMAIL` and `FLOW_ADMIN_PASSWORD`.
`setup-local.sh` and `setup-user-screens.sh` put accounts in `FLOW_PROJECT` (default `default`).

| Script                  | What it does                                                                                                                                                         | Run before                                                                                        | Other variables                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `setup-local.sh`        | creates the flow accounts and the `flow-one-login` resource policy, clears the admin's dismissed first visit tour, leaves one login session of the limited user open | every flow (accounts); again before every run of `login`                                          | the `FLOW_*` pairs of user, project admin, domain admin, expired and limited |
| `setup-serving.sh`      | checks that the runtime variant `nim` that `manager seed apply` loads is there, has a port and reads no config files; creates nothing                                | `deployment`, `admin-deployments`, `project-deployments`, `deployment-presets`, `runtime-presets` | -                                                                            |
| `setup-user-screens.sh` | creates the screens user and the project `flow-screens-project`, and adds the user to it                                                                             | `dashboard`, `header`, `ai-agent`                                                                 | `FLOW_SCREENS_EMAIL`, `FLOW_SCREENS_PASSWORD`                                |
| `setup-people.sh`       | turns off the audit log panel's failed-only filter that a stopped run left on                                                                                        | `admin-dashboard`, `project-dashboard`                                                            | `FLOW_PROJECT_ADMIN_EMAIL`, `FLOW_PROJECT_ADMIN_PASSWORD`                    |
| `setup-accounts.sh`     | deletes resources a stopped run left, by exact name, and waits up to 60 seconds for each purge; prints `purge still in progress` for what remains                    | `users`, `projects`, `admin-data`, `rbac`                                                         | -                                                                            |

### What stays on the server

- The accounts and the `flow-one-login` policy
- The project `flow-screens-project`: `dashboard` switches to it

### Runtime variant

`deployment`, `admin-deployments`, `project-deployments`, `deployment-presets` and `runtime-presets` pick `nim`, a runtime variant of backend.ai's `seeds/manager` with a port and no start command.
With no start command the kernel image of the local stack keeps running, so the replicas of a deployment run.
`up` of the local stack loads it with `manager seed apply`.

### Image

The flows use the one image of the local stack, `bai-local-kernel-<cluster>` of the registry `bai-local`.
`deployment-presets` picks it by the text `Bai Local Kernel`; the session and deployment flows keep the default.

### First visit tour

A system admin sees two tours, each once per account: one on the admin pages (a window, then a callout) and one on the user console (a callout). Each blocks clicks until it is closed, and the server saves each dismissal separately (`has_opened_tour_back_to_user_view`, `has_opened_tour_back_to_admin_settings`).

Run `login` before the other flows that sign in as the system admin. It captures the tour of the admin pages.
Other flows close the tours with `Escape`, and the server saves that. If one ran first, run `setup-local.sh` again before `login`; it clears the dismissal of the admin pages' tour only.
`admin-deployments`, `project-deployments` and `deployment` close the admin pages' tour right after the system admin signs in, and the user console's tour in the next step, `관리자의 사용자 콘솔`.

## Known limitations

- The local stack issues no endpoint URL for a deployment, so the access token button stays disabled and the access token step of `deployment` fails
- A plain user of the local stack cannot create a session or a deployment: the stack registers its image with no permission, and the server answers `image_create_forbidden`. Flows that need one use the system admin's user console
- The plain user's create steps in `session-create` and `deployment` therefore fail. When the permission exists, add steps that terminate the session and delete the deployment they create
