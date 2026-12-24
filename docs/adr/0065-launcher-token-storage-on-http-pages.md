# 0065 — Launcher token storage on http pages

> Replaces, for http pages only, where [ADR 0057](0057-launcher-route-token-removal-from-the-url.md) section 3 reads the token and its rejection of `sessionStorage`. The rest of ADR 0057 stays in force.

## Summary

- On an http page, `/edu-applauncher` and `/applauncher` keep the [sToken](0022-stoken-login-boundary-for-token-url-entry-points.md#glossary) in the tab's `sessionStorage` after a successful login, so a reloaded launcher can read it back.
- After a successful sToken login on an http page, the route records a fingerprint of the token in `localStorage`. A tab uses its copy only while that fingerprint matches, so a logout, a login with a password or an API key, or another sToken login in any tab ends the copy.
- https pages do not change. They read the login cookie, as ADR 0057 decides.

## Context

- **Missing cookie**: ADR 0057 reads the token from the cookie that the boundary writes with `Secure`. A browser does not store a `Secure` cookie that an http page writes, except on localhost. A launcher reloaded on an http page therefore has no token, and it creates the session without `eduApp.get_user_credential`.
- **Reason of the rejection**: ADR 0057 rejected `sessionStorage` because it adds a second script-readable copy of a credential that the cookie already holds. On an http page the cookie holds nothing, so that reason does not apply there.

## Diagram

```mermaid
sequenceDiagram
  participant Boundary as STokenLoginBoundary
  participant Route as launcher route on http
  participant Tab as sessionStorage of the tab
  participant Shared as localStorage of all tabs
  Boundary-->>Route: onSuccess(client)
  Route->>Shared: fingerprint(T)
  Route->>Route: clearSToken(null) removes T from the URL
  Route->>Tab: T
  Note over Route: the user reloads
  Route->>Tab: read T
  Route->>Shared: read the last login fingerprint
  Route->>Route: use T when both fingerprints match T
```

## Decision

### 1. The launcher keeps a copy in the tab

- **Writer**: An effect in `useLauncherSToken()` (`react/src/hooks/useSToken.ts`) writes the token to `sessionStorage` under `backendaiwebui.launcher_stoken` once the URL no longer carries it, which is after a successful login.
- **http only**: The effect writes only when `window.location.protocol` is `http:` and the `sToken` cookie does not hold the same token. The second condition leaves localhost with the cookie alone.
- **Failed write**: When the browser refuses a write, for example because the storage is full, the login continues and a later reload has no token. The same holds for the fingerprint in section 2.
- **Launcher routes only**: The other routes that accept an sToken never read it back, so they store no copy.

### 2. All tabs share the fingerprint of the last sToken login

- **Writer**: Every route that mounts `STokenLoginBoundary` calls `persistPostLoginState(client, sToken)` (`react/src/helper/loginSessionAuth.ts`) in its `onSuccess`, and that function calls `recordSTokenLogin(sToken)`. On an http page `recordSTokenLogin` writes the token's fingerprint, the one ADR 0057 section 2 defines, to `localStorage` under `backendaiwebui.login.stoken_fingerprint`.
- **Logout**: `clearLoginStorage()` in `react/src/hooks/useLogout.ts` removes every `backendaiwebui.login.*` key, so a logout in one tab removes the fingerprint for all tabs. The login screen's own logout calls `forgetSTokenLogin()` (ADR 0057 section 3).
- **Login with a password or an API key**: `forgetSTokenLogin()`, which `LoginView` calls after the login succeeds (ADR 0057 section 3), removes the fingerprint and the copy of its own tab as well.

### 3. The reader checks both fingerprints

- **Reader**: `readSTokenOnReload()` replaces `readSTokenCookieOnReload()`. It takes the copy when its fingerprint equals the shared one, and the login cookie otherwise.
- **Conditions of ADR 0057**: The navigation type and the history entry marker decide, as before, whether the page uses the stored token.

## Rejected alternatives

- **No storage on http**: The launcher keeps ADR 0057 as it is. Its advantage is that nothing new holds the token. It is rejected because a reload on an http page then creates the session without `eduApp.get_user_credential`.
- **A cookie without `Secure`**: The launcher writes the login cookie again without `Secure`. Its advantage is that both protocols use one storage place. It is rejected because it changes the cookie format of ADR 0022 section 5, while only the reloaded launcher in the same tab needs the token.
- **`localStorage` for the token**: The launcher keeps the token itself in `localStorage`. Its advantage is that one logout removes it for all tabs without a fingerprint. It is rejected because `localStorage` then keeps the token until a logout, and every tab of the origin can read it.

## Consequences

- **Reload on http**: A reload or Back/Forward of a launcher on an http page keeps the token, as on https.
- **Lifetime**: The copy lasts as long as the tab's `sessionStorage`, or until the user logs out or logs in with a password or an API key in that tab. After either in another tab the copy stays in `sessionStorage`, but the reader ignores it.
- **App tab**: The launcher opens the app with `noopener`, so the app's tab gets no copy.
- **Fingerprint in `localStorage`**: The fingerprint is a 32-bit hash. It stays after the browser closes and until the next logout, login with a password or an API key, or sToken login.

## Sources

- #12227, decided 2026-12-24.
- Code: `react/src/hooks/useSToken.ts`, `react/src/helper/loginSessionAuth.ts`, `react/src/routes.tsx`, `react/src/hooks/useLogout.ts`.
- Related: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.md) (sToken login boundary), [ADR 0057](0057-launcher-route-token-removal-from-the-url.md) (launcher route token removal).
