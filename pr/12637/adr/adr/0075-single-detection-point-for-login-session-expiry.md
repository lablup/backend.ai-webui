# 0075 — Single detection point for login session expiry

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `Client._wrapWithPromise` of `backend.ai-client` is the only code that decides from a response that the login session has [expired](#glossary) for the app as a whole. `BAIErrorBoundary` still reads the error of a failed query to draw its own expired screen.
- The client reports the expiry with a `document` event, and the screens only read the [expiry state](#glossary).
- The WebUI keeps the screen on view and shows one notice with a button that signs in again.

## Context

- **Partial detection**: `RelayEnvironment.ts` renames the error of a 401, and `BAIErrorBoundary` asks the user to sign in again only when a query fails.
- **Silent failures**: a 401 of a mutation, a REST request or a status poll changes nothing on screen.
- **Other 401s**: a wrong password and a disallowed client IP answer 401 too, so the status alone does not mean that a session expired.

## Diagram

```mermaid
flowchart LR
  client["Client._wrapWithPromise"] -- "backend-ai-login-session-expired event" --> notifier["LoginSessionExpiredNotifier"]
  notifier -- "isRequestSessionExpiredState = true" --> atoms["helper/loginSessionExpired.ts"]
  notifier -- "one notification" --> stack["notification stack"]
  countdown["LoginSessionExtendButton"] -- "countdown reading" --> atoms
  atoms -- "isLoginSessionExpiredState" --> screens["BAIErrorBoundary, LoginSessionExtendButton"]
```

## Decision

### 1. The client decides

A refused request reports an expiry when all of these hold.

| Condition      | Value                                              |
| -------------- | -------------------------------------------------- |
| Client         | `client.ready` is `true`, so the user is signed in |
| HTTP status    | 401                                                |
| `error_code`   | `auth_authenticate_unauthorized`                   |
| Server message | does not contain `is not allowed IP address`       |

- **Event**: the client dispatches `backend-ai-login-session-expired` on `document` and throws the same error as for any other refusal.
- **Retry**: the client does not retry a request that reported an expiry.
- **Logout**: `Client.logout()` and the logout flow of `useLogout` set `client.ready` to `false` before their requests, so a 401 during a logout is not an expiry.

### 2. Screens only watch the state

- **One listener**: `LoginSessionExpiredNotifier`, mounted beside `NotificationHost`, turns the event into the state and the notice. Other code does not read a 401 to turn on the state or show the notice.
- **Failed queries**: `BAIErrorBoundary` is the exception. It reads a 401 or an `AuthorizationError` of the error it caught and draws the expired screen, without turning on the state.
- **State**: `isRequestSessionExpiredState` stays `true` until the page reloads. The header countdown writes `isLoginSessionExpiredState`, which never clears the request's state.

### 3. One notice over the current screen

- **Notice**: the notifier upserts one notification with the key `login-session-expired`, without a close button and without a time limit.
- **Stacking**: the notification stack sits above the modal band, and ui-common leaves it usable while a modal is open, so a filled form stays behind the notice.
- **Current screen**: `LoginSessionExtendButton` does not throw when a request reported the expiry. A screen whose own query fails still shows the expired screen of `BAIErrorBoundary`.
- **Sign in again**: the button reloads the page, or opens `electronInitialHref` in Electron.

## Rejected alternatives

- **Detection in each caller**: `fetchFn` of Relay and each mutation handler could read the 401. It needs no event, and it is rejected because REST requests and new callers would be missed.
- **Status 401 alone**: the check would be one comparison. It is rejected because a wrong password and a disallowed client IP answer 401 too.
- **Redirect on expiry**: the app could reload at the first refusal without asking. It is rejected because the user would lose what a form holds.
- **Blocking dialog**: a dialog over the app cannot be missed. It is rejected because the user could not read or copy what the screen holds.

## Consequences

- **Coverage**: every request of a signed-in client that reads a JSON answer reports an expiry without code of its own.
- **Raw downloads**: a request with `rawFile` does not read the error body, so it reports nothing.
- **Outside the client**: a request sent with `fetch` reports nothing.
- **Sign-in elsewhere**: the notice stays after the user signs in again in another tab, until the page reloads.

## Sources

- #11969 — the work item.
- Decision date: 2026-12-30.
- Related: [ADR 0049](0049-error-boundary-fallback-policy.md), [ADR 0073](0073-folder-dependency-direction.md).

## Glossary

| Term         | Meaning                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------- |
| expired      | The manager no longer accepts the session cookie of a signed-in user.                           |
| expiry state | The atom `isLoginSessionExpiredState`, which is `true` once the session is known to have ended. |
