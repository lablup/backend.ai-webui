# 0057 — Launcher route token removal from the URL

> Replaces the launcher-route rows of [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) section 1 and its section 4 "Launcher routes" bullet. The rest of ADR 0022 stays in force.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `/edu-applauncher` and `/applauncher` remove the [sToken](0022-stoken-login-boundary-for-token-url-entry-points.md#glossary) from the URL after a successful login, as the generic login routes already do. The token no longer stays in the address bar or the browser history of the launcher tab.
- Each launcher route keeps the token it captured in React state, because `EduAppLauncher` sends it again to `eduApp.get_user_credential` when it creates a session.
- When the launcher document is loaded by a reload or by Back/Forward and the URL has no token, the route reads the token from the `sToken` cookie that `STokenLoginBoundary` already writes. No new place stores the token.

## Context

- **Launch flow**: An LMS sends the user to `/edu-applauncher?sToken=…&app=…`. The route logs in through `STokenLoginBoundary`, and `EduAppLauncher` creates or reuses a session, calls `eduApp.get_user_credential(sToken)` when it creates one, and opens the app in a new tab with `window.open(url, '_blank', 'noopener,noreferrer')`. The launcher tab stays open on the launcher URL.
- **Exposure under ADR 0022**: ADR 0022 kept the token in the launcher URL so the launch step could send it again. The token then stayed in the address bar and the history entry of the launcher tab, which is the place where a copied or shared URL, a history sync, or a screen share exposes it.
- **Retry needs the token**: When a launch fails, the error card asks the user to refresh, and `BAIErrorBoundary` offers "Reload the page". A reloaded document reads its token only from the URL. Without a token, `EduAppLauncher` creates the session without `eduApp.get_user_credential` and shows no error, or the boundary shows the `missing-token` card when the browser has no session.
- **Existing cookie**: ADR 0022 section 5 has the boundary write `sToken=<encodeURIComponent(sToken)>; path=/; Secure; SameSite=Lax` before login and never delete it. Script can read it, because script writes it.

## Diagram

```mermaid
sequenceDiagram
  participant LMS
  participant Route as launcher route
  participant Boundary as STokenLoginBoundary
  participant Launcher as EduAppLauncher
  LMS->>Route: open /edu-applauncher?sToken=T
  Route->>Route: useState keeps T
  Route->>Boundary: sToken prop T
  Boundary->>Boundary: document.cookie sToken=T
  Boundary-->>Route: onSuccess(client)
  Route->>Route: clearSToken(null) removes T from the URL
  Route->>Launcher: sToken prop T
  Launcher->>Launcher: get_user_credential(T)
  Note over Route: the launch fails, the user reloads
  Route->>Route: URL has no token, navigation type is reload
  Route->>Route: readSTokenCookieOnReload() returns T
  Route->>Boundary: sToken prop T
```

## Decision

### 1. The launcher routes clear the token after login

- **Success callback**: The `onSuccess` of both launcher routes in `react/src/routes.tsx` calls `persistPostLoginState(client)` and then `clearSToken(null)` from `useSToken()`.
- **Failure keeps the URL**: The routes clear the token only on success. While the boundary is pending or shows an error, the token stays in the URL, as on the generic routes.

| Route              | Token in the URL after success |
| ------------------ | ------------------------------ |
| `/edu-applauncher` | removed                        |
| `/applauncher`     | removed                        |

### 2. The route holds the captured token

- **Captured once**: Each launcher route computes its token once, with `useState(() => urlSToken ?? readSTokenCookieOnReload())`, and passes that value to `STokenLoginBoundary` and `EduAppLauncherPage`. Clearing the URL does not change it.

### 3. A reloaded document reads the login cookie

- **Reader**: `readSTokenCookieOnReload()` in `react/src/hooks/useSToken.ts` returns the decoded value of the `sToken` cookie when the document's `PerformanceNavigationTiming.type` is `reload` or `back_forward`, and `null` otherwise.
- **URL wins**: A token in the URL is always used first. The cookie is read only when the URL has none.
- **First visit**: A document opened from a link (`navigate`) never reads the cookie, so a launcher URL without a token behaves as ADR 0022 section 1 describes.
- **Refresh button**: The launch error card's Refresh button calls `window.location.reload()`, so it takes the same path as the browser's reload.

## Rejected alternatives

- **Keep the token in the URL**: ADR 0022's rule. Its advantage is that every reload and every copied URL carries the token. It is rejected because the token stays in the launcher tab's address bar and history.
- **Memory only**: The route keeps the token in state and nothing else. Its advantage is that no reload can reuse it. It is rejected because a reload then creates the session without `eduApp.get_user_credential` and shows no error.
- **Put the token back into the URL before reloading**: The Refresh button writes the token into the URL and navigates. Its advantage is that it needs no cookie read. It is rejected because the browser's reload, `BAIErrorBoundary`'s reload and Back do not run it.
- **sessionStorage**: The route copies the token into `sessionStorage` for the tab. Its advantage is that it works where the browser blocks the cookie. It is rejected because it adds a second script-readable copy of a credential that the cookie already holds.

## Consequences

- **History exposure**: The launcher tab's address bar and history no longer carry the token after a successful login.
- **No new storage**: The token lives in the same cookie as before. A script that can read the cookie could already read the token.
- **Blocked cookie**: When the browser does not store the cookie, for example a launcher in a cross-site iframe with third-party cookies blocked, a reload has no token and behaves as a launcher URL without one.
- **Single-use tokens**: A reload sends the same token again, as it did when the token stayed in the URL. A token the issuer accepts only once fails on the reload either way.

## Sources

- #12025, decided 2026-12-21.
- Code: `react/src/routes.tsx` (the `/edu-applauncher` and `/applauncher` routes), `react/src/hooks/useSToken.ts`, `react/src/pages/EduAppLauncherPage/components/EduAppLauncher.tsx`.
- Related: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) (sToken login boundary).

## Glossary

| Term            | Meaning                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| navigation type | The navigation type is `PerformanceNavigationTiming.type`, which the browser sets to `navigate`, `reload` or `back_forward` for a document. |
