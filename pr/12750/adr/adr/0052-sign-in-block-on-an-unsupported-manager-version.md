# 0052 — Sign-in block on an unsupported manager version

> [ADR 0073](0073-folder-dependency-direction.md) section 7 replaces one part of the **Callers** item of Decision section 5: the `onManagerSupported` callback that `LoginView` receives decides whether it preloads, not its `waitForMainLayout` prop. The **Login routes without the shell** item of ADR 0048, which the **Replaced triggers** item keeps in force, has the same replacement. The rest of this ADR stays in force.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A webui branch supports the manager [lines](0011-manager-compatibility-policy-in-the-team-dev-catalog.md#glossary) from its [floor](0011-manager-compatibility-policy-in-the-team-dev-catalog.md#glossary) up ([ADR 0011](0011-manager-compatibility-policy-in-the-team-dev-catalog.md)), but nothing stopped a sign-in to a manager below the floor. The app opened and its screens failed one by one.
- `connectViaGQL` compares the manager version with `MIN_SUPPORTED_MANAGER_LINE` right after it reads the version. Below that line it logs the session out and throws `UnsupportedManagerVersionError`. The caller does not dispatch `backend-ai-connected`, and the login page shows a notice that offers no way to continue on that server.
- On `/`, the browser requests no module of the [authenticated shell](0048-login-page-bundle-without-the-authenticated-shell.md#glossary) or of its first page for such a manager: `preloadAfterSignIn` runs only after the check passes.
- `MIN_SUPPORTED_MANAGER_LINE` in `packages/backend.ai-client/src/manager-compat.ts` writes the floor line of the branch in code.
- The check compares lines only. It ignores patch and pre-release parts, and it lets through a version it cannot read a line from.
- **v2 manager**: The v2 Go manager has no version endpoint (`GET /` and `GET /api/v2/` answer 404). `Client.get_manager_version()` sends no request and leaves the version `null`, which the check passes, so the sign-in is never blocked by it and the notice stays unreachable until the v2 manager reports a version.
- **Out of scope**: the routes whose page loads before sign-in and imports `MainLayout.tsx` (`/interactive-login`, `/cli-login`, `/edu-applauncher`, `/applauncher`).

## Context

- **Removed fallbacks**: [ADR 0010](0010-component-level-manager-version-gates.md) removes the version gates and fallback branches at or below the floor. On a manager below the floor, GraphQL documents ask for fields that manager does not have, and each screen fails when it loads. ADR 0010 recorded this as **No login floor**.
- **Version after sign-in**: On a manager that has the endpoint, the manager answers `GET /` with its version only to an authenticated caller (lablup/backend.ai#16736, backported to the `26.9` and `26.4` lines). `Client.get_manager_version()` therefore runs after sign-in, and `connectViaGQL` (`react/src/helper/loginSessionAuth.ts`) awaits it on every sign-in path.
- **App gate**: The authenticated shell renders only below a component that calls `useSuspendedBackendaiClient()` (ADR 0048 section 1). That hook waits for the `backend-ai-connected` event, which `LoginView` and `STokenLoginBoundary` dispatch after `connectViaGQL` returns.
- **Early download**: ADR 0048 section 2 started the shell download at the first key in the credential form, before any server had answered.

## Diagram

```mermaid
sequenceDiagram
  participant U as LoginView or STokenLoginBoundary
  participant C as connectViaGQL
  participant M as Manager
  participant P as preloadAfterSignIn
  participant G as AfterSignIn gate
  U->>C: signed-in client, onManagerSupported
  C->>M: GET / through get_manager_version (a manager that has the endpoint)
  M-->>C: manager version
  alt line below MIN_SUPPORTED_MANAGER_LINE
    C->>M: POST /server/logout in session mode outside an act-as tab
    C-->>U: UnsupportedManagerVersionError
    U-->>U: notice with both versions, no backend-ai-connected
  else line at or above it, or no readable line
    opt caller passed onManagerSupported
      C->>P: onManagerSupported
      P-->>G: import MainLayout, route layouts, DashboardPage
    end
    C->>M: myUserV2 query
    C-->>U: endpoint history
    U->>G: backend-ai-connected
  end
```

## Decision

### 1. One constant holds the floor line of the branch

- **Constant**: `MIN_SUPPORTED_MANAGER_LINE` in `packages/backend.ai-client/src/manager-compat.ts` is a string of the form `X.Y`, and the package entry exports it. `manager-compat.test.ts` fails when the value has another form, because the check of section 2 passes every manager when it cannot read the constant.
- **Value**: The constant equals the branch's `min_manager_line` in the catalog policy (ADR 0011 section 1). When the policy says `main`, the constant is the line of the manager `main` version, which is the gate floor of ADR 0011 section 2.
- **Branch copies**: Each maintained branch carries its own value in its own copy of the file. The person who cuts a release branch sets the constant when adding that branch's policy entry.
- **Floor raise**: The person who raises the floor changes the constant in the deletion PR of ADR 0011 section 3.
- **Replaced items of ADR 0011**: This section replaces the **No number in this repository** item of Decision section 1 for this constant only, and it adopts the rejected alternative **Constant in code** without the lint rule that alternative describes. The consequences **Floor raise cost** and **Floor source** change with it: a floor raise edits this file, and a reader of the repository finds the floor in it. Every other document and file still points at the catalog and `pnpm run dev-env compat`.

### 2. The check compares release lines

- **Function**: `isSupportedManagerVersion(version: unknown, minLine: string = MIN_SUPPORTED_MANAGER_LINE): boolean` in the same file returns `false` only when it reads a line from both arguments and the version's line is below `minLine`.

| `version`                 | result for `minLine` `26.10` | reason                                                          |
| ------------------------- | ---------------------------- | --------------------------------------------------------------- |
| `26.10.3`                 | `true`                       | The line equals `minLine`.                                      |
| `26.10.0rc1`              | `true`                       | The function ignores the pre-release part.                      |
| `27.3.0`                  | `true`                       | The line is above `minLine`.                                    |
| `26.9.12`                 | `false`                      | The function compares `9` and `10` as numbers.                  |
| `main`, `''`, `undefined` | `true`                       | The value is not a string that starts with `<digits>.<digits>`. |

- **Compared components**: The function reads the first two numeric components, as `versionLine` in `scripts/dev-env-lib.mjs` does (**Version strings** in ADR 0011 section 2), and compares them as numbers. A pre-release of the floor line and a server built from backend.ai `main` therefore pass.
- **Unreadable version**: The function returns `true` for a version it cannot read a line from, so `connectViaGQL` stops only a manager whose line it knows.
- **No upper bound**: The function does not compare the version with the branch's [upper line](0011-manager-compatibility-policy-in-the-team-dev-catalog.md#glossary).
- **No PEP 440 order**: The function does not use `comparePEP440Versions` (`packages/backend.ai-client/src/pep440.ts`), which orders `X.Y.0rc1` below `X.Y.0`.

### 3. `connectViaGQL` stops the sign-in

- **Check point**: `connectViaGQL` runs the check on the value `client.get_manager_version()` returns, before the `myUserV2` query. Every sign-in path calls `connectViaGQL`.

| Sign-in path                      | Caller of `connectViaGQL`                               |
| --------------------------------- | ------------------------------------------------------- |
| Email and password                | `LoginView` `doGQLConnect`, from `connectUsingSession`  |
| A session that is already live    | `LoginView` `doGQLConnect`, from `connectUsingSession`  |
| API keypair                       | `LoginView` `doGQLConnect`, from `connectUsingAPI`      |
| An [sToken](#glossary) in the URL | `STokenLoginBoundary`, directly or through `tokenLogin` |

- **Memoised version**: `get_manager_version()` keeps the version on the client object. For a stored session, `LoginView` `startSessionProbe` starts that read before `connectViaGQL` runs, and `connectViaGQL` checks the same value without a second request.
- **Failed bootstrap of a live session**: When `probeLoginSession` (`react/src/helper/loginBootstrap.ts`) cannot read the user of a live session, it reads the manager version before it reports the failure. Below the floor, it logs the session out outside an act-as tab and throws `UnsupportedManagerVersionError`, so `LoginView` and `STokenLoginBoundary` show the notice instead of their retry dialog. A manager below the floor can fail that query because its schema lacks the fields.
- **Below the floor**: `connectViaGQL` puts the previous `globalThis.backendaiclient` back, calls `client.logout()`, and throws `UnsupportedManagerVersionError`, whose `managerVersion` and `minManagerLine` are strings.
- **Logout scope**: `connectViaGQL` calls `client.logout()` only when the client's `connectionMode` is `SESSION` and the tab is not an [act-as tab](#glossary), whose cookie the super admin's other tabs share. It ignores a logout request that fails. An API keypair sign-in has no session to log out.
- **Cancelled attempt**: An attempt that `isCancelled` reports as cancelled while the logout request is pending rejects with `LoginAttemptCancelledError`, as every other step of `connectViaGQL` does.
- **No connected event**: Neither caller dispatches `backend-ai-connected` for this error, so `useSuspendedBackendaiClient()` stays suspended and React renders nothing below it.
- **No bypass**: The notice has no "Use anyway" action, and no `config.toml` key or development override skips the check.
- **No stored result**: Nothing stores the result. After a reload, the next sign-in runs the check again; in an act-as tab, whose session stays live, the reload shows the notice again.
- **Replaced item of ADR 0010**: This section replaces the **No login floor** item of ADR 0010's Consequences for managers below the floor line.

### 4. The login page shows the notice

- **`LoginView`**: `doGQLConnect` catches the error, closes the [login panel](#glossary) and the waiting dialog that `block` opens, and opens a `BAIModal` that the user cannot close. Its title is `login.UnsupportedManagerVersion`, and its body is `login.UnsupportedManagerVersionDesc` with `version` and `minVersion`.
- **Change endpoint**: The modal's only action is `login.ChangeEndpoint`, and it renders only when the login panel uses the [endpoint step](#glossary). The action returns the panel to that step. When `config.toml` fixes the endpoint, the modal has no action.
- **`STokenLoginBoundary`**: The error becomes the `unsupported-manager` kind of `STokenLoginError`, with `managerVersion` and `minManagerLine`. The default error card shows the same two strings and neither the retry nor the copy button. A caller's `errorFallback` and `onError` receive the kind.

### 5. The shell download starts after the check

- **Callback**: `connectViaGQL` and `tokenLogin` take `onManagerSupported?: () => void` as their sixth parameter. `connectViaGQL` calls it once, after the check passes and before the `myUserV2` query, so the download runs beside that query.
- **Callers**: `LoginView` passes `preloadAfterSignIn` when its `waitForMainLayout` prop is true. `STokenGuard` in `routes.tsx` passes it through the `onManagerSupported` prop of `STokenLoginBoundary` when `preloadShell` is true. No other caller passes a callback.
- **Replaced triggers**: This section replaces the trigger table of ADR 0048 Decision section 2. The **Preload set**, **Login routes without the shell** and **Handoff** items of that section stay in force.
- **Rule for new code**: A module the login page loads calls `preloadAfterSignIn` only from `onManagerSupported`, and it imports a module of the preload set of ADR 0048 section 2 only there or below `useSuspendedBackendaiClient()`.
- **Check of the rule**: No lint rule checks it. `e2e/common/auth/login-error-messages.spec.ts` signs in to a mocked manager below the floor and fails when the page requests `MainLayout` or `DashboardPage`.

## Rejected alternatives

- **Block before sign-in**: The login page reads the version from the endpoint without credentials and shows the notice before the user types them. The advantage is that the user never signs in to a server the WebUI refuses. This alternative is rejected because a manager that has lablup/backend.ai#16736 does not tell an anonymous caller its version, and that change is backported down to the `26.4` line.
- **Layer over the opened app**: The sign-in completes, and a layer the user cannot close covers the app. The advantage is the smallest change. This alternative is rejected because the app's code downloads and runs under the layer, its queries fail against the old manager, and a user can remove the layer with the browser's developer tools.
- **Warning with "Use anyway"**: The notice lets the user continue, as [ADR 0038](0038-use-anyway-past-the-unsupported-browser-block.md) does for an unsupported browser. The advantage is that screens which still work stay reachable. This alternative is rejected because ADR 0010 removed the fallbacks, so nobody knows which screens work, and a mutation that fails halfway leaves state the user did not ask for.
- **Early download kept**: The triggers of ADR 0048 section 2 stay, and only the `backend-ai-connected` event is withheld. The advantage is that a sign-in keeps the download time that overlapped the typing. This alternative is rejected because the browser would download the shell from a server on which the shell must not run.
- **Floor read from the catalog at run time**: The WebUI fetches `min_manager_line` instead of holding a constant. The advantage is one place for the value. This alternative is rejected because the board that serves the catalog is reachable only inside the dev VPN (ADR 0011).
- **Full version comparison**: The check compares the whole version with `comparePEP440Versions`. The advantage is reuse of an existing function. This alternative is rejected because a pre-release or a `main` build of the floor line would compare below the line's release, and `connectViaGQL` would stop it.
- **Stop on an unreadable version**: `connectViaGQL` also stops a manager whose version has no readable line. The advantage is that every manager that signs in has a known line. This alternative is rejected because a proxy or a manager that changes the form of the string would stop every user's sign-in, and the notice has no bypass.

## Consequences

- **Unsupported deployments**: A user of a manager below the floor cannot use this branch of the WebUI. The administrator upgrades the manager or serves a WebUI branch whose floor covers it.
- **Sign-in before the notice**: The user sees the notice only after signing in, because the manager tells its version only then.
- **Later shell download**: The shell download starts after the sign-in request and the version read, not at the first key. On a cold cache the dashboard appears later than under ADR 0048 by the download time that used to overlap the typing. Nobody measured the difference.
- **Two places for the floor**: The catalog policy and the constant both hold the floor, and nothing checks that they agree.
- **Old patches pass**: A manager on a pre-release or an old patch of a supported line signs in. **Latest patch assumed** in ADR 0010 still applies to it: it can receive fields it cannot answer.
- **Dev servers below the floor**: From this branch, a developer cannot sign in to a catalog server that `pnpm run dev-env compat` reports as below the floor.
- **Pages loaded before sign-in**: On `/interactive-login`, `/cli-login`, `/edu-applauncher` and `/applauncher`, `routes.tsx` renders the lazy page beside the login view, and each page imports `CSSTokenVariables` from `MainLayout.tsx`. The browser requests those modules when the page opens, before any sign-in. After the notice, React renders nothing below `useSuspendedBackendaiClient()` on those routes either.
- **Service worker precache**: `index.html` registers `sw.js` on `load` when `globalThis.enableSW` is true, the browser is supported, the app is not Electron, and the hostname is neither `127.0.0.1` nor one that ends in `localhost`. Its Workbox precache then downloads the build's files into Cache Storage before any sign-in. The page runs none of the shell's files from that cache for a manager below the floor.

## Sources

- GitHub: #11879. The manager change that hides the version from anonymous callers is lablup/backend.ai#16736.
- Decision date: 2026-12-14.
- Related: [ADR 0010](0010-component-level-manager-version-gates.md), [ADR 0011](0011-manager-compatibility-policy-in-the-team-dev-catalog.md), [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md), [ADR 0038](0038-use-anyway-past-the-unsupported-browser-block.md), [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md).

## Glossary

| term          | meaning                                                                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| act-as tab    | An act-as tab is a browser tab in which a super admin uses the WebUI as another user (`react/src/helper/actAs.ts`). It sends the super admin's own login cookie, which that person's other tabs share.              |
| endpoint step | The endpoint step is the first step of the login panel, where the user types the server address. `LoginView` shows it when the app's own `config.toml` names no `api_endpoint` (`useElectronEndpointStep`, #10872). |
| login panel   | The login panel is the dialog `LoginView` renders for the credential form and the endpoint step (`LoginFormPanel`).                                                                                                 |
| sToken        | An sToken is a token in the URL query that `STokenLoginBoundary` exchanges for a session through `client.token_login` ([ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md)).                       |
