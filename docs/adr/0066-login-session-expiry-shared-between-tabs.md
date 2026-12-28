# 0066 — Login session expiry shared between tabs

## Summary

- The tabs of one login session show one expiry. `useLoginSessionExpiration` keeps it in the `localStorage` key `BackendAIWebUI.login.sessionExpiry` and hears about changes through the `storage` event.
- The record names the login session it belongs to. A tab takes over only a record of its own session.
- The webserver decides whether a session is over. When the countdown ends or the record disappears, a tab asks `/server/login-check` before it shows the expired page. It uses its own clock only when the webserver keeps not answering.

## Context

- **Expiry source**: `POST /server/extend-login-session` is the only request that reports when a login session ends, and it always extends the session. `POST /server/login-check` says whether the session is alive and changes nothing.
- **One expiry per tab**: Each tab kept the expiry in its own memory. A tab that did not know about an extension in another tab showed the expired page while the session was alive.
- **Several sessions in one browser**: `localStorage` is shared by every tab of the origin, but two tabs can hold different login sessions, because each tab's client sends the session id it holds in the `X-BackendAI-SessionID` header, and the webserver prefers that header to the cookie.

## Diagram

```mermaid
sequenceDiagram
  participant A as tab A
  participant Store as localStorage record
  participant B as tab B
  participant C as new tab C
  participant Web as webserver
  A->>Web: POST /server/extend-login-session
  Web-->>A: expires
  A->>Store: session fingerprint, expiresAt
  Store-->>B: storage event
  alt the record is of tab B's session
    B->>B: show the new expiresAt
  else the record is gone or of another session
    B->>Web: POST /server/login-check
    Web-->>B: authenticated true or false
  end
  C->>Store: read at page load
  Store-->>C: unexpired record of its session, no extend request
  Note over B: the countdown ends
  B->>Store: read again
  B->>Web: POST /server/login-check, every 5 seconds
  Web-->>B: authenticated false
  B->>B: show the expired page
```

## Decision

### 1. One hook owns the record

- **Owner**: Only `react/src/hooks/useLoginSessionExpiration.ts` reads and writes the key. Other code uses what the hook returns, calls `forgetSharedLoginSessionExpiry()`, or reads `isLoginSessionExpiredState`, as `BAIErrorBoundary` does.
- **Mount point**: Only `LoginSessionExtendButton` calls the hook, and `WebUIHeader` renders it only when `enableExtendLoginSession` is on. With the setting off, no tab reads, writes or checks the expiry.
- **Shape**: The value is `{ session, expiresAt }`. `expiresAt` is in epoch milliseconds. `session` is a djb2 hash of the session id, so the record is no second copy of an id that authenticates requests.
- **Key prefix**: The key starts with `BackendAIWebUI.login.`, so `useLogout` removes it with the other login keys.

### 2. The last answer of the webserver counts

- **Write**: A tab writes the record after every extend answer with a valid `expires`, also when the new expiry is earlier than the old one.
- **Read**: A tab that receives a `storage` event reads the current record instead of `event.newValue`, so all tabs end on the last write. It also reads the record when the hook mounts and when its countdown ends; an unexpired record found then restarts the countdown without a request.
- **Missing endpoint**: On 404 or 405 the hook returns `expiresAt: null`, and the header shows no countdown.
- **Failed write**: When `localStorage` is full, the tab removes the old record. When it is blocked, each tab counts on its own.

### 3. A page load extends only when it finds no record

- **Page load**: A tab that finds an unexpired record of its own session does not send an extend request. It sends one when there is no such record.
- **Sign-in**: `LoginView` calls `forgetSharedLoginSessionExpiry()` before a sign-in from the panel, so signing in to a session that is still alive extends it. Retry and the silent sign-in of a page load do not call it.

### 4. The webserver ends a session

| Answer to `/server/login-check`                 | What the tab does                                                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `authenticated: true`                           | It stays open. After the countdown it asks again every 5 seconds.                                             |
| `authenticated: false`                          | It shows the expired page.                                                                                    |
| No answer, or an answer without `authenticated` | It asks again after 5 seconds. After the countdown, three such checks in a row make it show the expired page. |

## Rejected alternatives

- **`BroadcastChannel`**: Tabs send the expiry to each other. Its advantage is that nothing is stored. It is rejected because a new tab has no value to start from and would extend the session to learn it.
- **A record without a session**: The record holds only the time. Its advantage is a simpler value. It is rejected because a tab of another login session would show an expiry that is not its own.
- **One key per session**: Each login session has its own key. Its advantage is that two live sessions never overwrite each other's record. It is rejected because nothing removes the key of a session that ended without a logout.
- **The local clock alone**: A tab ends when its clock passes the expiry. Its advantage is that it needs no request. It is rejected because a browser clock ahead of the webserver ends a live session.

## Consequences

- **Page loads**: Opening or reloading a tab no longer extends the session while an unexpired record of that session exists. A user who never presses the extend button is signed out at the time the header shows.
- **Two live sessions**: The sessions share one key, so a tab opened after the other session wrote the record extends its session on that page load, and its write replaces the other session's record.
- **Act-as tabs**: An act-as tab uses the login session of the super admin's tab, so it follows that session's expiry.
- **Clock difference**: The remaining time is wrong by the difference between the browser clock and the webserver clock, by the same amount in every tab.

## Sources

- #9044 and #9516, written 2026-12-24.
- Code: `react/src/hooks/useLoginSessionExpiration.ts`, `react/src/components/LoginSessionExtendButton.tsx`, `react/src/components/LoginView.tsx`, `react/src/hooks/useLogout.ts`.
- Related: [ADR 0057](0057-launcher-route-token-removal-from-the-url.md) (a fingerprint that ties a stored value to its owner).
