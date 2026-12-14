# 0048 — Login page bundle without the authenticated shell

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The login page's JavaScript does not include the [authenticated shell](#glossary). `MainLayout` and the route tree's layouts are `React.lazy` elements that render only below a component calling `useSuspendedBackendaiClient()`, and no module the login page loads imports them statically.
- `preloadAfterSignIn` (`react/src/preload.ts`) starts the shell download when a sign-in begins: a keystroke in the credential form, a submit, a silent re-login that finds a live session, or an sToken in the URL. The dashboard and the root openers follow only when the shell arrived within 300 ms.
- The WebUI Assistant, WebMCP global tools, the diagnostics runner, the notification drawer and the user-menu modals are lazy chunks of their own. The shell fetches each one when it renders it, when the browser is idle, or when the user opens it.
- Rolldown collects the login page's library modules into seven [initial chunk groups](#glossary) without `maxSize`, so the login page loads 24 chunks instead of 158.
- `scripts/bundle-budget.mjs` fails the `Bundle size` check when the login page's JavaScript exceeds 32 chunks, 2.8 MB raw or 0.88 MB gzip.
- **Out of scope**: the build target, the service worker, fonts and nginx compression (#11565).

## Context

- **One bundle for both pages**: Until this decision, `routes.tsx` imported `MainLayout` statically, so the login page fetched the shell, every layout and the code they import: 158 chunks, 2.88 MB raw, 0.94 MB gzip on `main` at `e9c0f88f7f`.
- **HTTP/1.1 deployments**: Many installations serve the WebUI over HTTP/1.1, where a browser opens six connections per origin, so the request count sets the login page's load time as much as the byte count does.
- **Automatic splitting**: Rolldown gives each distinct set of importers its own common chunk. With the shell removed, the login page still loaded 137 chunks.
- **The old budget**: `scripts/bundle-budget.mjs` measured raw bytes only, which did not change while the chunk count grew.

## Diagram

```mermaid
sequenceDiagram
  participant B as Browser
  participant L as LoginView
  participant P as preloadAfterSignIn
  participant G as AfterSignIn gate
  B->>L: index.html and 24 initial chunks
  L->>P: keystroke, submit, live session or sToken
  P-->>B: import MainLayout and route layouts, then DashboardPage if they arrived within 300 ms
  L->>G: backend.ai client ready
  G->>B: render MainLayoutLoader from the preloaded chunks
  B-->>L: main-layout-ready event, LoginView closes
  B-->>B: on render, idle or first open: Assistant, WebMCP tools, drawer, modals
```

## Decision

### 1. The login path imports no shell module statically

- **Lazy route elements**: `routes.tsx` renders the shell through `MainLayoutLoader`, and `ProjectScopeLayout`, `AdminScopeLayout`, `RouteAccessGuard`, and the `MenuRedirects` and `legacyRedirects` exports through `React.lazy`.
- **Gate invariant**: A lazy shell element renders only below a component that calls `useSuspendedBackendaiClient()`, so React does not start its import before the client is ready. `AfterSignIn` in `routes.tsx` is that component for `MainLayoutLoader`, `WebMCPGlobalTools` and the openers. The route layouts render through `MainLayout`'s `Outlet`, and `AutoDiagnosticsEffect` calls the hook itself.
- **Shell loader**: `preloadMainLayout` in `react/src/components/MainLayout/lazyMainLayout.ts` is one memoised `Promise.all` over `MainLayout` and the route tree's layouts, reset when an import fails. `MainLayoutLoader` renders `React.lazy(preloadMainLayout)`. When the import fails, it opens a dialog above the login backdrop whose one action reloads the page: the browser keeps a failed module fetch for the page's lifetime, so a retry in the same page cannot load the chunk again.
- **sToken boundary**: `STokenLoginBoundary` is lazy as well. It is not part of the shell: it renders before sign-in, only when the URL carries an sToken.
- **Rule for new code**: A module the login page loads (`index.tsx`, `DefaultProviders`, `LoginView` and what they import) does not import a shell module statically. Shared code goes into a module both may import, as `hooks/useUserSettingsModal.ts` and `hooks/diagnosticsBadgeSeverity.ts` do. The chunk budget of section 6 fails when a static import pulls the shell back in.
- **Shell report list**: `SHELL_ROOTS` in `scripts/bundle-budget.mjs` names the same modules as `preloadMainLayout`. A layout added to one is added to the other.

### 2. A sign-in starts the shell download

| Trigger                                     | Caller                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| Any key in the credential form              | `LoginView` `handleKeyDown`                                                   |
| Submit of email and password, or API keys   | `LoginView` `connectUsingSession`, `connectUsingAPI`                          |
| A silent re-login that finds a live session | `LoginView` `connectUsingSession`, after the probe or the bootstrap finds one |
| An sToken in the URL on `/`                 | `STokenGuard` with `preloadShell`                                             |

- **Preload order**: `preloadAfterSignIn` calls `preloadMainLayout()` first. When that resolves within 300 ms (`FAST_SHELL_LOAD_MS`), it imports `DashboardPage`, `FolderExplorerOpener`, `FolderInvitationResponseModalOpener` and `FileUploadManager`, the modules `routes.tsx` renders on `/` after sign-in. It ignores failures; `React.lazy` reports them when it renders.
- **Slow connections**: When the shell takes 300 ms or longer, nothing else is preloaded, and `importBesideShell` (`react/src/preload.ts`) holds the imports of the lazy modules `routes.tsx` renders beside the shell (the three openers, `WebMCPGlobalTools`, `AutoDiagnosticsRunner`, `UserSettingsModalOpener`) until `MainLayout` dispatches `main-layout-ready`. Over HTTP/1.1 a browser sends six requests at a time, so these chunks would otherwise queue ahead of the sign-in requests the splash waits for. A lazy module added beside the shell in `routes.tsx` is imported through `importBesideShell`.
- **Sign-in awaits no late chunk**: `connectViaGQL` and `loadConfigFromWebServer` (`react/src/helper/loginSessionAuth.ts`) import `accountUserSettingsSync` statically. A module they `await import()` belongs to the login page's initial set, because a chunk outside it is requested after the preloads and arrives last.
- **Login routes without the shell**: Every `LoginView` trigger runs only when its `waitForMainLayout` prop is true. `/interactive-login` and `/cli-login` pass `false` and never preload. A new login route that does not lead to the shell passes `false`.
- **Handoff**: `LoginView` stays mounted until `MainLayout` dispatches `main-layout-ready`, so the login form stays on screen while the shell downloads.

### 3. Optional features are chunks of their own

| Feature                        | Lazy in                    | Fetched                                    |
| ------------------------------ | -------------------------- | ------------------------------------------ |
| WebUI Assistant                | `MainLayout`               | when `MainLayout` renders it               |
| `WebMCPGlobalTools`            | `routes.tsx`               | after sign-in                              |
| `AutoDiagnosticsRunner`        | `AutoDiagnosticsEffect`    | after sign-in, for superadmins only        |
| Notification drawer            | `BAINotificationButton`    | when the browser is idle, or on first open |
| `UserSettingsModal`            | `lazyUserSettingsModal.ts` | when the user menu opens or is hovered     |
| `UserProfileSettingModal`      | `UserDropdownMenu`         | when the user menu opens or is hovered     |
| `DownloadModal`                | `UserDropdownMenu`         | on first open                              |
| `AdminViewSwitchTour`          | `UserDropdownMenu`         | mounted for superadmins only               |
| `BAIMultiStepNotificationItem` | `BAINotificationStackHost` | with the first multi-step notification     |

- **Preloaded chunks**: `lazyWithPreload` (`packages/backend.ai-ui/src/helper/lazyWithPreload.tsx`) pairs a `React.lazy` component with its `preload()`. A component mounted after the preload resolved renders the module directly, because through `React.lazy` it would suspend once more and wait out React's Suspense reveal throttle (about 300 ms).
- **Drawer preload**: `BAINotificationButton` fetches the drawer through `requestIdleCallback` with a 5 s timeout, or `setTimeout` of 2 s where the browser lacks it. Without the preload, a cold first open makes room for the drawer in the content area before the drawer can paint.

### 4. Boot modules the login page does not load

| Module                      | Change                                                                                    | File                                          |
| --------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `react-relay`               | resolves to `react-relay/hooks`, in Vite and in both Vitest configs                       | `react/vite.config.ts`                        |
| graphql-sse client          | created on the first subscription                                                         | `react/src/RelayEnvironment.ts`               |
| `smol-toml`                 | imported with the config fetch                                                            | `react/src/hooks/useWebUIConfig.ts`           |
| `i18next-http-backend`      | removed from `react/package.json`; a `fetch` backend with the same retry rule replaces it | `react/src/helper/i18nFetchBackend.ts`        |
| BUI English catalog         | loaded through BUI's lazy backend                                                         | `packages/backend.ai-ui/src/locale/index.ts`  |
| `LoginModeSegmentedControl` | lazy; it renders only when `change_signin_support` is on                                  | `react/src/components/LoginFormPanel.tsx`     |
| GraphQL transformer         | imported only for a document that matches `CLIENT_DIRECTIVE_PATTERN`                      | `react/src/helper/graphqlClientDirectives.ts` |

- **Directive list**: A client directive added to `graphql-transformer.ts` is added to `CLIENT_DIRECTIVE_PATTERN` too. `graphqlClientDirectives.test.ts` checks that every compiled operation in both `__generated__` directories that the pattern lets through parses to the same document unchanged.

### 5. Initial chunk groups without `maxSize`

| Group       | Packages                                                                                                                           | Priority |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `framework` | `react`, `react-dom`, `scheduler`                                                                                                  | 30       |
| `relay`     | `react-relay`, `relay-runtime`, `graphql`, `graphql-sse`, `fbjs`, `invariant`                                                      | 29       |
| `router`    | `react-router`, `react-router-dom`, `@remix-run`, `@tanstack`, `jotai`, `jotai-family`, `nuqs`                                     | 28       |
| `astryx`    | `@astryxdesign`, `@stylexjs`                                                                                                       | 27       |
| `i18n`      | `i18next`, `react-i18next`, `intl-messageformat`, `@formatjs`, `html-parse-stringify`                                              | 26       |
| `misc`      | `dayjs`, `crypto-es`, `smol-toml`, `uuid`, `classnames`, `copy-to-clipboard`, `toggle-selection`, `react-error-boundary`, `@babel` | 24       |
| `ui`        | `packages/backend.ai-ui`, `@lablup/ui-common`                                                                                      | 15       |

- **Group config**: `initialChunkGroups` in `react/vite.config.ts` is passed as `build.rolldownOptions.output.codeSplitting.groups`. Each of the seven groups carries `tags: ['$initial']`, so it takes only modules the entry loads statically. A listed package that the login page imports dynamically, such as `graphql-sse`, stays in a lazy chunk.
- **Placement**: The table lists what each group matches, not where every module ends up. A group also takes the dependencies of the modules it matches, and priority only sets the order in which groups take modules, so a shared package can land in the first group that reaches it. Measured at this decision: `lodash-es` is split between `ui-*.js` and `lodash-*.js`, `lucide-react` between `icons-*.js`, `astryx-*.js` and `ui-*.js`, `@formatjs` and `intl-messageformat` are in `astryx-*.js`, and `@babel/runtime` is in `relay-*.js`. This is acceptable because every one of these chunks is initial: the login page loads each package once, in the same 24 requests, whichever group holds it.
- **New boot dependency**: A package the login page imports statically joins the group of its kind. A package that matches no group stays in an automatic chunk and adds to the chunk count.
- **No `maxSize`**: A group is one chunk however large. The 5 MiB per-chunk precache limit that `bundle-budget.mjs` enforces is its ceiling.
- **No group for `react/src`**: The app's own modules stay in Rolldown's automatic chunks.
- **lodash and icons**: `lodash-es` and `lucide-react` have untagged groups at priority 1, because `codeSplitting` replaces `manualChunks`. They take what no initial group took first, so neither chunk holds the whole package.
- **StyleX**: StyleX output is unlayered, so it stays after the app's unlayered CSS. `react/src/index.tsx` imports `stylex-output.css`, which gives the entry chunk its own sheet (`assets/index-*.css`); `index.html` links it after every other eager sheet, and `cssInjectionTarget` names it. `scripts/check-stylex-sheet.sh` checks on a production build that exactly one stylesheet holds the StyleX output and that it is the last one `index.html` links; the `bundle-size` workflow runs it on every PR that builds the app, and `scripts/verify.sh` runs it when a local build is present.

### 6. The login-page budget is the guardrail

| Budget         | Limit   | Measured 2026-12-02 |
| -------------- | ------- | ------------------- |
| Initial chunks | 32      | 24                  |
| Raw bytes      | 2.8 MB  | 2.18 MB             |
| Gzip bytes     | 0.88 MB | 0.68 MB             |

- **Measured set**: `scripts/bundle-budget.mjs` takes the module script in `index.html`, every chunk it imports statically, and every `modulepreload` link. The `Login-page budget` step of `.github/workflows/bundle-size.yml` runs it on every PR.
- **Gzip, not brotli**: Browsers send `Accept-Encoding: br` only over HTTPS, so gzip is what an HTTP deployment sends. The script measures it at level 6, zlib's default and the usual level for compressing on the fly (the nginx configuration in #11569 sets it), so the budget reflects what such a deployment transfers; level 9 would understate it. It reports brotli at quality 11 beside it without a budget.
- **Shell report**: The script prints the shell's chunks beyond the login set and does not budget them.
- **Raising a budget**: A PR that raises one shows a chunk report (`VITE_CHUNK_REPORT=<file> vite build`) that explains the growth.

## Rejected alternatives

- **Preloading the shell when the login page is idle**: The shell would be cached before most sign-ins. It is rejected because every visitor, signed in or not, would download the shell, which is the cost this decision removes.
- **`maxSize` on the groups**: It would cap each chunk's size. It is rejected because every split measured on the prototype ran modules out of order at runtime, and `strictExecutionOrder`, which fixed the order, grew the initial set.
- **An `app` group for `react/src`**: It would collect the app's own login-page modules into one chunk. It is rejected because Rolldown decides `$initial` before tree-shaking, so a type-only import pulled `zod` and the AI SDK into the login page.
- **A second build pass listing icons and lodash functions**: It would put only the used icons and functions into the initial set. It is rejected because it needs the build to run twice and a generated list kept in step, for the 60 KB of `icons-*.js`.
- **A service worker that precaches only the shell**: It would make a second visit fast. It is rejected because on a slow-4G link the sign-in measured 4.4 s from click to layout with it and 4.7 s without, inside the run-to-run spread.
- **Replacing dnd-kit**: It would drop a dependency. It is rejected because dnd-kit is not in the login page's initial set.

## Consequences

- **Login page**: The cold load sends 49 requests instead of 361 (40 instead of 180 before `load`) and 780 KB brotli instead of 1,738 KB.
- **Lighthouse**: Over five runs each, the mobile median score is 63 instead of 57, with LCP 7.0 s instead of 14.1 s. The desktop median is 97 instead of 80, with LCP 1.05 s instead of 2.03 s. Mobile TBT rises from 0 to about 100 ms, because each large chunk runs as one longer task.
- **Sign-in**: The shell's 42 chunks, 0.33 MB raw, download after the sign-in starts. When a password manager fills the form and submits it at once, the dashboard appears later than on `main`, which had fetched the shell with the login page.
- **Splash on a signed-in reload**: Measured on 2026-12-14 with a cold cache and Chrome's Slow 4G profile, the splash closes after 15.4 s instead of 33.6 s over HTTP/1.1 and after 10.4 s instead of 14.3 s over HTTP/2 (medians of three runs). Without throttling it closes after 0.83 s, as before (0.84 s), and the first page's content appears when it did before (1.18 s, 1.22 s before; medians of 15 runs).
- **First opens**: The user settings modal and the profile modal load when the user menu opens; measured on staging, a first open paints 55–180 ms after the click, as on `main`.
- **Lazy code in the `ui` group**: The `ui` group's `$initial` set brings about 18 KB of BUI hooks that only lazy pages use, because they share BUI's hooks barrel.

## Sources

- #11566 — the work item; prototypes and measurements on `main` at `e9c0f88f7f`, 2026-12-02.
- #11877 — the preload order, `importBesideShell` and the static sign-in import; measurements on `main` at `0109663228`, 2026-12-14.
- Decision date: 2026-12-02.
- Related: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md), [ADR 0037](0037-supported-browser-range-and-load-block.md).

## Glossary

| Term                | Meaning                                                                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| authenticated shell | `MainLayout` with the header, the sidebar and the route tree's layouts (`ProjectScopeLayout`, `AdminScopeLayout`, `RouteAccessGuard`): what every signed-in page renders around its content. |
| initial chunk group | A Rolldown `codeSplitting` group tagged `$initial`: one output chunk that holds the modules of its packages that the entry loads statically.                                                 |
