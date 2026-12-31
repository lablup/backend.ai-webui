# 0069 — Route code preloading

> This ADR changes the **Preload set** item of section 2 of [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md): after sign-in the shell loads the page the URL asks for, and `DashboardPage` only when the URL is the dashboard or redirects to it.

## Summary

- A page in the menu declares how to download its code in the `preload` field of its route's `handle` in `react/src/routes.tsx`. The page component and its `preload` come from one `lazyWithPreload` call.
- `preloadOnLinkIntent` starts the download when the pointer enters an in-app link or the link takes focus. `BAIMenu` downloads the pages of the visible menu one at a time while the browser is idle.
- A preload downloads code only. It never sends a request to the manager.

## Context

- **Download after the click**: Every page is a chunk of its own. With `React.lazy` the browser asks for the chunk when the router renders the page, which is after the click.
- **Reveal delay**: React 19 keeps a fallback that is on screen for about 300 ms before it reveals the content. A page whose chunk arrives in 70 ms still shows its skeleton for about 300 ms, and a page that loads its query in an effect sends the request only after that.
- **Existing helper**: `lazyWithPreload` in `packages/backend.ai-ui/src/helper/lazyWithPreload.tsx` renders a module whose preload has finished without suspending, so no fallback appears and the reveal delay does not apply.

## Diagram

```mermaid
flowchart LR
  menu["BAIMenu<br/>effect after mount"] -- "menu paths, when idle" --> helper["routePreload.ts"]
  link["preloadOnLinkIntent<br/>pointer enters a link, focus"] -- "link target" --> helper
  signin["preloadAfterSignIn"] -- "current URL" --> helper
  routes["routes.tsx"] -- "route table, set once by App" --> helper
  helper -- "handle.preload()" --> chunk["page chunk"]
  chunk -- "module already loaded" --> page["page renders without a fallback"]
```

## Decision

### 1. The route declares the preload

- **Declaration**: A route that renders a menu page creates the page with `const [Page, preloadPage] = lazyWithPreload(() => import('…'))` and sets `preload: preloadPage` in its `handle`. A route that renders several lazy components at once preloads all of them with `Promise.all`.
- **New pages**: A new menu page declares a `preload`. A route no in-app link leads to keeps `React.lazy`.
- **Redirects to the dashboard**: A route that redirects to the dashboard, such as `/dashboard`, declares the dashboard's `preload`. So does `/`, although it sends a superadmin to the admin pages. The redirects from other old flat URLs, such as `/session`, declare none, so signing in there preloads no page.
- **Search index**: `react/scripts/build-search-index.mjs` reads both `React.lazy` and the `lazyWithPreload` pair, so the page stays in the search palette.

### 2. What starts a preload

| Trigger                                                | Caller                                         | Pages                                          |
| ------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------- |
| Pointer enters an in-app link, or it takes focus       | `preloadOnLinkIntent`, which `MainLayout` runs | the link's target                              |
| The browser is idle, 3 s or more after the menu mounts | `BAIMenu` through `preloadRoutesWhenIdle`      | the pages of the menu on screen, one at a time |
| A sign-in passes the manager version check             | `preloadAfterSignIn`                           | the page the URL asks for                      |

- **Menu on screen**: The menu lists only pages the user's role can open, so the idle preload never downloads a page the user cannot reach.
- **Slow connection**: The idle preload stops before the next page when `navigator.connection` reports `saveData` or an `effectiveType` other than `4g`. A browser without that API counts as fast.
- **Large pages**: A route with `skipIdlePreload: true` in its `handle` is left out of the idle preload. The chat page has it.
- **Every link component**: `preloadOnLinkIntent` listens on the document, so `WebUILink`, `BAILink` and any other `<a href>` to a route are covered, and a new link component needs no code for it.
- **Failure**: In older Chromium versions, and in some cases in WebKit, a failed download stays failed until the page is reloaded ([ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md)). No preload therefore starts while the browser is offline, and the idle preload stops at its first failure. A page whose preload failed is downloaded again when it is opened, unless the browser kept the failure. Without a successful download it shows its error boundary with the reload button, as a page whose download fails after the click does.

### 3. Code only

- **No data**: A `preload` contains `import()` calls and nothing else. Hovering a menu item adds no request to the manager.

## Rejected alternatives

- **Router transitions**: React Router can keep the old page on screen until the new one is ready. Rejected, because #11550 turned them off after pending button actions held the router's update back.
- **A `<link rel="modulepreload">` per page**: The browser would download the chunk without running it. Rejected, because the page would still suspend on its first render and wait out the reveal delay.
- **No `modulepreload` links for lazy chunks**: WebKit would have no failed link to keep ([ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md)). Rejected, because the links `index.html` itself carries would still fail this way, and it changes how every browser loads every lazy chunk. Speed was not the reason: in WebKit the first load was faster without the links (opening the dashboard signed in 10664 → 9976 ms, `/data` 5873 → 5305 ms; median of 5 runs, HTTP/1.1, 50 ms added delay, empty cache).
- **One chunk for all pages**: No page would wait for its code. Rejected, because the first load would grow by every page the user never opens.
- **The service worker's precache alone**: It holds the chunks after the first visit. Rejected, because a component behind `React.lazy` suspends even when its chunk comes from a cache, and because HTTP deployments have no service worker.
- **A new document for a page whose preload failed**: A click on its link would leave the router and load the chunk again. Rejected, because it stops links that act as buttons on that page, ends uploads that are still running, lets the auto-logout check end the session, and opens a file that does not exist in the desktop app.

## Consequences

- Opening a menu page that was hovered or preloaded shows no fallback for its code. The page still shows its own fallback while its first query is in flight.
- A user who stays on one page for a while downloads the code of the other menu pages.
- The route table is the one place that says which pages preload, so a page left out of it still works and only opens slower.

## Sources

- #12258 — the issue, with the measurement that led to this decision.
- #11550 — why the router runs with `useTransitions={false}`.
- Decided 2026-12-24.

Related: [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md) (`lazyWithPreload` and the sign-in preload), [ADR 0051](0051-suspense-boundary-placed-by-the-caller.md) (the route table places each page's boundary), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (loading a query in the click)
