# 0057 — Launcher route token removal from the URL

> Replaces the launcher-route rows of [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) section 1 and its section 4 "Launcher routes" bullet. The rest of ADR 0022 stays in force.

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `/edu-applauncher` and `/applauncher` remove the [sToken](0022-stoken-login-boundary-for-token-url-entry-points.md#glossary) from the URL after a successful login, as the generic login routes already do. The token no longer stays in the address bar or the browser history of the launcher tab.
- Each launcher route keeps the token it captured in React state, because `EduAppLauncher` sends it again to `eduApp.get_user_credential` when it creates a session.
- When the launcher document is loaded by a reload or by Back/Forward and the URL has no token, the route reads the token from the `sToken` cookie that `STokenLoginBoundary` already writes. It accepts the cookie only when the history entry carries a fingerprint of the same token, written when the token left that entry's URL. On an http page, where the browser does not store that cookie, the route keeps the token in the tab's `sessionStorage` instead.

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
  Route->>Route: history.state gets fingerprint(T)
  Route->>Launcher: sToken prop T
  Launcher->>Launcher: get_user_credential(T)
  Note over Route: the launch fails, the user reloads
  Route->>Route: URL has no token, navigation type is reload
  Route->>Route: readSTokenOnReload() returns T when fingerprint(stored token) matches history.state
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

- **Hook**: Both launcher routes call `useLauncherSToken()` in `react/src/hooks/useSToken.ts` instead of `useSToken()`. It returns the token and the `useSToken` setter.
- **Captured once**: The hook computes its token once, with `useState(() => urlSToken ?? readSTokenOnReload())`. The route passes that value to `STokenLoginBoundary` and `EduAppLauncherPage`. Clearing the URL does not change it.
- **History entry marker**: Once the hook holds a token and the URL has none, an effect in the hook writes `baiSTokenFingerprint` into `history.state` with `history.replaceState`, keeping the existing state fields. The value is a 32-bit FNV-1a hash of the token in hex, not the token. The router replaces `history.state` on every navigation, including the one that removes the token, so the effect also depends on `useLocation().key` and writes the marker again after each navigation.

### 3. A reloaded document reads the login cookie, or sessionStorage on http

- **Reader**: `readSTokenOnReload()` in `react/src/hooks/useSToken.ts` returns the stored token only when the document's `PerformanceNavigationTiming.type` is `reload` or `back_forward` and the fingerprint of that value equals `history.state.baiSTokenFingerprint`. It returns `null` otherwise.
- **Stored token**: On an https page it is the decoded value of the `sToken` cookie. A browser does not store a `Secure` cookie that an http page writes, except on localhost, so when `window.location.protocol` is `http:` an effect in `useLauncherSToken()` writes the token to `sessionStorage` under `backendaiwebui.launcher_stoken` once the URL no longer carries it, which is after a successful login. The reader takes the `sessionStorage` value first and the cookie otherwise. No other sToken route writes this key.
- **Other launches**: Every sToken login in the browser overwrites the single `sToken` cookie. A reload in a tab whose launch used another token finds a different fingerprint and gets `null`, so it never logs in or fetches credentials with another launch's token.
- **Entries without a token**: A history entry whose URL never carried a token has no marker, so a reload of it never reads the cookie.
- **URL wins**: A token in the URL is always used first. The cookie is read only when the URL has none.
- **First visit**: A document opened from a link (`navigate`) never reads the cookie, so a launcher URL without a token behaves as ADR 0022 section 1 describes.
- **Refresh button**: The launch error card's Refresh button calls `window.location.reload()`, so it takes the same path as the browser's reload.

## Rejected alternatives

- **Keep the token in the URL**: ADR 0022's rule. Its advantage is that every reload and every copied URL carries the token. It is rejected because the token stays in the launcher tab's address bar and history.
- **Memory only**: The route keeps the token in state and nothing else. Its advantage is that no reload can reuse it. It is rejected because a reload then creates the session without `eduApp.get_user_credential` and shows no error.
- **Put the token back into the URL before reloading**: The Refresh button writes the token into the URL and navigates. Its advantage is that it needs no cookie read. It is rejected because the browser's reload, `BAIErrorBoundary`'s reload and Back do not run it.
- **sessionStorage**: The route copies the token into `sessionStorage` for the tab. Its advantage is that it works where the browser blocks the cookie. It is rejected on https pages because it adds a second script-readable copy of a credential that the cookie already holds. On http pages there is no such cookie, so section 3 uses it there.
- **A cookie without `Secure` on http pages**: The launcher writes the login cookie again without `Secure`. Its advantage is one storage place for both protocols. It is rejected because it changes the cookie format of ADR 0022 section 5, while only the reloaded launcher in the same tab needs the token.

## Consequences

- **History exposure**: The launcher tab's address bar and history no longer carry the token after a successful login.
- **No new storage on https**: On an https page the token lives in the same cookie as before. A script that can read the cookie could already read the token. `history.state` holds only the 32-bit fingerprint.
- **One tab on http**: On an http page the token stays in the `sessionStorage` of the launcher tab until the tab closes or the user logs out, because the logout clears `sessionStorage`. The app opens with `noopener`, so its tab gets no copy.
- **Overwritten cookie**: When another launch has overwritten the cookie, a reload in the earlier tab has no token and behaves as a launcher URL without one.
- **Blocked cookie**: When the browser does not store the cookie, for example a launcher in a cross-site iframe with third-party cookies blocked, a reload has no token and behaves as a launcher URL without one.
- **Single-use tokens**: A reload sends the same token again, as it did when the token stayed in the URL. A token the issuer accepts only once fails on the reload either way.

## Sources

- #12025, decided 2026-12-21; #12222 (marker written after each navigation); #12227 (sessionStorage on http pages).
- Code: `react/src/routes.tsx` (the `/edu-applauncher` and `/applauncher` routes), `react/src/hooks/useSToken.ts`, `react/src/pages/EduAppLauncherPage/components/EduAppLauncher.tsx`.
- Related: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) (sToken login boundary).

## Glossary

| Term            | Meaning                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| navigation type | The navigation type is `PerformanceNavigationTiming.type`, which the browser sets to `navigate`, `reload` or `back_forward` for a document. |
