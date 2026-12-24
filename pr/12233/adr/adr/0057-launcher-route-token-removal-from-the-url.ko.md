# 0057 — Launcher route token removal from the URL

> [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md) section 1의 launcher route 행과 section 4의 "Launcher routes" 항목을 대체한다. ADR 0022의 나머지는 그대로 유효하다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `/edu-applauncher`와 `/applauncher`는 login이 성공하면 URL에서 [sToken](0022-stoken-login-boundary-for-token-url-entry-points.ko.md#용어)을 지운다. 일반 login route가 이미 하는 방식과 같다. 이제 launcher tab의 주소창과 browser history에 token이 남지 않는다.
- 각 launcher route는 읽어 둔 token을 React state에 보관한다. `EduAppLauncher`가 session을 만들 때 그 token을 `eduApp.get_user_credential`에 다시 보내기 때문이다.
- launcher document가 reload나 Back/Forward로 열렸는데 URL에 token이 없으면, route는 `STokenLoginBoundary`가 이미 써 두는 `sToken` cookie에서 token을 읽는다. 단, history 항목에 같은 token의 fingerprint가 있을 때만 cookie를 받아들인다. 이 fingerprint는 token이 그 항목의 URL에서 지워질 때 기록된다. browser가 이 cookie를 저장하지 않는 http page에서는 token을 그 tab의 `sessionStorage`에 둔다.

## Context

- **Launch flow**: LMS가 사용자를 `/edu-applauncher?sToken=…&app=…`로 보낸다. route는 `STokenLoginBoundary`로 login하고, `EduAppLauncher`는 session을 만들거나 재사용한다. 새로 만들 때는 `eduApp.get_user_credential(sToken)`을 부르고, 앱은 `window.open(url, '_blank', 'noopener,noreferrer')`로 새 tab에 연다. launcher tab은 launcher URL에 그대로 열려 있다.
- **Exposure under ADR 0022**: ADR 0022는 launch 단계가 token을 다시 보낼 수 있도록 launcher URL에 token을 남겼다. 그래서 token이 launcher tab의 주소창과 history 항목에 남았다. URL을 복사하거나 공유할 때, history를 동기화할 때, 화면을 공유할 때 token이 드러나는 곳이 바로 여기다.
- **Retry needs the token**: launch가 실패하면 error card가 새로고침을 안내하고, `BAIErrorBoundary`는 "Reload the page"를 보여 준다. 새로 불러온 document는 token을 URL에서만 읽는다. token이 없으면 `EduAppLauncher`는 `eduApp.get_user_credential` 없이 session을 만들고 error를 보여 주지 않는다. browser에 session이 없으면 boundary가 `missing-token` card를 보여 준다.
- **Existing cookie**: ADR 0022 section 5에 따라 boundary는 login 전에 `sToken=<encodeURIComponent(sToken)>; path=/; Secure; SameSite=Lax`를 쓰고 지우지 않는다. script가 이 cookie를 쓰므로 script가 읽을 수도 있다.

## 설계도

```mermaid
sequenceDiagram
  participant LMS
  participant Route as launcher route
  participant Boundary as STokenLoginBoundary
  participant Launcher as EduAppLauncher
  LMS->>Route: /edu-applauncher?sToken=T 열기
  Route->>Route: useState가 T를 보관
  Route->>Boundary: sToken prop T
  Boundary->>Boundary: document.cookie sToken=T
  Boundary-->>Route: onSuccess(client)
  Route->>Route: clearSToken(null)이 URL에서 T를 지움
  Route->>Route: history.state에 fingerprint(T) 기록
  Route->>Launcher: sToken prop T
  Launcher->>Launcher: get_user_credential(T)
  Note over Route: launch가 실패하고 사용자가 새로고침
  Route->>Route: URL에 token 없음, navigation type은 reload
  Route->>Route: fingerprint(저장된 token)이 history.state와 같으면 readSTokenOnReload()가 T를 반환
  Route->>Boundary: sToken prop T
```

## Decision

### 1. The launcher routes clear the token after login

- **Success callback**: `react/src/routes.tsx`의 두 launcher route의 `onSuccess`는 `persistPostLoginState(client)`를 부른 뒤 `useSToken()`의 `clearSToken(null)`을 부른다.
- **Failure keeps the URL**: route는 성공했을 때만 token을 지운다. boundary가 진행 중이거나 error를 보여 주는 동안에는 일반 route와 마찬가지로 token이 URL에 남는다.

| Route              | 성공 후 URL의 token |
| ------------------ | ------------------- |
| `/edu-applauncher` | 지움                |
| `/applauncher`     | 지움                |

### 2. The route holds the captured token

- **Hook**: 두 launcher route는 `useSToken()` 대신 `react/src/hooks/useSToken.ts`의 `useLauncherSToken()`을 부른다. 이 hook은 token과 `useSToken`의 setter를 돌려준다.
- **Captured once**: hook은 `useState(() => urlSToken ?? readSTokenOnReload())`로 token을 한 번만 정한다. route는 그 값을 `STokenLoginBoundary`와 `EduAppLauncherPage`에 넘긴다. URL을 지워도 이 값은 바뀌지 않는다.
- **History entry marker**: hook이 token을 가지고 있고 URL에는 token이 없으면, hook 안의 effect가 기존 state field를 유지한 채 `history.replaceState`로 `history.state`에 `baiSTokenFingerprint`를 쓴다. 값은 token이 아니라 token의 32-bit FNV-1a hash를 hex로 쓴 것이다. router는 token을 지우는 navigation을 포함해 navigation마다 `history.state`를 바꾼다. 그래서 이 effect는 `useLocation().key`에도 의존하고, navigation이 끝날 때마다 marker를 다시 쓴다.

### 3. A reloaded document reads the login cookie, or sessionStorage on http

- **Reader**: `react/src/hooks/useSToken.ts`의 `readSTokenOnReload()`는 document의 `PerformanceNavigationTiming.type`이 `reload`나 `back_forward`이고 그 값의 fingerprint가 `history.state.baiSTokenFingerprint`와 같을 때만 저장된 token을 돌려준다. 그 밖에는 `null`을 돌려준다.
- **Stored token**: https page에서는 `sToken` cookie를 decode한 값이다. browser는 localhost가 아닌 http page가 쓴 `Secure` cookie를 저장하지 않는다. 그래서 `window.location.protocol`이 `http:`이면 `useLauncherSToken()`의 effect가 URL에서 token이 사라진 뒤, 곧 login이 성공한 뒤에 token을 `sessionStorage`의 `backendaiwebui.launcher_stoken`에 쓴다. 읽을 때는 `sessionStorage` 값을 먼저 쓰고, 없으면 cookie를 쓴다. 다른 sToken route는 이 key를 쓰지 않는다.
- **Other launches**: browser 안의 모든 sToken login은 하나뿐인 `sToken` cookie를 덮어쓴다. 다른 token으로 launch한 tab을 새로고침하면 fingerprint가 달라 `null`을 받는다. 그래서 다른 launch의 token으로 login하거나 credential을 가져오는 일이 없다.
- **Entries without a token**: URL에 token이 한 번도 없었던 history 항목에는 marker가 없다. 그래서 그 항목을 새로고침해도 cookie를 읽지 않는다.
- **URL wins**: route는 URL에 token이 있으면 항상 그것을 먼저 쓴다. cookie는 URL에 token이 없을 때만 읽는다.
- **First visit**: link로 연 document(`navigate`)는 cookie를 읽지 않는다. 그래서 token 없는 launcher URL은 ADR 0022 section 1에 적힌 대로 동작한다.
- **Refresh button**: launch error card의 Refresh 버튼은 `window.location.reload()`를 부른다. 그래서 browser의 새로고침과 같은 경로를 탄다.

## 대안과 기각 사유

- **Keep the token in the URL**: ADR 0022의 규칙이다. 모든 새로고침과 복사한 URL이 token을 가진다는 장점이 있다. launcher tab의 주소창과 history에 token이 남기 때문에 기각한다.
- **Memory only**: route가 token을 state에만 보관한다. 어떤 새로고침도 token을 다시 쓰지 못한다는 장점이 있다. 새로고침하면 `eduApp.get_user_credential` 없이 session이 만들어지고 error가 보이지 않기 때문에 기각한다.
- **Put the token back into the URL before reloading**: Refresh 버튼이 token을 URL에 다시 쓰고 이동한다. cookie를 읽지 않아도 된다는 장점이 있다. browser의 새로고침, `BAIErrorBoundary`의 reload, Back은 이 코드를 거치지 않기 때문에 기각한다.
- **sessionStorage**: route가 token을 tab의 `sessionStorage`에 복사한다. browser가 cookie를 막는 곳에서도 동작한다는 장점이 있다. https page에서는 cookie가 이미 가진 credential을 script가 읽을 수 있는 사본으로 하나 더 만들기 때문에 기각한다. http page에는 그 cookie가 없으므로 section 3은 http page에서만 이 방법을 쓴다.
- **A cookie without `Secure` on http pages**: launcher가 login cookie를 `Secure` 없이 다시 쓴다. 두 protocol이 같은 저장 위치를 쓴다는 장점이 있다. token은 같은 tab에서 새로고침한 launcher에만 필요한데 ADR 0022 section 5의 cookie 형식을 바꿔야 하기 때문에 기각한다.

## Consequences

- **History exposure**: login이 성공한 뒤에는 launcher tab의 주소창과 history에 token이 남지 않는다.
- **No new storage on https**: https page에서 token은 이전과 같은 cookie에 있다. cookie를 읽을 수 있는 script는 이전에도 token을 읽을 수 있었다. `history.state`에는 32-bit fingerprint만 들어 있다.
- **One tab on http**: http page에서 token은 tab을 닫거나 사용자가 logout할 때까지 launcher tab의 `sessionStorage`에 남는다. logout은 `sessionStorage`를 비운다. app은 `noopener`로 열리므로 app의 tab에는 사본이 생기지 않는다.
- **Overwritten cookie**: 다른 launch가 cookie를 덮어쓴 뒤에는 이전 tab을 새로고침해도 token이 없다. 이때는 token 없는 launcher URL처럼 동작한다.
- **Blocked cookie**: browser가 cookie를 저장하지 않으면 새로고침할 때 token이 없다. 예를 들어 cross-site iframe 안의 launcher에서 third-party cookie가 막힌 경우다. 이때 새로고침은 token 없는 launcher URL처럼 동작한다.
- **Single-use tokens**: 새로고침은 token이 URL에 남아 있던 때와 마찬가지로 같은 token을 다시 보낸다. 발급처가 한 번만 받아 주는 token이라면 어느 쪽이든 새로고침에서 실패한다.

## 출처

- #12025, 2026-12-21 결정. #12222(navigation마다 marker 기록), #12227(http page의 sessionStorage).
- 코드: `react/src/routes.tsx`(`/edu-applauncher`와 `/applauncher` route), `react/src/hooks/useSToken.ts`, `react/src/pages/EduAppLauncherPage/components/EduAppLauncher.tsx`.
- 관련: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md) (sToken login boundary).

## 용어

| 용어            | 뜻                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| navigation type | navigation type은 `PerformanceNavigationTiming.type`이다. browser가 document마다 `navigate`, `reload`, `back_forward` 중 하나로 정한다. |
