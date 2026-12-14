# 0048 — Login page bundle without the authenticated shell

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 로그인 페이지의 JavaScript에는 [authenticated shell](#용어)이 들어 있지 않다. `MainLayout`과 route tree의 layout은 `useSuspendedBackendaiClient()`를 호출하는 컴포넌트 아래에서만 render되는 `React.lazy` element이고, 로그인 페이지가 load하는 어떤 모듈도 이들을 정적으로 import하지 않는다.
- `preloadAfterSignIn`(`react/src/preload.ts`)은 로그인이 시작될 때 shell 다운로드를 시작한다. 시작 시점은 credential form의 키 입력, submit, 살아 있는 session을 찾은 조용한 재로그인, URL의 sToken이다. dashboard와 root opener는 shell이 300 ms 안에 도착했을 때만 뒤따른다.
- WebUI Assistant, WebMCP global tools, diagnostics runner, notification drawer, user menu의 modal은 각자 별도의 lazy chunk다. shell은 각 chunk를 render할 때, 브라우저가 idle일 때, 또는 사용자가 열 때 받는다.
- Rolldown은 로그인 페이지의 라이브러리 모듈을 `maxSize` 없는 [initial chunk group](#용어) 일곱 개로 모은다. 그래서 로그인 페이지는 chunk 158개 대신 24개를 load한다.
- `scripts/bundle-budget.mjs`는 로그인 페이지의 JavaScript가 chunk 32개, raw 2.8 MB, gzip 0.88 MB 중 하나라도 넘으면 `Bundle size` check를 실패시킨다.
- **Out of scope**: build target, service worker, font와 nginx 압축(#11565).

## Context

- **One bundle for both pages**: 이 결정 전에는 `routes.tsx`가 `MainLayout`을 정적으로 import했다. 그래서 로그인 페이지가 shell, 모든 layout, 그리고 이들이 import하는 코드를 받았다. `main`의 `e9c0f88f7f`에서 chunk 158개, raw 2.88 MB, gzip 0.94 MB였다.
- **HTTP/1.1 deployments**: 많은 설치가 WebUI를 HTTP/1.1로 제공하고, 이때 브라우저는 origin마다 connection을 여섯 개 연다. 그래서 request 수가 byte 수만큼 로그인 페이지의 load 시간을 정한다.
- **Automatic splitting**: Rolldown은 서로 다른 importer 집합마다 공통 chunk를 하나씩 만든다. shell을 뺀 뒤에도 로그인 페이지는 chunk 137개를 load했다.
- **The old budget**: `scripts/bundle-budget.mjs`는 raw byte만 쟀다. chunk 수가 늘어나는 동안 이 값은 변하지 않았다.

## 설계도

```mermaid
sequenceDiagram
  participant B as Browser
  participant L as LoginView
  participant P as preloadAfterSignIn
  participant G as AfterSignIn gate
  B->>L: index.html과 initial chunk 24개
  L->>P: 키 입력, submit, 살아 있는 session 또는 sToken
  P-->>B: MainLayout과 route layout import, 300 ms 안에 도착하면 DashboardPage도
  L->>G: backend.ai client 준비됨
  G->>B: preload된 chunk로 MainLayoutLoader를 render
  B-->>L: main-layout-ready event, LoginView가 닫힘
  B-->>B: render, idle 또는 첫 열기 때 Assistant, WebMCP tools, drawer, modal
```

## Decision

### 1. 로그인 경로는 shell 모듈을 정적으로 import하지 않는다

- **Lazy route elements**: `routes.tsx`는 shell을 `MainLayoutLoader`를 통해 render하고, `ProjectScopeLayout`, `AdminScopeLayout`, `RouteAccessGuard`, 그리고 `MenuRedirects`와 `legacyRedirects`의 export를 `React.lazy`로 render한다.
- **Gate invariant**: lazy shell element는 `useSuspendedBackendaiClient()`를 호출하는 컴포넌트 아래에서만 render된다. 그래서 React는 client가 준비되기 전에 그 import를 시작하지 않는다. `MainLayoutLoader`, `WebMCPGlobalTools`, opener에게는 `routes.tsx`의 `AfterSignIn`이 그 컴포넌트다. route layout은 `MainLayout`의 `Outlet`을 통해 render되고, `AutoDiagnosticsEffect`는 hook을 직접 호출한다.
- **Shell loader**: `react/src/components/MainLayout/lazyMainLayout.ts`의 `preloadMainLayout`은 `MainLayout`과 route tree의 layout에 대한 memoise된 `Promise.all` 하나이고, import가 실패하면 초기화된다. `MainLayoutLoader`는 `React.lazy(preloadMainLayout)`을 render한다. import가 실패하면 로그인 backdrop 위에 page를 다시 load하는 action 하나만 있는 dialog를 연다. 브라우저는 실패한 module fetch를 page가 살아 있는 동안 기억하므로, 같은 page 안에서 다시 시도해도 그 chunk를 load할 수 없다.
- **sToken boundary**: `STokenLoginBoundary`도 lazy다. 이것은 shell에 속하지 않는다. 로그인 전에, URL에 sToken이 있을 때만 render된다.
- **Rule for new code**: 로그인 페이지가 load하는 모듈(`index.tsx`, `DefaultProviders`, `LoginView`와 이들이 import하는 것)은 shell 모듈을 정적으로 import하지 않는다. 공유 코드는 `hooks/useUserSettingsModal.ts`와 `hooks/diagnosticsBadgeSeverity.ts`처럼 양쪽이 import할 수 있는 모듈에 둔다. 정적 import가 shell을 다시 끌어오면 6절의 chunk budget이 실패한다.
- **Shell report list**: `scripts/bundle-budget.mjs`의 `SHELL_ROOTS`는 `preloadMainLayout`과 같은 모듈을 나열한다. 한쪽에 layout을 추가하면 다른 쪽에도 추가한다.

### 2. 로그인이 shell 다운로드를 시작한다

| Trigger                                  | Caller                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------ |
| credential form의 아무 키 입력           | `LoginView` `handleKeyDown`                                              |
| 이메일과 비밀번호, 또는 API key의 submit | `LoginView` `connectUsingSession`, `connectUsingAPI`                     |
| 살아 있는 session을 찾은 조용한 재로그인 | `LoginView` `connectUsingSession`, probe나 bootstrap이 session을 찾은 뒤 |
| `/`에서 URL에 있는 sToken                | `preloadShell`을 받은 `STokenGuard`                                      |

- **Preload order**: `preloadAfterSignIn`은 먼저 `preloadMainLayout()`을 호출한다. 이것이 300 ms(`FAST_SHELL_LOAD_MS`) 안에 resolve되면 `DashboardPage`, `FolderExplorerOpener`, `FolderInvitationResponseModalOpener`, `FileUploadManager`를 import한다. 이들은 로그인 뒤 `routes.tsx`가 `/`에서 render하는 모듈이다. 실패는 무시하고, `React.lazy`가 render할 때 보고한다.
- **Slow connections**: shell이 300 ms 이상 걸리면 다른 것은 preload하지 않고, `importBesideShell`(`react/src/preload.ts`)이 `routes.tsx`가 shell 옆에 render하는 lazy 모듈(opener 세 개, `WebMCPGlobalTools`, `AutoDiagnosticsRunner`, `UserSettingsModalOpener`)의 import를 `MainLayout`이 `main-layout-ready`를 dispatch할 때까지 붙잡는다. HTTP/1.1에서 브라우저는 request를 한 번에 여섯 개만 보내므로, 그러지 않으면 이 chunk들이 스플래시가 기다리는 로그인 request보다 앞에 줄을 선다. `routes.tsx`에서 shell 옆에 추가하는 lazy 모듈은 `importBesideShell`을 통해 import한다.
- **Sign-in awaits no late chunk**: `connectViaGQL`과 `loadConfigFromWebServer`(`react/src/helper/loginSessionAuth.ts`)는 `accountUserSettingsSync`를 정적으로 import한다. 이들이 `await import()`하는 모듈은 로그인 페이지의 initial set에 속한다. 그 밖의 chunk는 preload 뒤에 request되어 가장 늦게 도착하기 때문이다.
- **Login routes without the shell**: 모든 `LoginView` trigger는 `waitForMainLayout` prop이 true일 때만 실행된다. `/interactive-login`과 `/cli-login`은 `false`를 넘기므로 preload하지 않는다. shell로 이어지지 않는 새 로그인 route는 `false`를 넘긴다.
- **Handoff**: `LoginView`는 `MainLayout`이 `main-layout-ready`를 dispatch할 때까지 mount된 채로 있다. 그래서 shell이 다운로드되는 동안 로그인 form이 화면에 남는다.

### 3. 선택적 기능은 각자 별도의 chunk다

| Feature                        | Lazy in                    | Fetched                            |
| ------------------------------ | -------------------------- | ---------------------------------- |
| WebUI Assistant                | `MainLayout`               | `MainLayout`이 render할 때         |
| `WebMCPGlobalTools`            | `routes.tsx`               | 로그인 뒤                          |
| `AutoDiagnosticsRunner`        | `AutoDiagnosticsEffect`    | 로그인 뒤, superadmin에게만        |
| Notification drawer            | `BAINotificationButton`    | 브라우저가 idle일 때, 또는 첫 열기 |
| `UserSettingsModal`            | `lazyUserSettingsModal.ts` | user menu가 열리거나 hover될 때    |
| `UserProfileSettingModal`      | `UserDropdownMenu`         | user menu가 열리거나 hover될 때    |
| `DownloadModal`                | `UserDropdownMenu`         | 첫 열기                            |
| `AdminViewSwitchTour`          | `UserDropdownMenu`         | superadmin에게만 mount             |
| `BAIMultiStepNotificationItem` | `BAINotificationStackHost` | 첫 multi-step notification과 함께  |

- **Preloaded chunks**: `lazyWithPreload`(`packages/backend.ai-ui/src/helper/lazyWithPreload.tsx`)는 `React.lazy` 컴포넌트와 그 `preload()`를 짝지어 준다. preload가 끝난 뒤 mount된 컴포넌트는 모듈을 바로 render한다. `React.lazy`를 거치면 한 번 더 suspend되어 React의 Suspense reveal throttle(약 300 ms)을 기다리기 때문이다.
- **Drawer preload**: `BAINotificationButton`은 timeout 5 s인 `requestIdleCallback`으로, 브라우저에 그것이 없으면 2 s `setTimeout`으로 drawer를 받는다. preload가 없으면 받지 않은 상태의 첫 열기에서 drawer가 paint되기 전에 content 영역이 drawer 자리를 비운다.

### 4. 로그인 페이지가 load하지 않는 boot 모듈

| Module                      | Change                                                                         | File                                          |
| --------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------- |
| `react-relay`               | Vite와 두 Vitest 설정에서 `react-relay/hooks`로 resolve                        | `react/vite.config.ts`                        |
| graphql-sse client          | 첫 subscription에서 생성                                                       | `react/src/RelayEnvironment.ts`               |
| `smol-toml`                 | config fetch와 함께 import                                                     | `react/src/hooks/useWebUIConfig.ts`           |
| `i18next-http-backend`      | `react/package.json`에서 제거; 같은 retry 규칙을 가진 `fetch` backend가 대신함 | `react/src/helper/i18nFetchBackend.ts`        |
| BUI English catalog         | BUI의 lazy backend로 load                                                      | `packages/backend.ai-ui/src/locale/index.ts`  |
| `LoginModeSegmentedControl` | lazy; `change_signin_support`가 켜져 있을 때만 render                          | `react/src/components/LoginFormPanel.tsx`     |
| GraphQL transformer         | `CLIENT_DIRECTIVE_PATTERN`에 맞는 document에 대해서만 import                   | `react/src/helper/graphqlClientDirectives.ts` |

- **Directive list**: `graphql-transformer.ts`에 client directive를 추가하면 `CLIENT_DIRECTIVE_PATTERN`에도 추가한다. `graphqlClientDirectives.test.ts`는 두 `__generated__` 디렉터리의 compiled operation 중 pattern이 그대로 통과시키는 모든 operation이 같은 document로 parse되는지 검사한다.

### 5. `maxSize` 없는 initial chunk group

| Group       | Packages                                                                                                                           | Priority |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `framework` | `react`, `react-dom`, `scheduler`                                                                                                  | 30       |
| `relay`     | `react-relay`, `relay-runtime`, `graphql`, `graphql-sse`, `fbjs`, `invariant`                                                      | 29       |
| `router`    | `react-router`, `react-router-dom`, `@remix-run`, `@tanstack`, `jotai`, `jotai-family`, `nuqs`                                     | 28       |
| `astryx`    | `@astryxdesign`, `@stylexjs`                                                                                                       | 27       |
| `i18n`      | `i18next`, `react-i18next`, `intl-messageformat`, `@formatjs`, `html-parse-stringify`                                              | 26       |
| `misc`      | `dayjs`, `crypto-es`, `smol-toml`, `uuid`, `classnames`, `copy-to-clipboard`, `toggle-selection`, `react-error-boundary`, `@babel` | 24       |
| `ui`        | `packages/backend.ai-ui`, `@lablup/ui-common`                                                                                      | 15       |

- **Group config**: `react/vite.config.ts`의 `initialChunkGroups`가 `build.rolldownOptions.output.codeSplitting.groups`로 전달된다. 일곱 group은 모두 `tags: ['$initial']`을 가지므로 entry가 정적으로 load하는 모듈만 받는다. 표에 있는 package라도 로그인 페이지가 동적으로 import하면, `graphql-sse`처럼 lazy chunk에 남는다.
- **Placement**: 표는 각 group이 무엇에 맞는지를 나열할 뿐, 모든 모듈이 어디에 들어가는지를 나타내지 않는다. group은 자기가 맞는 모듈의 dependency도 함께 가져가고, priority는 group이 모듈을 가져가는 순서만 정한다. 그래서 공유 package는 그것에 먼저 닿은 group에 들어갈 수 있다. 이 결정 시점의 측정: `lodash-es`는 `ui-*.js`와 `lodash-*.js`에, `lucide-react`는 `icons-*.js`, `astryx-*.js`, `ui-*.js`에 나뉘고, `@formatjs`와 `intl-messageformat`은 `astryx-*.js`에, `@babel/runtime`은 `relay-*.js`에 있다. 이 chunk는 모두 initial이므로, 어느 group이 가지든 로그인 페이지는 각 package를 같은 24개 request 안에서 한 번씩 load한다. 그래서 받아들인다.
- **New boot dependency**: 로그인 페이지가 정적으로 import하는 package는 같은 종류의 group에 들어간다. 어느 group에도 맞지 않는 package는 자동 chunk에 남아 chunk 수를 늘린다.
- **No `maxSize`**: group은 크기와 상관없이 chunk 하나다. `bundle-budget.mjs`가 검사하는 chunk당 5 MiB precache 한도가 그 상한이다.
- **No group for `react/src`**: 앱 자체의 모듈은 Rolldown의 자동 chunk에 남는다.
- **lodash and icons**: `codeSplitting`이 `manualChunks`를 대신하므로, `lodash-es`와 `lucide-react`는 tag 없는 priority 1 group을 가진다. 이 group은 initial group이 먼저 가져가지 않은 것만 받으므로, 어느 chunk도 package 전체를 갖지 않는다.
- **StyleX**: StyleX 출력은 layer 밖에 있으므로 앱의 layer 밖 CSS 뒤에 남는다. `react/src/index.tsx`가 `stylex-output.css`를 import해 entry chunk에 자기 sheet(`assets/index-*.css`)를 주고, `index.html`은 이것을 다른 모든 eager sheet 뒤에 link하며, `cssInjectionTarget`이 이것을 가리킨다. `scripts/check-stylex-sheet.sh`는 production build에서 StyleX 출력이 정확히 한 stylesheet에 있고 그것이 `index.html`이 마지막으로 link하는 sheet인지 검사한다. `bundle-size` workflow가 앱을 build하는 모든 PR에서 이를 실행하고, `scripts/verify.sh`는 local build가 있을 때 실행한다.

### 6. 로그인 페이지 budget이 guardrail이다

| Budget         | Limit   | Measured 2026-12-02 |
| -------------- | ------- | ------------------- |
| Initial chunks | 32      | 24                  |
| Raw bytes      | 2.8 MB  | 2.18 MB             |
| Gzip bytes     | 0.88 MB | 0.68 MB             |

- **Measured set**: `scripts/bundle-budget.mjs`는 `index.html`의 module script, 그것이 정적으로 import하는 모든 chunk, 모든 `modulepreload` link를 잰다. `.github/workflows/bundle-size.yml`의 `Login-page budget` step이 모든 PR에서 이를 실행한다.
- **Gzip, not brotli**: 브라우저는 HTTPS에서만 `Accept-Encoding: br`을 보내므로, HTTP deployment가 보내는 것은 gzip이다. script는 gzip을 level 6으로 잰다. level 6은 zlib의 기본값이자 실시간 압축에서 흔히 쓰는 level이고(#11569의 nginx 설정이 이 값을 쓴다), 그래서 budget은 실시간으로 압축하는 deployment가 실제로 전송하는 양을 반영한다. level 9로 재면 이 양을 실제보다 작게 잡는다. quality 11 brotli는 budget 없이 옆에 함께 보고한다.
- **Shell report**: script는 로그인 set 밖에 있는 shell의 chunk를 출력하고 budget은 걸지 않는다.
- **Raising a budget**: budget을 올리는 PR은 증가를 설명하는 chunk report(`VITE_CHUNK_REPORT=<file> vite build`)를 보인다.

## 대안과 기각 사유

- **로그인 페이지가 idle일 때 shell preload**: 대부분의 로그인 전에 shell이 cache된다. 로그인하든 안 하든 모든 방문자가 shell을 받게 되고, 그것이 이 결정이 없애는 비용이므로 기각한다.
- **group에 `maxSize`**: chunk마다 크기 상한이 생긴다. prototype에서 측정한 모든 분할이 runtime에 모듈을 순서와 다르게 실행했고, 순서를 바로잡는 `strictExecutionOrder`는 initial set을 키웠으므로 기각한다.
- **`react/src`용 `app` group**: 앱 자체의 로그인 페이지 모듈을 chunk 하나로 모은다. Rolldown은 `$initial`을 tree-shaking 전에 정하므로 type-only import 하나가 `zod`와 AI SDK를 로그인 페이지로 끌어왔기 때문에 기각한다.
- **icon과 lodash 함수를 나열하는 두 번째 build pass**: 실제로 쓰는 icon과 함수만 initial set에 넣는다. build를 두 번 돌리고 생성된 목록을 계속 맞춰야 하는데, 얻는 것은 `icons-*.js`의 60 KB이므로 기각한다.
- **shell만 precache하는 service worker**: 두 번째 방문이 빨라진다. slow 4G에서 클릭부터 layout까지의 로그인 시간이 있을 때 4.4 s, 없을 때 4.7 s로 run 사이 편차 안에 있었으므로 기각한다.
- **dnd-kit 교체**: 의존성 하나가 빠진다. dnd-kit은 로그인 페이지의 initial set에 없으므로 기각한다.

## Consequences

- **Login page**: cold load가 request 361개(`load` 전 180개) 대신 49개(`load` 전 40개)를 보내고, brotli 1,738 KB 대신 780 KB를 받는다.
- **Lighthouse**: 각각 다섯 번 실행한 mobile 중앙값 점수는 57 대신 63이고 LCP는 14.1 s 대신 7.0 s다. desktop 중앙값은 80 대신 97이고 LCP는 2.03 s 대신 1.05 s다. 큰 chunk 하나가 더 긴 task 하나로 실행되므로 mobile TBT는 0에서 약 100 ms로 오른다.
- **Sign-in**: shell의 chunk 42개, raw 0.33 MB는 로그인이 시작된 뒤에 다운로드된다. password manager가 form을 채우고 곧바로 submit하면, 로그인 페이지와 함께 shell을 받던 `main`보다 dashboard가 늦게 나타난다.
- **Splash on a signed-in reload**: 2026-12-14에 cold cache와 Chrome의 Slow 4G profile로 측정하면, 스플래시는 HTTP/1.1에서 33.6 s 대신 15.4 s 뒤에, HTTP/2에서 14.3 s 대신 10.4 s 뒤에 닫힌다(세 번 실행한 중앙값). throttling이 없으면 이전(0.84 s)과 같이 0.83 s 뒤에 닫히고, 첫 페이지의 내용도 이전과 같은 시점에 나타난다(1.18 s, 이전 1.22 s. 15번 실행한 중앙값).
- **First opens**: user settings modal과 profile modal은 user menu가 열릴 때 load된다. staging에서 잰 첫 열기는 클릭 뒤 55–180 ms에 paint되어 `main`과 같다.
- **Lazy code in the `ui` group**: `ui` group의 `$initial` set은 lazy 페이지만 쓰는 BUI hook 약 18 KB를 함께 가져온다. 이 hook들이 BUI의 hooks barrel을 공유하기 때문이다.

## 출처

- #11566 — 작업 항목. `main`의 `e9c0f88f7f`에서 2026-12-02에 한 prototype과 측정.
- #11877 — preload order, `importBesideShell`, 로그인의 정적 import. `main`의 `0109663228`에서 2026-12-14에 한 측정.
- 결정일: 2026-12-02.
- 관련: [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md), [ADR 0037](0037-supported-browser-range-and-load-block.ko.md).

## 용어

| Term                | Meaning                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| authenticated shell | header, sidebar, route tree의 layout(`ProjectScopeLayout`, `AdminScopeLayout`, `RouteAccessGuard`)을 포함한 `MainLayout`. 로그인한 모든 페이지가 내용 주위에 render하는 것이다. |
| initial chunk group | `$initial` tag가 붙은 Rolldown `codeSplitting` group. entry가 정적으로 load하는 자기 package의 모듈을 담는 출력 chunk 하나다.                                                   |
