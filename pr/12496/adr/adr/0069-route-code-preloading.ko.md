# 0069 — Route code preloading

> 이 ADR은 [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md) 2절의 **Preload set** 항목을 바꾼다. 로그인 뒤 shell은 URL이 가리키는 page를 load하고, URL이 대시보드이거나 대시보드로 redirect할 때만 `DashboardPage`를 load한다.

## Summary

- 메뉴에 있는 page는 자기 코드를 내려받는 방법을 `react/src/routes.tsx`의 route `handle`에 있는 `preload` 필드로 선언한다. page component와 `preload`는 `lazyWithPreload` 호출 하나에서 나온다.
- `preloadOnLinkIntent`는 pointer가 앱 안의 link에 들어오거나 link가 focus를 받을 때 다운로드를 시작한다. `BAIMenu`는 browser가 한가할 때 보이는 메뉴의 page를 하나씩 내려받는다.
- preload는 코드만 내려받는다. 매니저에 요청을 보내지 않는다.

## Context

- **Download after the click**: 모든 page는 각자 별도의 chunk다. `React.lazy`를 쓰면 browser는 router가 page를 render할 때, 즉 click한 뒤에 chunk를 요청한다.
- **Reveal delay**: React 19는 화면에 나온 fallback을 약 300 ms 유지한 뒤에 내용을 보여 준다. chunk가 70 ms에 도착한 page도 skeleton을 약 300 ms 보여 주고, effect에서 query를 load하는 page는 그 뒤에야 요청을 보낸다.
- **Existing helper**: `packages/backend.ai-ui/src/helper/lazyWithPreload.tsx`의 `lazyWithPreload`는 preload가 끝난 module을 suspend 없이 render한다. 그래서 fallback이 나오지 않고 reveal delay도 적용되지 않는다.

## 설계도

```mermaid
flowchart LR
  menu["BAIMenu<br/>mount 뒤의 effect"] -- "메뉴 path, 한가할 때" --> helper["routePreload.ts"]
  link["preloadOnLinkIntent<br/>pointer가 link에 진입, focus"] -- "link 대상" --> helper
  signin["preloadAfterSignIn"] -- "현재 URL" --> helper
  routes["routes.tsx"] -- "route table, App이 한 번 설정" --> helper
  helper -- "handle.preload()" --> chunk["page chunk"]
  chunk -- "이미 load된 module" --> page["page가 fallback 없이 render됨"]
```

## Decision

### 1. route가 preload를 선언한다

- **Declaration**: 메뉴 page를 render하는 route는 `const [Page, preloadPage] = lazyWithPreload(() => import('…'))`로 page를 만들고 `handle`에 `preload: preloadPage`를 넣는다. lazy component를 여러 개 함께 render하는 route는 `Promise.all`로 모두 preload한다.
- **New pages**: 새 메뉴 page는 `preload`를 선언한다. 앱 안의 어떤 link도 가리키지 않는 route는 `React.lazy`를 그대로 쓴다.
- **Redirects to the dashboard**: `/dashboard`처럼 대시보드로 redirect하는 route는 대시보드의 `preload`를 선언한다. superadmin을 admin page로 보내는 `/`도 이를 선언한다. `/session`처럼 다른 옛 주소의 redirect는 선언하지 않으므로, 그 주소에서 로그인하면 page를 preload하지 않는다.
- **Search index**: `react/scripts/build-search-index.mjs`는 `React.lazy`와 `lazyWithPreload` 쌍을 모두 읽으므로 page가 search palette에 그대로 남는다.

### 2. preload를 시작하는 것

| Trigger                                                   | 호출하는 곳                                   | 대상 page                       |
| --------------------------------------------------------- | --------------------------------------------- | ------------------------------- |
| pointer가 앱 안의 link에 들어오거나 link가 focus를 받는다 | `MainLayout`이 실행하는 `preloadOnLinkIntent` | link의 대상                     |
| 메뉴가 mount되고 3초 이상 지난 뒤 browser가 한가하다      | `preloadRoutesWhenIdle`을 쓰는 `BAIMenu`      | 화면에 있는 메뉴의 page, 하나씩 |
| 로그인이 매니저 버전 검사를 통과한다                      | `preloadAfterSignIn`                          | URL이 가리키는 page             |

- **Menu on screen**: 메뉴에는 사용자의 role이 열 수 있는 page만 있으므로, idle preload는 사용자가 갈 수 없는 page를 내려받지 않는다.
- **Slow connection**: `navigator.connection`이 `saveData`나 `4g`가 아닌 `effectiveType`을 알리면 idle preload는 다음 page로 넘어가지 않고 멈춘다. 이 API가 없는 browser는 빠른 것으로 본다.
- **Large pages**: `handle`에 `skipIdlePreload: true`가 있는 route는 idle preload에서 빠진다. chat page에 이 값이 있다.
- **Every link component**: `preloadOnLinkIntent`는 document에서 event를 듣는다. 그래서 `WebUILink`, `BAILink`와 route를 가리키는 다른 모든 `<a href>`에 적용되고, 새 link component에는 이를 위한 코드가 필요 없다.
- **Failure**: 옛 Chromium에서는, 그리고 WebKit의 일부 경우에는, 실패한 다운로드가 page를 다시 load할 때까지 실패로 남는다([ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md)). 그래서 browser가 offline이면 preload를 시작하지 않고, idle preload는 첫 실패에서 멈춘다. preload가 실패한 page는 browser가 실패를 기억하지 않는 한 열 때 다시 내려받는다. 내려받지 못하면, 클릭 뒤 다운로드가 실패한 page와 같이 reload 버튼이 있는 error boundary를 보인다.

### 3. 코드만 받는다

- **No data**: `preload`에는 `import()` 호출만 있다. 메뉴 항목에 pointer를 올려도 매니저로 가는 요청은 늘지 않는다.

## 대안과 기각 사유

- **Router transitions**: React Router는 새 page가 준비될 때까지 이전 page를 화면에 둘 수 있다. 기각한다. 진행 중인 button action이 router의 update를 붙잡아 #11550에서 transition을 껐기 때문이다.
- **A `<link rel="modulepreload">` per page**: browser가 chunk를 실행하지 않고 내려받는다. 기각한다. page가 첫 render에서 여전히 suspend되어 reveal delay를 기다리기 때문이다.
- **No `modulepreload` links for lazy chunks**: WebKit이 기억할 실패한 link가 없어진다([ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md)). 기각한다. `index.html`에 있는 link는 여전히 이렇게 실패하고, 모든 browser가 모든 lazy chunk를 load하는 방식이 바뀌기 때문이다. 속도 때문이 아니다. WebKit에서는 link가 없을 때 첫 load가 더 빨랐다(로그인된 채 대시보드 열기 10664 → 9976 ms, `/data` 5873 → 5305 ms. 5번의 가운데값, HTTP/1.1, 지연 50 ms 추가, 빈 cache).
- **One chunk for all pages**: 어떤 page도 코드를 기다리지 않는다. 기각한다. 사용자가 열지 않는 page만큼 첫 load가 커지기 때문이다.
- **The service worker's precache alone**: 첫 방문 뒤에 chunk를 갖고 있다. 기각한다. `React.lazy` 뒤의 component는 chunk가 cache에서 와도 suspend되고, HTTP 배포에는 service worker가 없기 때문이다.
- **A new document for a page whose preload failed**: 그런 page로 가는 link를 클릭하면 router를 거치지 않고 chunk를 다시 받는다. 채택하지 않았다. 그 page에서 버튼처럼 쓰는 link가 동작하지 않고, 진행 중인 upload가 끊기고, auto logout 검사가 session을 끝낼 수 있고, desktop app에서는 없는 파일을 열기 때문이다.

## Consequences

- pointer를 올렸거나 미리 받은 메뉴 page를 열면 코드 때문에 나오는 fallback이 없다. 첫 query가 진행되는 동안에는 page가 자기 fallback을 여전히 보여 준다.
- 한 page에 한동안 머무는 사용자는 다른 메뉴 page의 코드를 내려받는다.
- 어떤 page를 preload하는지는 route table 한 곳에만 적혀 있다. 거기서 빠진 page도 동작하며, 열리는 것이 느릴 뿐이다.

## 출처

- #12258 — 이 결정의 근거가 된 측정이 있는 issue.
- #11550 — router가 `useTransitions={false}`로 동작하는 이유.
- 2026-12-24에 결정함.

관련: [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md) (`lazyWithPreload`와 로그인 시점 preload), [ADR 0051](0051-suspense-boundary-placed-by-the-caller.ko.md) (route table이 각 page의 boundary를 둔다), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md) (click에서 query를 load한다)
