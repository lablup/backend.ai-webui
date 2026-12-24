# 0066 — Login session expiry shared between tabs

## Summary

- 같은 login session을 쓰는 탭들은 만료 시각 하나를 함께 보여준다. `useLoginSessionExpiration`이 그 시각을 `localStorage` key `BackendAIWebUI.login.sessionExpiry`에 두고, `storage` event로 변경을 전달받는다.
- 기록에는 그 기록이 어느 login session의 것인지가 들어 있다. 탭은 자기 session의 기록만 받아들인다.
- session이 끝났는지는 webserver가 판단한다. countdown이 끝나거나 기록이 사라지면, 탭은 만료 화면을 보여주기 전에 `/server/login-check`로 묻는다. webserver가 계속 답하지 않을 때만 자기 시계로 판단한다.

## Context

- **Expiry source**: login session이 언제 끝나는지 알려주는 요청은 `POST /server/extend-login-session`뿐이고, 이 요청은 항상 session을 연장한다. `POST /server/login-check`는 session이 살아 있는지만 답하고 아무것도 바꾸지 않는다.
- **One expiry per tab**: 각 탭이 만료 시각을 자기 메모리에만 두고 있었다. 다른 탭에서 연장한 사실을 모르는 탭은 session이 살아 있는데도 만료 화면을 보여주었다.
- **Several sessions in one browser**: `localStorage`는 같은 origin의 모든 탭이 함께 쓰지만, 두 탭이 서로 다른 login session을 가질 수 있다. 각 탭의 client가 자기가 가진 session id를 `X-BackendAI-SessionID` header로 보내고, webserver는 cookie보다 이 header를 먼저 쓰기 때문이다.

## 설계도

```mermaid
sequenceDiagram
  participant A as 탭 A
  participant Store as localStorage 기록
  participant B as 탭 B
  participant C as 새 탭 C
  participant Web as webserver
  A->>Web: POST /server/extend-login-session
  Web-->>A: expires
  A->>Store: session fingerprint, expiresAt
  Store-->>B: storage event
  alt 탭 B의 session 기록일 때
    B->>B: 새 expiresAt을 표시
  else 기록이 없거나 다른 session의 것일 때
    B->>Web: POST /server/login-check
    Web-->>B: authenticated true 또는 false
  end
  C->>Store: page를 열 때 읽음
  Store-->>C: 자기 session의 만료되지 않은 기록, 연장 요청 없음
  Note over B: countdown이 끝난다
  B->>Store: 다시 읽음
  B->>Web: POST /server/login-check, 5초마다
  Web-->>B: authenticated false
  B->>B: 만료 화면을 표시
```

## Decision

### 1. hook 하나가 기록을 소유한다

- **Owner**: `react/src/hooks/useLoginSessionExpiration.ts`만 이 key를 읽고 쓴다. 다른 코드는 hook이 반환하는 값을 쓰거나, `forgetSharedLoginSessionExpiry()`를 호출하거나, `BAIErrorBoundary`처럼 `isLoginSessionExpiredState`를 읽는다.
- **Mount point**: `LoginSessionExtendButton`만 이 hook을 호출하고, `WebUIHeader`는 `enableExtendLoginSession`이 켜져 있을 때만 이 버튼을 그린다. 설정이 꺼져 있으면 어떤 탭도 만료 시각을 읽거나 쓰거나 확인하지 않는다.
- **Shape**: 값은 `{ session, expiresAt }`이다. `expiresAt`은 epoch 밀리초다. `session`은 session id의 djb2 hash이므로, 이 기록은 요청을 인증하는 id의 두 번째 사본이 아니다.
- **Key prefix**: key가 `BackendAIWebUI.login.`으로 시작하므로 `useLogout`이 다른 login key와 함께 지운다.

### 2. webserver의 마지막 답을 따른다

- **Write**: 탭은 유효한 `expires`가 든 연장 답을 받을 때마다 기록을 쓴다. 새 만료 시각이 이전보다 이를 때도 쓴다.
- **Read**: `storage` event를 받은 탭은 `event.newValue`가 아니라 현재 기록을 읽는다. 그래서 모든 탭이 마지막에 쓰인 값에 이른다. hook이 mount될 때와 countdown이 끝날 때도 기록을 읽는다. 이때 만료되지 않은 기록이 있으면 요청 없이 countdown을 다시 시작한다.
- **Missing endpoint**: 404나 405를 받으면 hook은 `expiresAt: null`을 반환하고, header는 countdown을 보여주지 않는다.
- **Failed write**: `localStorage`가 가득 차 있으면 탭은 이전 기록을 지운다. 막혀 있으면 각 탭이 따로 센다.

### 3. page load는 기록이 없을 때만 연장한다

- **Page load**: 자기 session의 만료되지 않은 기록을 찾은 탭은 연장 요청을 보내지 않는다. 그런 기록이 없으면 보낸다.
- **Sign-in**: `LoginView`는 panel에서 sign-in하기 전에 `forgetSharedLoginSessionExpiry()`를 호출한다. 그래서 아직 살아 있는 session에 sign-in하면 session이 연장된다. Retry와 page load의 silent sign-in은 이 함수를 호출하지 않는다.

### 4. session은 webserver가 끝낸다

| `/server/login-check`의 답              | 탭이 하는 일                                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `authenticated: true`                   | 열린 채로 둔다. countdown이 끝난 뒤에는 5초마다 다시 묻는다.                                   |
| `authenticated: false`                  | 만료 화면을 보여준다.                                                                          |
| 답이 없거나 답에 `authenticated`가 없음 | 5초 뒤에 다시 묻는다. countdown이 끝난 뒤에는 이런 확인이 세 번 이어지면 만료 화면을 보여준다. |

## 대안과 기각 사유

- **`BroadcastChannel`**: 탭들이 만료 시각을 서로 보낸다. 아무것도 저장하지 않는 것이 장점이다. 새 탭에는 시작할 값이 없어서, 값을 알아내려고 session을 연장해야 하므로 기각한다.
- **A record without a session**: 기록에 시각만 둔다. 값이 단순한 것이 장점이다. 다른 login session의 탭이 자기 것이 아닌 만료 시각을 보여주게 되므로 기각한다.
- **One key per session**: login session마다 key를 따로 둔다. 살아 있는 두 session이 서로의 기록을 덮어쓰지 않는 것이 장점이다. logout 없이 끝난 session의 key를 지우는 코드가 없으므로 기각한다.
- **The local clock alone**: 탭의 시계가 만료 시각을 지나면 끝낸다. 요청이 필요 없는 것이 장점이다. browser 시계가 webserver보다 빠르면 살아 있는 session을 끝내므로 기각한다.

## Consequences

- **Page loads**: 그 session의 만료되지 않은 기록이 있으면, 탭을 열거나 새로고침해도 더 이상 session이 연장되지 않는다. 연장 버튼을 누르지 않는 사용자는 header가 보여주는 시각에 sign-out된다.
- **Two live sessions**: 두 session이 key 하나를 함께 쓴다. 다른 session이 기록을 쓴 뒤에 열린 탭은 그 page load에서 자기 session을 연장하고, 이때 쓴 기록이 다른 session의 기록을 대체한다.
- **Act-as tabs**: act-as 탭은 super admin 탭의 login session을 쓰므로 그 session의 만료 시각을 따른다.
- **Clock difference**: 남은 시간은 browser 시계와 webserver 시계의 차이만큼 틀리며, 모든 탭에서 같은 만큼 틀린다.

## 출처

- #9044와 #9516, 2026-12-24에 작성.
- Code: `react/src/hooks/useLoginSessionExpiration.ts`, `react/src/components/LoginSessionExtendButton.tsx`, `react/src/components/LoginView.tsx`, `react/src/hooks/useLogout.ts`.
- 관련: [ADR 0057](0057-launcher-route-token-removal-from-the-url.ko.md) (저장한 값을 주인과 묶는 fingerprint).
