# 0065 — Launcher token storage on http pages

> http page에 한해 [ADR 0057](0057-launcher-route-token-removal-from-the-url.ko.md) section 3이 token을 읽는 곳과 `sessionStorage` 기각을 대체한다. ADR 0057의 나머지는 그대로 유효하다.

## Summary

- http page에서 `/edu-applauncher`와 `/applauncher`는 login이 성공한 뒤 [sToken](0022-stoken-login-boundary-for-token-url-entry-points.ko.md#용어)을 그 tab의 `sessionStorage`에 둔다. 그래서 새로고침한 launcher가 token을 다시 읽을 수 있다.
- http page에서 sToken login이 성공하면 route가 token의 fingerprint를 `localStorage`에 기록한다. tab은 이 fingerprint가 맞을 때만 자기 사본을 쓴다. 그래서 어느 tab에서든 logout하거나, 비밀번호나 API key로 login하거나, 다른 sToken으로 login하면 사본은 더 쓰이지 않는다.
- https page는 바뀌지 않는다. ADR 0057이 정한 대로 login cookie를 읽는다.

## Context

- **Missing cookie**: ADR 0057은 boundary가 `Secure`로 쓴 cookie에서 token을 읽는다. browser는 localhost가 아닌 http page가 쓴 `Secure` cookie를 저장하지 않는다. 그래서 http page에서 새로고침한 launcher에는 token이 없고, launcher는 `eduApp.get_user_credential` 없이 session을 만든다.
- **Reason of the rejection**: ADR 0057은 cookie가 이미 가진 credential을 script가 읽을 수 있는 사본으로 하나 더 만든다는 이유로 `sessionStorage`를 기각했다. http page에서는 cookie에 아무것도 없으므로 이 이유가 해당하지 않는다.

## 설계도

```mermaid
sequenceDiagram
  participant Boundary as STokenLoginBoundary
  participant Route as http의 launcher route
  participant Tab as tab의 sessionStorage
  participant Shared as 모든 tab의 localStorage
  Boundary-->>Route: onSuccess(client)
  Route->>Shared: fingerprint(T)
  Route->>Route: clearSToken(null)이 URL에서 T를 지움
  Route->>Tab: T
  Note over Route: 사용자가 새로고침함
  Route->>Tab: T를 읽음
  Route->>Shared: 마지막 login의 fingerprint를 읽음
  Route->>Route: 두 fingerprint가 모두 T와 맞으면 T를 사용
```

## Decision

### 1. launcher가 tab에 사본을 둔다

- **Writer**: `useLauncherSToken()`(`react/src/hooks/useSToken.ts`)의 effect가 URL에서 token이 사라진 뒤, 곧 login이 성공한 뒤에 token을 `sessionStorage`의 `backendaiwebui.launcher_stoken`에 쓴다.
- **http only**: effect는 `window.location.protocol`이 `http:`이고 `sToken` cookie에 같은 token이 없을 때만 쓴다. 두 번째 조건 때문에 localhost에서는 cookie만 쓴다.
- **Failed write**: storage가 가득 찬 경우처럼 browser가 쓰기를 거부하면 login은 계속되고, 그 뒤의 새로고침에는 token이 없다. section 2의 fingerprint도 같다.
- **Launcher routes only**: sToken을 받는 다른 route는 token을 다시 읽지 않으므로 사본을 두지 않는다.

### 2. 모든 tab이 마지막 sToken login의 fingerprint를 공유한다

- **Writer**: `STokenLoginBoundary`를 mount하는 route는 모두 `onSuccess`에서 `persistPostLoginState(client, sToken)`(`react/src/helper/loginSessionAuth.ts`)을 부르고, 이 함수가 `recordSTokenLogin(sToken)`을 부른다. http page에서 `recordSTokenLogin`은 ADR 0057 section 2가 정한 token의 fingerprint를 `localStorage`의 `backendaiwebui.login.stoken_fingerprint`에 쓴다.
- **Logout**: `react/src/hooks/useLogout.ts`의 `clearLoginStorage()`는 `backendaiwebui.login.*` key를 모두 지운다. 그래서 한 tab에서 logout하면 모든 tab의 fingerprint가 사라진다. Login 화면의 logout은 `forgetSTokenLogin()`을 부른다(ADR 0057 section 3).
- **Login with a password or an API key**: login이 성공하면 `LoginView`가 부르는 `forgetSTokenLogin()`(ADR 0057 section 3)이 fingerprint와 자기 tab의 사본도 지운다.

### 3. reader가 두 fingerprint를 모두 확인한다

- **Reader**: `readSTokenOnReload()`가 `readSTokenCookieOnReload()`를 대체한다. 이 함수는 사본의 fingerprint가 공유된 fingerprint와 같으면 사본을, 아니면 login cookie를 읽는다.
- **Conditions of ADR 0057**: page가 저장된 token을 쓸지는 전과 같이 navigation type과 history entry marker가 정한다.

## 대안과 기각 사유

- **No storage on http**: launcher가 ADR 0057을 그대로 따른다. token을 가진 곳이 새로 생기지 않는다는 장점이 있다. http page에서 새로고침하면 `eduApp.get_user_credential` 없이 session이 만들어지기 때문에 기각한다.
- **A cookie without `Secure`**: launcher가 login cookie를 `Secure` 없이 다시 쓴다. 두 protocol이 같은 저장 위치를 쓴다는 장점이 있다. token은 같은 tab에서 새로고침한 launcher에만 필요한데 ADR 0022 section 5의 cookie 형식을 바꿔야 하기 때문에 기각한다.
- **`localStorage` for the token**: launcher가 token 자체를 `localStorage`에 둔다. fingerprint 없이도 한 번의 logout으로 모든 tab에서 지워진다는 장점이 있다. 그러면 logout할 때까지 `localStorage`에 token이 남고 같은 origin의 모든 tab이 읽을 수 있기 때문에 기각한다.

## Consequences

- **Reload on http**: http page의 launcher를 새로고침하거나 Back/Forward로 열어도 https처럼 token이 유지된다.
- **Lifetime**: 사본은 그 tab의 `sessionStorage`가 유지되는 동안, 또는 사용자가 그 tab에서 logout하거나 비밀번호나 API key로 login할 때까지 남는다. 다른 tab에서 그렇게 하면 사본은 `sessionStorage`에 남지만 reader가 쓰지 않는다.
- **App tab**: launcher는 app을 `noopener`로 연다. 그래서 app의 tab에는 사본이 생기지 않는다.
- **Fingerprint in `localStorage`**: fingerprint는 32-bit hash다. browser를 닫아도 남고, 다음 logout, 비밀번호나 API key login 또는 sToken login 때까지 유지된다.

## 출처

- #12227, 2026-12-24에 결정했다.
- 코드: `react/src/hooks/useSToken.ts`, `react/src/helper/loginSessionAuth.ts`, `react/src/routes.tsx`, `react/src/hooks/useLogout.ts`.
- 관련: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md)(sToken login boundary), [ADR 0057](0057-launcher-route-token-removal-from-the-url.ko.md)(launcher route token removal).
