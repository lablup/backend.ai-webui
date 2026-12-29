# 0073 — Folder dependency direction

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/src`와 `packages/backend.ai-ui/src`의 폴더에는 [계층](#용어) 순서가 있다. 파일은 자기 계층과 아래 계층만 import한다.
- `react/src`의 순서는 진입 파일, `pages`, `components`, `hooks`, `helper`, [바닥 파일](#용어)이다.
- `packages/backend.ai-ui/src`의 순서는 패키지 입구, `components`, `app-shim`, `hooks`, `helper`, 바닥 폴더다.
- type import도 같은 방향을 따른다. 예외는 [ADR 0024](0024-per-page-placement-by-usage-count.ko.md)의 페이지 진입 파일 import 하나다.
- `backend.ai-ui` 안의 파일은 패키지 입구를 import하지 않는다.
- `BAIAlertDialog`는 `app-shim`에 두고, 로그인 후 미리 읽기 함수는 진입 파일이 callback으로 넣어 준다.

## Context

- **Undocumented order**: `components`, `hooks`, `helper` 사이의 순서를 정한 문서가 없다. 패키지 사이의 방향(`react`, `backend.ai-ui`, `@lablup/ui-common`)만 문서와 lint에 있다.
- **Upward imports**: 다수의 import는 `pages`, `components`, `hooks`, `helper` 순서로 내려간다. 순수 함수, 상수, type이 component 파일이나 hook 파일에 있어서 아래 계층이 위 계층을 import하는 곳이 있다.
- **File cycles**: 실행 시점에 서로를 import하는 파일 묶음이 있다. 그중 하나는 `DefaultProviders`의 `jotaiStore`를 hook이 import해서 생기고, 다른 하나는 표 component가 `backend.ai-ui`의 패키지 입구를 import해서 생긴다.
- **Unassigned duties**: 권한 판정, 단위 변환, 에러 문구, form 규칙을 어느 계층에 둘지 정한 문서가 없어 화면마다 다른 자리에 있다.

## 설계도

### `react/src`

```mermaid
flowchart TD
  entry["진입 파일"] -- "route, provider, callback" --> pages["pages"]
  pages -- "component, props" --> components["components, astryx-theme"]
  components -- "hook 호출" --> hooks["hooks"]
  hooks -- "함수, 상수, type" --> helper["helper, diagnostics, lib"]
  helper -- "store, environment, type" --> base["바닥 파일"]
  components -. "페이지 진입 파일, ADR 0024 예외" .-> pages
  hooks -. "페이지 진입 파일, ADR 0024 예외" .-> pages
  helper -. "페이지 진입 파일, ADR 0024 예외" .-> pages
```

### `backend.ai-ui/src`

```mermaid
flowchart TD
  index["index.ts"] -- "export" --> components["components"]
  components -- "modal, message" --> shim["app-shim"]
  shim -- "hook 호출" --> hooks["hooks"]
  hooks -- "함수, 상수, type" --> helper["helper"]
  helper -- "문구, icon, theme 값" --> base["locale, icons, theme, styles, form-engine, __generated__"]
```

## Decision

### 1. `react/src`의 계층 순서

위 행이 위 계층이다.

| 계층         | 경로 (`react/src/` 기준)                                                                                                                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 진입 파일    | `index.tsx`, `App.tsx`, `routes.tsx`, `preload.ts`, `components/DefaultProviders.tsx`                                                                                                                      |
| `pages`      | `pages/`                                                                                                                                                                                                   |
| `components` | `components/`, `astryx-theme/`                                                                                                                                                                             |
| `hooks`      | `hooks/`                                                                                                                                                                                                   |
| `helper`     | `helper/`, `diagnostics/`, `lib/`                                                                                                                                                                          |
| 바닥 파일    | `global-stores.ts`, `RelayEnvironment.ts`, `jotaiStore.ts`, `uuid.ts`, `reportWebVitals.ts`, `usePromiseTracker.ts`, `ambient.d.ts`, `types/`, `app-shim/`, `form-engine/`, `__generated__/`, `generated/` |

- **Entry files**: 진입 파일은 앱을 조립한다. `components/DefaultProviders.tsx`는 `components/`에 있지만 진입 파일이다.
- **Files to create**: 이 결정 시점에 `react/src/jotaiStore.ts`와 `react/src/uuid.ts`는 없다. `components/DefaultProviders.tsx`의 `jotaiStore`와 `helper/uuid.ts`를 이 두 경로로 옮긴다.
- **Page folders**: 페이지 폴더의 `components/`, `hooks/`, `helper/`도 같은 순서를 따른다.
- **New top-level paths**: `react/src` 바로 아래에 파일이나 폴더를 더하는 PR은 이 표에 그 경로의 계층을 적는다.

### 2. `packages/backend.ai-ui/src`의 계층 순서

| 계층         | 경로 (`packages/backend.ai-ui/src/` 기준)                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| 패키지 입구  | `index.ts`                                                                                                    |
| `components` | `components/` (`fragments/`, `Table/`, `baiClient/`, `provider/` 포함)                                        |
| `app-shim`   | `app-shim/`                                                                                                   |
| `hooks`      | `hooks/`                                                                                                      |
| `helper`     | `helper/`                                                                                                     |
| 바닥         | `locale/`, `icons/`, `theme/`, `styles/`, `form-engine/`, `__generated__/`, `astryx-theme-augmentations.d.ts` |

### 3. 방향 규칙

- **Downward only**: 파일은 자기 계층과 아래 계층의 파일을 import한다. 계층을 건너뛰어 내려가도 된다.
- **Type imports**: `import type`과 `import()`도 방향을 따른다. 여러 계층이 쓰는 type은 `types/`처럼 그 계층들보다 아래에 둔다.
- **File cycles**: type import와 `import()`를 뺀 import를 따라갔을 때 자기 자신으로 돌아오는 파일이 없어야 한다. 같은 계층 안에서도 같다.
- **Excluded files**: 이 규칙은 TypeScript 파일에 적용한다. test, story, `*.doc.ts`, `react/src/setupTests.ts`, `packages/backend.ai-ui/src`의 `__test__/`, `tests/`, `astryx-docs/`는 대상이 아니다.
- **Page entry exception**: `pages` 아래 계층은 페이지 진입 파일 `pages/<Name>Page/<Name>Page.tsx`를 import해도 된다(ADR 0024).
- **Lint**: 이 결정 시점에 방향을 검사하는 lint 규칙은 없다. `packages/eslint-config-bai`에 자체 규칙을 만들어 두 package의 방향과 5절의 패키지 입구 import를 검사하고, 남은 위반은 [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)의 baseline에 기록한다.

### 4. 계층마다 할 일

| 일        | 자리                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 요청      | React hook이 실행하는 Relay operation은 `pages`, `components`, `hooks`가 선언하고 commit한다. React hook 밖에서 `fetchQuery`나 `commitMutation`으로 operation을 실행하는 함수는 그 operation을 직접 선언하며 `helper`에 둔다. 로그인 함수, 상태를 기다리는 함수, image 목록 함수, 사용자 설정을 읽고 저장하는 함수가 그렇다. 사용자 설정 함수는 이 결정 시점에 `hooks/useAppConfig.ts`에 있으며 `helper`로 옮긴다. Relay network 설정은 `RelayEnvironment.ts`에 둔다. 로그인한 client의 manager REST 요청은 `backend.ai-client`의 method를 거치며, `helper` 함수는 그 client를 인자로 받거나 `globalThis.backendaiclient`를 읽는다. public app config나 app proxy처럼 로그인한 client가 필요 없는 요청은 `helper` 함수가 `fetch`로 보낸다. |
| 권한 판정 | route 접근 조건은 진입 파일이 건다. 응답과 에러에서 권한 거부를 읽는 함수는 `helper`에 둔다(`packages/backend.ai-ui/src/helper/permissionDenied.ts`, `react/src/helper/forbiddenError.ts`). 권한이 없다는 안내는 `components`가 그린다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 단위 변환 | `helper`에 둔다. form 값과 요청 값의 변환은 `react/src/helper/resourceSlotFormValues.ts`가 맡는다([ADR 0072](0072-rounded-size-conversion-value-banned.ko.md)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 에러 문구 | 서버 에러를 문구로 바꾸는 일은 `hooks`의 `useErrorMessageResolver`가 맡는다. 문구를 띄우는 일은 operation을 commit하는 `components`나 `hooks`가 한다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| form 규칙 | `t()`나 form instance를 쓰는 규칙은 form을 그리는 `components`에 둔다. 값만 검사하는 함수는 `helper`에 둔다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### 5. 패키지 입구 import 금지

- **Package entry**: `packages/backend.ai-ui/src` 안의 파일은 `src/index.ts`를 import하지 않고, 쓰는 파일의 경로를 적는다.
- **Folder index files**: 폴더의 `index.ts`를 import하는 것은 이 규칙이 막지 않는다. 그 import가 파일 순환을 만들면 3절의 순환 규칙에 걸린다.

### 6. `BAIAlertDialog`의 자리

- **Location**: `BAIAlertDialog.tsx`를 `components/`에서 `app-shim/`으로 옮긴다. `app-shim/modal.tsx`가 확인 modal을 그릴 때 이 component를 쓴다.
- **Public name**: 패키지가 내보내는 이름 `BAIAlertDialog`와 `BAIAlertDialogProps`는 바꾸지 않는다.

### 7. 로그인 후 미리 읽기

- **Callback owner**: shell로 이어지는 로그인 route에서 `routes.tsx`가 `preload.ts`의 `preloadAfterSignIn`을 `onManagerSupported` prop으로 `STokenLoginBoundary`와 `LoginView`에 넣는다. `STokenLoginBoundary`에는 이 prop이 있고, `LoginView`에는 새로 만든다.
- **No direct import**: `components`는 `preload.ts`를 import하지 않는다. 미리 읽기를 부르는 시점은 [ADR 0052](0052-sign-in-block-on-an-unsupported-manager-version.ko.md)대로 manager 버전 검사를 통과한 뒤다.
- **Panel closing and preload**: `LoginView`의 `waitForMainLayout` prop은 남으며 로그인 패널을 닫는 시점만 정한다. `LoginView`는 `onManagerSupported`를 받은 경우에만 미리 읽는다. shell이 없는 로그인 route는 `waitForMainLayout={false}`를 넘기고 callback을 넘기지 않는다.
- **Replaced sentences**: ADR 0052의 Callers 항목과 [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md)의 "Login routes without the shell" 항목은 `waitForMainLayout`이 미리 읽기를 정한다고 적는다. 두 문서의 제목 아래 줄이 이 절이 그 부분을 대신한다고 알린다. 미리 읽기를 callback으로 옮기는 PR은 코드를 바꾸고 두 문서는 바꾸지 않는다.

## 대안과 기각 사유

- **Single utility tier**: `hooks`와 `helper`를 한 계층으로 두면 옮길 import가 줄어든다. 기각한다. `helper`의 함수가 hook 파일을 import하게 되어, React 밖에서 부르는 로그인 코드와 hook의 구분이 없어진다.
- **Base folder**: 바닥 파일을 `react/src/base/`에 모으면 lint 설정이 경로 하나로 끝나고 새 파일의 자리가 폴더로 보인다. 기각한다. `types/`, `app-shim`, `form-engine`을 import하는 파일 200개 이상을 고쳐야 한다.
- **All index files banned**: 모든 `index.ts` import를 막으면 barrel로 생기는 순환이 처음부터 없다. 기각한다. `hooks/index.ts`, `app-shim/index.tsx`처럼 코드를 직접 담은 파일까지 걸려 수백 개의 import를 고쳐야 한다.
- **Folder index ban in `components`**: `backend.ai-ui`의 `components/` 아래 `index.ts`까지 막으면 `fragments/`에서 생기는 순환도 입구 규칙 하나로 걸린다. 기각한다. `Table/index.ts`처럼 순환을 만들지 않는 폴더 index를 쓰는 파일까지 고쳐야 한다.
- **Cycle check only**: 입구 import를 따로 막지 않고 순환만 검사하면 규칙이 하나 줄어든다. 기각한다. 순환이 되기 전의 입구 import는 통과하고, 나중에 export 하나를 더한 PR에서 순환이 생긴다.
- **Shared tier for `app-shim`**: `app-shim`과 `components`를 한 계층으로 두면 옮기는 파일이 없다. 기각한다. `components`가 `app-shim`을 쓰므로 두 폴더가 서로를 import할 수 있게 된다.
- **Injected dialog**: `app-shim`이 dialog component를 provider에서 받으면 파일을 옮기지 않는다. 기각한다. `app-shim`을 쓰는 앱과 test가 component를 넣어 주어야 한다.
- **Preload file in `components`**: `preload.ts`를 `components/`로 옮기면 prop을 바꾸지 않는다. 기각한다. 로그인 화면이 앱 전체의 미리 읽기 목록을 계속 알게 된다.
- **Type import exemption**: type import를 방향에서 빼면 옮길 type이 없다. 기각한다. type이 component 파일에 남아 있으면 그 파일에 함수가 더해질 때 실행 시점의 역방향 import가 생긴다.

## Consequences

- **Placement answer**: 새 함수, 상수, type을 어느 폴더에 둘지 import하는 쪽의 계층으로 정할 수 있다.
- **One-way moves**: 아래 계층이 필요로 하는 함수, 상수, type은 component 파일과 hook 파일에서 나와야 하므로 파일 수가 늘어난다.
- **Direct paths**: `backend.ai-ui` 안에서는 import 경로가 길어지고, 파일을 옮기면 import하는 파일을 함께 고친다.
- **Unchecked rules**: 3절의 lint 규칙은 방향과 패키지 입구 import만 검사한다. 파일 순환과 4절의 자리는 review가 검사한다.

## 출처

- GitHub issue [#11969](https://github.com/lablup/backend.ai-webui/issues/11969), 2026-12-29 결정.
- 관련: [ADR 0024](0024-per-page-placement-by-usage-count.ko.md)(페이지 진입 파일 import), [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md), [ADR 0052](0052-sign-in-block-on-an-unsupported-manager-version.ko.md), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md), [ADR 0072](0072-rounded-size-conversion-value-banned.ko.md).

## 용어

| 용어        | 뜻                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| 계층        | 이 문서의 표 한 행에 적은 경로의 묶음이며, 위 행의 계층이 아래 행의 계층을 import한다.                 |
| 바닥 파일   | 다른 모든 계층이 import할 수 있고 위 계층을 import하지 않는 파일이다.                                  |
| 진입 파일   | 앱 시작, route, provider를 조립하는 파일이다. 페이지 진입 파일(`<Name>Page.tsx`)은 여기에 들지 않는다. |
| 패키지 입구 | `backend.ai-ui`가 export하는 이름을 모은 `packages/backend.ai-ui/src/index.ts`다.                      |
| 파일 순환   | 한 파일에서 import를 따라가면 그 파일로 돌아오는 것이다.                                               |
