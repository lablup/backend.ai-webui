# 0075 — Single detection point for login session expiry

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- response를 보고 앱 전체의 login session이 [만료](#용어)됐는지 판정하는 code는 `backend.ai-client`의 `Client._wrapWithPromise` 하나다. `BAIErrorBoundary`는 전과 같이 실패한 query의 error를 읽어 자기 만료 화면을 그린다.
- client는 `document` event로 만료를 알리고, 화면은 [만료 상태](#용어)를 읽기만 한다.
- WebUI는 지금 화면을 그대로 두고, 다시 로그인하는 button이 있는 알림을 하나 보여 준다.

## Context

- **Partial detection**: `RelayEnvironment.ts`는 401의 error 이름만 바꾸고, `BAIErrorBoundary`는 query가 실패한 경우에만 다시 로그인하라고 안내한다.
- **Silent failures**: mutation, REST request, status poll의 401은 화면에 아무 변화를 만들지 않는다.
- **Other 401s**: 틀린 비밀번호와 허용하지 않은 client IP도 401로 답하므로, status만으로는 session 만료라고 할 수 없다.

## 설계도

```mermaid
flowchart LR
  client["Client._wrapWithPromise"] -- "backend-ai-login-session-expired event" --> notifier["LoginSessionExpiredNotifier"]
  notifier -- "isRequestSessionExpiredState = true" --> atoms["helper/loginSessionExpired.ts"]
  notifier -- "알림 하나" --> stack["notification stack"]
  countdown["LoginSessionExtendButton"] -- "countdown이 읽은 값" --> atoms
  atoms -- "isLoginSessionExpiredState" --> screens["BAIErrorBoundary, LoginSessionExtendButton"]
```

## Decision

### 1. The client decides

거부된 request는 다음 조건이 모두 맞으면 만료를 알린다.

| 조건           | 값                                                  |
| -------------- | --------------------------------------------------- |
| Client         | `client.ready`가 `true`다. 사용자가 로그인한 상태다 |
| HTTP status    | 401                                                 |
| `error_code`   | `auth_authenticate_unauthorized`                    |
| Server message | `is not allowed IP address`를 담고 있지 않다        |

- **Event**: client는 `document`에 `backend-ai-login-session-expired`를 dispatch하고, 다른 거부와 같은 error를 던진다.
- **Retry**: client는 만료를 알린 request를 다시 시도하지 않는다.
- **Logout**: `Client.logout()`과 `useLogout`의 logout 흐름은 request를 보내기 전에 `client.ready`를 `false`로 두므로, logout 중의 401은 만료가 아니다.

### 2. Screens only watch the state

- **One listener**: `NotificationHost` 옆에 mount되는 `LoginSessionExpiredNotifier`가 event를 상태와 알림으로 바꾼다. 다른 code는 401을 읽어 상태를 켜거나 알림을 띄우지 않는다.
- **Failed queries**: `BAIErrorBoundary`는 예외다. 잡은 error의 401이나 `AuthorizationError`를 읽어 만료 화면을 그리며, 상태는 켜지 않는다.
- **State**: `isRequestSessionExpiredState`는 page를 reload할 때까지 `true`다. header의 countdown은 `isLoginSessionExpiredState`에 쓰고, 이 쓰기는 request가 켠 상태를 끄지 않는다.

### 3. One notice over the current screen

- **Notice**: notifier는 key가 `login-session-expired`인 notification 하나를 close button과 시간 제한 없이 upsert한다.
- **Stacking**: notification stack은 modal band보다 위에 있고 ui-common은 modal이 열려 있어도 stack을 쓸 수 있게 두므로, 입력한 form은 알림 뒤에 그대로 남는다.
- **Current screen**: request가 만료를 알린 경우 `LoginSessionExtendButton`은 throw하지 않는다. 자기 query가 실패한 화면은 전과 같이 `BAIErrorBoundary`의 만료 화면을 보여 준다.
- **Sign in again**: button은 page를 reload하고, Electron에서는 `electronInitialHref`를 연다.

## 대안과 기각 사유

- **Detection in each caller**: Relay의 `fetchFn`과 각 mutation handler가 401을 읽을 수 있다. event가 필요 없지만, REST request와 새 caller가 빠지므로 기각한다.
- **Status 401 alone**: 검사가 비교 하나로 끝난다. 틀린 비밀번호와 허용하지 않은 client IP도 401로 답하므로 기각한다.
- **Redirect on expiry**: 앱이 첫 거부에서 묻지 않고 reload할 수 있다. 사용자가 form에 입력한 값을 잃으므로 기각한다.
- **Blocking dialog**: 앱을 덮는 dialog는 놓칠 수 없다. 사용자가 화면의 내용을 읽거나 복사할 수 없게 되므로 기각한다.

## Consequences

- **Coverage**: 로그인한 client의 request 가운데 JSON 답을 읽는 것은 모두 자기 code 없이 만료를 알린다.
- **Raw downloads**: `rawFile` request는 error body를 읽지 않으므로 아무것도 알리지 않는다.
- **Outside the client**: `fetch`로 직접 보낸 request는 아무것도 알리지 않는다.
- **Sign-in elsewhere**: 사용자가 다른 tab에서 다시 로그인해도 page를 reload할 때까지 알림은 남는다.

## 출처

- #11969 — 작업 항목.
- 결정일: 2026-12-30.
- 관련: [ADR 0049](0049-error-boundary-fallback-policy.ko.md), [ADR 0073](0073-folder-dependency-direction.ko.md).

## 용어

| Term         | Meaning                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| expired      | 로그인한 사용자의 session cookie를 manager가 더 이상 받지 않는 상태다.            |
| expiry state | atom `isLoginSessionExpiredState`다. session이 끝난 것을 알게 되면 `true`가 된다. |
