# 0052 — Sign-in block on an unsupported manager version

> [ADR 0073](0073-folder-dependency-direction.ko.md) 7절이 Decision 5절 **Callers** 항목의 한 부분을 대신한다. `LoginView`가 미리 읽는지는 `waitForMainLayout` prop이 아니라 `LoginView`가 받는 `onManagerSupported` callback이 정한다. **Replaced triggers** 항목이 발효 중이라고 적은 ADR 0048의 **Login routes without the shell** 항목도 같은 부분이 대체된다. 이 ADR의 나머지는 그대로 발효 중이다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- webui branch는 자기 [floor](0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md#용어)부터 위의 매니저 [line](0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md#용어)을 지원한다([ADR 0011](0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md)). 그러나 floor보다 낮은 매니저에 로그인하는 것을 막는 코드가 없었다. 앱이 열렸고 화면이 하나씩 실패했다.
- `connectViaGQL`은 매니저 버전을 읽은 직후 그 버전을 `MIN_SUPPORTED_MANAGER_LINE`과 비교한다. line이 그보다 낮으면 session을 로그아웃하고 `UnsupportedManagerVersionError`를 던진다. 호출자는 `backend-ai-connected`를 dispatch하지 않고, 로그인 페이지는 그 서버에서 계속 진행할 방법이 없는 안내를 보여 준다.
- `/`에서 브라우저는 그런 매니저에 대해 [authenticated shell](0048-login-page-bundle-without-the-authenticated-shell.ko.md#용어)과 그 첫 페이지의 모듈을 요청하지 않는다. `preloadAfterSignIn`이 검사가 통과한 뒤에만 실행되기 때문이다.
- `packages/backend.ai-client/src/manager-compat.ts`의 `MIN_SUPPORTED_MANAGER_LINE`이 branch의 floor line을 코드에 적는다.
- 검사는 line만 비교한다. patch와 pre-release 부분은 무시하고, line을 읽을 수 없는 버전은 통과시킨다.
- **v2 매니저**: v2 Go 매니저에는 버전 endpoint가 없다(`GET /`과 `GET /api/v2/`는 404). `Client.get_manager_version()`은 요청을 보내지 않고 버전을 `null`로 두며, 검사는 이를 통과시킨다. 따라서 이 검사로 로그인이 막히지 않고, v2 매니저가 버전을 알리기 전까지 안내는 나타나지 않는다.
- **범위 밖**: 로그인 전에 page가 load되고 그 page가 `MainLayout.tsx`를 import하는 route(`/interactive-login`, `/cli-login`, `/edu-applauncher`, `/applauncher`).

## Context

- **Removed fallbacks**: [ADR 0010](0010-component-level-manager-version-gates.ko.md)은 floor 이하의 version gate와 fallback branch를 지운다. floor보다 낮은 매니저에서는 GraphQL document가 그 매니저에 없는 field를 요청하고, 각 화면은 load될 때 실패한다. ADR 0010은 이를 **No login floor**로 적어 두었다.
- **Version after sign-in**: 그 endpoint가 있는 매니저는 인증된 호출자에게만 `GET /`으로 자기 버전을 알려 준다(lablup/backend.ai#16736, `26.9`와 `26.4` line에 backport됨). 그래서 `Client.get_manager_version()`은 로그인 뒤에 실행되고, `connectViaGQL`(`react/src/helper/loginSessionAuth.ts`)이 모든 로그인 경로에서 그 결과를 기다린다.
- **App gate**: authenticated shell은 `useSuspendedBackendaiClient()`를 호출하는 component 아래에서만 render된다(ADR 0048 1절). 그 hook은 `backend-ai-connected` event를 기다리고, `LoginView`와 `STokenLoginBoundary`가 `connectViaGQL`이 반환한 뒤 그 event를 dispatch한다.
- **Early download**: ADR 0048 2절은 credential form의 첫 키 입력에서, 어떤 서버도 응답하기 전에 shell 다운로드를 시작했다.

## 설계도

```mermaid
sequenceDiagram
  participant U as LoginView 또는 STokenLoginBoundary
  participant C as connectViaGQL
  participant M as Manager
  participant P as preloadAfterSignIn
  participant G as AfterSignIn gate
  U->>C: 로그인된 client, onManagerSupported
  C->>M: get_manager_version으로 GET /, endpoint가 있는 매니저
  M-->>C: 매니저 버전
  alt line이 MIN_SUPPORTED_MANAGER_LINE보다 낮음
    C->>M: act-as tab이 아닌 session mode에서 POST /server/logout
    C-->>U: UnsupportedManagerVersionError
    U-->>U: 두 버전을 담은 안내, backend-ai-connected 없음
  else line이 그 이상이거나 line을 읽을 수 없음
    opt 호출자가 onManagerSupported를 넘김
      C->>P: onManagerSupported
      P-->>G: MainLayout, route layout, DashboardPage import
    end
    C->>M: myUserV2 query
    C-->>U: endpoint history
    U->>G: backend-ai-connected
  end
```

## Decision

### 1. 상수 하나가 branch의 floor line을 가진다

- **Constant**: `packages/backend.ai-client/src/manager-compat.ts`의 `MIN_SUPPORTED_MANAGER_LINE`은 `X.Y` 형식의 문자열이고, package entry가 export한다. 값이 다른 형식이면 `manager-compat.test.ts`가 실패한다. 2절의 검사는 이 상수를 읽지 못하면 모든 매니저를 통과시키기 때문이다.
- **Value**: 상수는 catalog policy에 있는 그 branch의 `min_manager_line`과 같다(ADR 0011 1절). policy가 `main`이면 상수는 매니저 `main` 버전의 line이고, 이는 ADR 0011 2절의 gate floor다.
- **Branch copies**: 유지보수되는 branch마다 자기 파일에 자기 값을 가진다. release branch를 만드는 사람이 그 branch의 policy entry를 추가할 때 상수를 정한다.
- **Floor raise**: floor를 올리는 사람이 ADR 0011 3절의 삭제 PR에서 상수를 바꾼다.
- **Replaced items of ADR 0011**: 이 절은 Decision 1절의 **No number in this repository**를 이 상수에 한해 대신하고, 기각된 대안 **Constant in code**를 그 대안이 말한 lint rule 없이 채택한다. 이에 따라 consequence **Floor raise cost**와 **Floor source**가 달라진다. floor를 올리면 이 파일을 고치고, 저장소만 읽는 사람도 이 파일에서 floor를 찾는다. 그 밖의 문서와 파일은 계속 catalog와 `pnpm run dev-env compat`을 가리킨다.

### 2. 검사는 release line을 비교한다

- **Function**: 같은 파일의 `isSupportedManagerVersion(version: unknown, minLine: string = MIN_SUPPORTED_MANAGER_LINE): boolean`은 두 인자 모두에서 line을 읽었고 버전의 line이 `minLine`보다 낮을 때만 `false`를 반환한다.

| `version`                 | `minLine`이 `26.10`일 때 결과 | 이유                                                 |
| ------------------------- | ----------------------------- | ---------------------------------------------------- |
| `26.10.3`                 | `true`                        | line이 `minLine`과 같다.                             |
| `26.10.0rc1`              | `true`                        | 함수가 pre-release 부분을 무시한다.                  |
| `27.3.0`                  | `true`                        | line이 `minLine`보다 높다.                           |
| `26.9.12`                 | `false`                       | 함수가 `9`와 `10`을 숫자로 비교한다.                 |
| `main`, `''`, `undefined` | `true`                        | 값이 `<digits>.<digits>`로 시작하는 문자열이 아니다. |

- **Compared components**: 함수는 `scripts/dev-env-lib.mjs`의 `versionLine`처럼 앞의 숫자 component 두 개를 읽고(ADR 0011 2절의 **Version strings**) 숫자로 비교한다. 그래서 floor line의 pre-release와 backend.ai `main`에서 빌드한 서버는 통과한다.
- **Unreadable version**: 함수는 line을 읽을 수 없는 버전에 `true`를 반환하므로, `connectViaGQL`은 line을 아는 매니저만 멈춘다.
- **No upper bound**: 함수는 버전을 branch의 [upper line](0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md#용어)과 비교하지 않는다.
- **No PEP 440 order**: 함수는 `comparePEP440Versions`(`packages/backend.ai-client/src/pep440.ts`)를 쓰지 않는다. 그 함수는 `X.Y.0rc1`을 `X.Y.0`보다 낮게 정렬한다.

### 3. `connectViaGQL`이 로그인을 멈춘다

- **Check point**: `connectViaGQL`은 `client.get_manager_version()`이 반환한 값을 `myUserV2` query 전에 검사한다. 모든 로그인 경로가 `connectViaGQL`을 호출한다.

| 로그인 경로            | `connectViaGQL` 호출자                                 |
| ---------------------- | ------------------------------------------------------ |
| 이메일과 비밀번호      | `LoginView` `doGQLConnect`, `connectUsingSession`에서  |
| 이미 살아 있는 session | `LoginView` `doGQLConnect`, `connectUsingSession`에서  |
| API keypair            | `LoginView` `doGQLConnect`, `connectUsingAPI`에서      |
| URL의 [sToken](#용어)  | `STokenLoginBoundary`, 직접 또는 `tokenLogin`을 거쳐서 |

- **Memoised version**: `get_manager_version()`은 버전을 client 객체에 보관한다. 저장된 session이 있으면 `LoginView`의 `startSessionProbe`가 `connectViaGQL`보다 먼저 그 읽기를 시작하고, `connectViaGQL`은 두 번째 요청 없이 같은 값을 검사한다.
- **Failed bootstrap of a live session**: `probeLoginSession`(`react/src/helper/loginBootstrap.ts`)은 살아 있는 session의 사용자를 읽지 못하면, 그 실패를 보고하기 전에 매니저 버전을 읽는다. floor보다 낮으면 act-as tab이 아닐 때 session을 로그아웃하고 `UnsupportedManagerVersionError`를 던진다. 그래서 `LoginView`와 `STokenLoginBoundary`는 retry dialog 대신 안내를 보여 준다. floor보다 낮은 매니저는 schema에 field가 없어서 그 query에 실패할 수 있다.
- **Below the floor**: `connectViaGQL`은 이전 `globalThis.backendaiclient`를 되돌리고, `client.logout()`을 호출하고, `UnsupportedManagerVersionError`를 던진다. 그 error의 `managerVersion`과 `minManagerLine`은 문자열이다.
- **Logout scope**: `connectViaGQL`은 client의 `connectionMode`가 `SESSION`이고 tab이 [act-as tab](#용어)이 아닐 때만 `client.logout()`을 호출한다. act-as tab의 cookie는 super admin의 다른 tab이 함께 쓴다. `connectViaGQL`은 실패한 logout 요청을 무시한다. API keypair 로그인에는 로그아웃할 session이 없다.
- **Cancelled attempt**: logout 요청이 진행 중일 때 `isCancelled`가 취소되었다고 답한 시도는 `connectViaGQL`의 다른 단계와 마찬가지로 `LoginAttemptCancelledError`로 reject된다.
- **No connected event**: 두 호출자 모두 이 error에 대해 `backend-ai-connected`를 dispatch하지 않는다. 그래서 `useSuspendedBackendaiClient()`는 suspend된 채로 남고 React는 그 아래를 아무것도 render하지 않는다.
- **No bypass**: 안내에는 "Use anyway" action이 없고, 검사를 건너뛰는 `config.toml` key나 개발용 override도 없다.
- **No stored result**: 결과를 저장하는 코드가 없다. reload 뒤의 다음 로그인이 검사를 다시 실행한다. session이 살아 있는 act-as tab에서는 reload가 안내를 다시 보여 준다.
- **Replaced item of ADR 0010**: 이 절은 ADR 0010 Consequences의 **No login floor**를 floor line보다 낮은 매니저에 한해 대신한다.

### 4. 로그인 페이지가 안내를 보여 준다

- **`LoginView`**: `doGQLConnect`가 error를 catch해서 [login panel](#용어)과 `block`이 여는 대기 dialog를 닫고, 사용자가 닫을 수 없는 `BAIModal`을 연다. 제목은 `login.UnsupportedManagerVersion`이고 본문은 `version`과 `minVersion`을 넣은 `login.UnsupportedManagerVersionDesc`다.
- **Change endpoint**: modal의 유일한 action은 `login.ChangeEndpoint`이고, login panel이 [endpoint step](#용어)을 쓸 때만 render된다. 이 action은 panel을 그 step으로 되돌린다. `config.toml`이 endpoint를 고정하면 modal에는 action이 없다.
- **`STokenLoginBoundary`**: error는 `STokenLoginError`의 `unsupported-manager` kind가 되고 `managerVersion`과 `minManagerLine`을 가진다. 기본 error card는 같은 두 문자열을 보여 주고 retry 버튼과 copy 버튼은 보여 주지 않는다. 호출자의 `errorFallback`과 `onError`가 이 kind를 받는다.

### 5. shell 다운로드는 검사 뒤에 시작한다

- **Callback**: `connectViaGQL`과 `tokenLogin`은 여섯 번째 parameter로 `onManagerSupported?: () => void`를 받는다. `connectViaGQL`은 검사가 통과한 뒤 `myUserV2` query 전에 이를 한 번 호출하므로, 다운로드는 그 query와 함께 진행된다.
- **Callers**: `LoginView`는 `waitForMainLayout` prop이 true일 때 `preloadAfterSignIn`을 넘긴다. `routes.tsx`의 `STokenGuard`는 `preloadShell`이 true일 때 `STokenLoginBoundary`의 `onManagerSupported` prop으로 이를 넘긴다. 그 밖의 호출자는 callback을 넘기지 않는다.
- **Replaced triggers**: 이 절은 ADR 0048 Decision 2절의 trigger 표를 대신한다. 그 절의 **Preload set**, **Login routes without the shell**, **Handoff** 항목은 그대로 발효 중이다.
- **Rule for new code**: 로그인 페이지가 load하는 모듈은 `onManagerSupported`에서만 `preloadAfterSignIn`을 호출하고, ADR 0048 2절의 preload set에 속한 모듈은 그곳이나 `useSuspendedBackendaiClient()` 아래에서만 import한다.
- **Check of the rule**: 이 규칙을 검사하는 lint rule은 없다. `e2e/common/auth/login-error-messages.spec.ts`가 floor보다 낮은 mock 매니저에 로그인하고, page가 `MainLayout`이나 `DashboardPage`를 요청하면 실패한다.

## 대안과 기각 사유

- **Block before sign-in**: 로그인 페이지가 credential 없이 endpoint에서 버전을 읽고, 사용자가 credential을 입력하기 전에 안내를 보여 준다. 장점은 WebUI가 거부하는 서버에 사용자가 로그인하지 않는다는 것이다. lablup/backend.ai#16736이 들어간 매니저는 익명 호출자에게 버전을 알려 주지 않고 그 변경이 `26.4` line까지 backport되었기 때문에 이 대안을 기각한다.
- **Layer over the opened app**: 로그인이 완료되고, 사용자가 닫을 수 없는 layer가 앱을 덮는다. 장점은 변경이 가장 작다는 것이다. 앱의 코드가 layer 아래에서 다운로드되어 실행되고, 그 query가 오래된 매니저에서 실패하며, 사용자가 브라우저 개발자 도구로 layer를 지울 수 있기 때문에 이 대안을 기각한다.
- **Warning with "Use anyway"**: [ADR 0038](0038-use-anyway-past-the-unsupported-browser-block.ko.md)이 지원하지 않는 브라우저에 하듯이, 안내가 사용자를 계속 진행하게 한다. 장점은 아직 동작하는 화면에 갈 수 있다는 것이다. ADR 0010이 fallback을 지워서 어느 화면이 동작하는지 아무도 모르고, 중간에 실패한 mutation이 사용자가 요청하지 않은 상태를 남기기 때문에 이 대안을 기각한다.
- **Early download kept**: ADR 0048 2절의 trigger를 그대로 두고 `backend-ai-connected` event만 보내지 않는다. 장점은 로그인이 입력 시간과 겹치던 다운로드 시간을 그대로 얻는다는 것이다. shell이 실행되면 안 되는 서버에서 브라우저가 shell을 다운로드하게 되기 때문에 이 대안을 기각한다.
- **Floor read from the catalog at run time**: WebUI가 상수를 가지지 않고 `min_manager_line`을 fetch한다. 장점은 값이 한 곳에만 있다는 것이다. catalog를 제공하는 board가 dev VPN 안에서만 접근되기 때문에 이 대안을 기각한다(ADR 0011).
- **Full version comparison**: 검사가 `comparePEP440Versions`로 버전 전체를 비교한다. 장점은 있는 함수를 다시 쓴다는 것이다. floor line의 pre-release나 `main` 빌드가 그 line의 release보다 낮게 비교되어 `connectViaGQL`이 그 매니저를 멈추기 때문에 이 대안을 기각한다.
- **Stop on an unreadable version**: `connectViaGQL`이 버전에서 line을 읽을 수 없는 매니저도 멈춘다. 장점은 로그인하는 모든 매니저의 line을 안다는 것이다. proxy나 매니저가 문자열 형식을 바꾸면 모든 사용자의 로그인이 멈추고, 안내에는 우회 방법이 없기 때문에 이 대안을 기각한다.

## Consequences

- **Unsupported deployments**: floor보다 낮은 매니저의 사용자는 이 branch의 WebUI를 쓸 수 없다. 관리자가 매니저를 업그레이드하거나, floor가 그 매니저를 포함하는 WebUI branch를 제공한다.
- **Sign-in before the notice**: 매니저가 로그인 뒤에만 버전을 알려 주기 때문에 사용자는 로그인한 뒤에야 안내를 본다.
- **Later shell download**: shell 다운로드는 첫 키 입력이 아니라 로그인 요청과 버전 읽기 뒤에 시작한다. cache가 비어 있으면 dashboard는 ADR 0048 때보다 늦게 나타나고, 그 차이는 입력 시간과 겹치던 다운로드 시간이다. 아무도 그 차이를 측정하지 않았다.
- **Two places for the floor**: catalog policy와 상수가 모두 floor를 가지고, 두 값이 같은지 아무도 검사하지 않는다.
- **Old patches pass**: 지원하는 line의 pre-release나 오래된 patch를 쓰는 매니저는 로그인된다. ADR 0010의 **Latest patch assumed**는 그 매니저에 그대로 적용된다. 그 매니저는 답할 수 없는 field를 받을 수 있다.
- **Dev servers below the floor**: 개발자는 이 branch에서 `pnpm run dev-env compat`이 floor 아래라고 보고하는 catalog 서버에 로그인할 수 없다.
- **Pages loaded before sign-in**: `/interactive-login`, `/cli-login`, `/edu-applauncher`, `/applauncher`에서는 `routes.tsx`가 lazy page를 login view 옆에 render하고, 각 page가 `MainLayout.tsx`에서 `CSSTokenVariables`를 import한다. 브라우저는 page가 열릴 때, 로그인 전에 그 모듈을 요청한다. 안내가 뜬 뒤에는 이 route에서도 React가 `useSuspendedBackendaiClient()` 아래를 아무것도 render하지 않는다.
- **Service worker precache**: `index.html`은 `globalThis.enableSW`가 true이고, 브라우저가 지원 대상이고, 앱이 Electron이 아니고, hostname이 `127.0.0.1`도 아니고 `localhost`로 끝나지도 않을 때 `load`에서 `sw.js`를 등록한다. 그러면 그 Workbox precache가 로그인 전에 빌드의 파일을 Cache Storage로 다운로드한다. page는 floor보다 낮은 매니저에 대해 그 cache에 있는 shell의 파일을 실행하지 않는다.

## 출처

- GitHub: #11879. 익명 호출자에게 버전을 숨기는 매니저 변경은 lablup/backend.ai#16736이다.
- 결정일: 2026-12-14.
- 관련: [ADR 0010](0010-component-level-manager-version-gates.ko.md), [ADR 0011](0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md), [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md), [ADR 0038](0038-use-anyway-past-the-unsupported-browser-block.ko.md), [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md).

## 용어

| 용어          | 뜻                                                                                                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| act-as tab    | act-as tab은 super admin이 다른 사용자로 WebUI를 쓰는 브라우저 tab이다(`react/src/helper/actAs.ts`). 이 tab은 super admin 자신의 login cookie를 보내고, 그 사람의 다른 tab이 그 cookie를 함께 쓴다.  |
| endpoint step | endpoint step은 login panel의 첫 단계이고, 사용자가 여기에 서버 주소를 입력한다. 앱 자신의 `config.toml`에 `api_endpoint`가 없을 때 `LoginView`가 이를 보여 준다(`useElectronEndpointStep`, #10872). |
| login panel   | login panel은 `LoginView`가 credential form과 endpoint step을 위해 render하는 dialog다(`LoginFormPanel`).                                                                                            |
| sToken        | sToken은 URL query에 있는 token이고, `STokenLoginBoundary`가 `client.token_login`으로 이를 session과 바꾼다([ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md)).                |
