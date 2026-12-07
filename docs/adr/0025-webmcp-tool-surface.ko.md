# 0025 — WebMCP tool surface

> 1절과 2절은 [ADR 0041](0041-webui-assistant-calls-page-webmcp-tools.ko.md)이 넓힌다. tool은 WebUI Assistant가 읽는 page registry에도 등록되고, active check는 두 대상 중 하나만 있어도 true다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- WebUI는 AI agent가 열린 tab을 읽고 조작할 수 있도록 [WebMCP](#용어) [tool](#용어)을 등록한다. 등록 경로는 브라우저가 구현한 `document.modelContext.registerTool` 하나이고, [polyfill](#용어)·[relay](#용어)·`@mcp-b/*` package·새 runtime npm dependency는 쓰지 않는다.
- tool은 production build에도 들어간다. `config.toml`의 `[general] enableWebMCP`는 기본으로 켜져 있고, 브라우저에 `document.modelContext`가 있을 때만 등록된다. 설정이 꺼져 있으면 WebUI 코드는 `document.modelContext`를 읽지도 않는다.
- tool이 하는 일은 읽기, 이동, form 채우기 세 가지다. WebUI는 생성·확인 action을 submit하는 tool과 삭제·종료 같은 destructive action을 여는 tool을 만들지 않는다.
- tool 이름은 `bai_`로 시작한다. page에 속한 tool은 `bai_list_visible_<noun>`, `bai_get_current_<noun>`, `bai_get_<noun>_filter`, `bai_prepare_<noun>` 네 모양 중 하나를 쓴다.
- 브라우저는 `inputSchema`를 강제하지 않는다. 그래서 BUI의 `useWebMCPTool`이 모든 입력을 `validateWebMCPInput`으로 검사하고, 잘못된 입력에는 예외 대신 `{ error: { code, message, issues } }`를 돌려준다.
- tool은 그 data를 이미 가진 component가 `useWebMCPTool`로 등록하고, 그 component가 unmount되면 [`AbortSignal`](#용어)로 등록이 풀린다.
- **Out of scope**: page별 tool 목록과 `bai_prepare_<noun>` tool의 구체적인 입력은 각 page의 Jira issue가 정한다.

## Context

- **What WebMCP is**: WebMCP는 web page가 JavaScript 함수를 tool로 브라우저에 알리고, 브라우저에 연결된 AI agent가 그 tool을 이름과 JSON 입력으로 부르게 하는 W3C community group 제안이다(webmachinelearning/webmcp). Chrome은 [origin trial](#용어)이나 `--enable-features=WebMCPTesting` flag가 켜졌을 때 `document.modelContext`를 노출한다. Chrome 153의 `navigator.modelContext`는 `undefined`다.
- **What the spec gives**: `registerTool(tool, { signal })`의 `tool`은 `name`, `description`, `inputSchema`(JSON Schema object), `execute`, 그리고 선택적인 `annotations`(`readOnlyHint`, `untrustedContentHint`, `consequentialHint`)로 이루어진다. 브라우저는 `execute`의 반환값을 JSON 문자열로 바꾼다. spec에는 `outputSchema`가 없다.
- **Earlier attempt**: FR-3764는 `@mcp-b` polyfill과 local relay, Vite plugin, dev CSP 예외로 dev server에서만 tool을 노출했다. 브라우저가 API를 직접 구현하면서 dependency 없이 production에서 같은 일을 할 수 있게 되었다.
- **Why the surface needs a rule**: page는 agent가 누른 버튼과 사람이 누른 버튼을 구별하지 못한다. 같은 agent가 tool도 부르고 page의 UI도 조작할 수 있으면, tool 앞에 둔 확인 dialog의 승인 버튼도 agent가 누를 수 있다(webmcp issue #288).
- **New pieces**: 이 결정은 BUI(`packages/backend.ai-ui`)에 둘을 더한다. `BAIWebMCPProvider`는 host가 넘긴 설정 값 `enabled`를 React context로 나르는 provider이고, `useWebMCPTool`은 component 하나가 tool 하나를 mount된 동안 등록하는 hook이다.

## 설계도

```mermaid
flowchart LR
  toml["config.toml<br/>[general] enableWebMCP"]
  init["initializeConfigOnce<br/>useWebUIConfig.ts"]
  atom["loginConfigState<br/>jotai atom"]
  root["DefaultProvidersForReactRoot"]
  provider["BAIWebMCPProvider"]
  owner["tool을 가진 component<br/>page 또는 app shell"]
  hook["useWebMCPTool<br/>side effect: 등록과 abort"]
  validate["validateWebMCPInput"]
  mc["document.modelContext<br/>브라우저"]
  agent["AI agent"]
  toml -- "refreshConfigFromToml로 parse" --> init
  init -- "store.set" --> atom
  atom -- "useLoginConfig().enableWebMCP" --> root
  root -- "enabled prop" --> provider
  provider -- "context의 enabled" --> hook
  owner -- "tool 정의와 최신 closure" --> hook
  hook -- "registerTool(tool, signal)" --> mc
  hook -- "unmount나 정의 변경 시 abort" --> mc
  agent -- "tool 이름과 JSON 입력" --> mc
  mc -- "execute(input)" --> hook
  hook -- "입력 검사" --> validate
  hook -- "검사를 통과한 입력" --> owner
```

## Decision

### 1. 브라우저의 native API만 쓴다

- **Entry point**: `useWebMCPTool`은 `document.modelContext.registerTool(tool, { signal })`로만 tool을 등록한다. BUI의 `getWebMCPModelContext()`가 `document.modelContext`와 그 `registerTool` 함수가 있는지 확인한다.
- **No dependency**: WebUI는 polyfill, relay, `@mcp-b/*` package, 새 runtime npm dependency를 들이지 않는다. API 타입은 `packages/backend.ai-ui/src/components/provider/BAIWebMCPProvider/types.ts`에 손으로 적은 최소한의 선언이다.
- **No outputSchema**: tool 작성자는 spec에 없는 `outputSchema`를 tool 정의에 넣지 않는다. 반환 모양은 tool의 `description`이 설명한다.

### 2. 설정과 feature detection이 모두 켜져야 등록한다

- **Config key**: 설정 이름은 `config.toml`의 `[general] enableWebMCP`이고 기본값은 `true`다. Backend.AI webserver는 고정 template으로 `/config.toml`을 만들어 이 key를 넘기지 못하므로, 기본을 켜 두어야 webserver 배포에서도 tool을 쓸 수 있다. `react/src/helper/loginConfig.ts`의 `refreshConfigFromToml`이 이 값을 `LoginConfigState.enableWebMCP`로 읽는다. key가 없거나 값이 boolean `true`이면 켜지고, `false`와 따옴표로 감싼 문자열은 꺼짐이다. `applyConfigToClient`가 로그인 때 `baiClient._config.enableWebMCP`에 복사한다. `config.toml.sample`에 설명이 있다.
- **Provider**: `DefaultProvidersForReactRoot`가 `useLoginConfig()?.enableWebMCP`를 `BAIWebMCPProvider`의 `enabled` prop으로 넘긴다. provider가 없는 tree에서 `enabled`는 `false`다.
- **Check order**: `useWebMCPTool`은 `enabled`가 `false`이면 `document.modelContext`를 읽지 않는다. `enabled`가 `true`이면 `document.modelContext`를 읽어 API가 있는지 확인하고, 없으면 아무것도 등록하지 않는다.
- **Active check**: tool이 쓸 data를 얻으려고 query나 계산을 해야 하는 component는 `useBAIWebMCPActive()`가 `false`일 때 그 hook을 부르지 않는다. `useBAIWebMCPActive()`는 위 두 조건을 같은 순서로 확인한다.

### 3. 이름은 `bai_` prefix와 정해진 모양을 따른다

| 모양                      | 하는 일                                                    | 예                         |
| ------------------------- | ---------------------------------------------------------- | -------------------------- |
| `bai_list_visible_<noun>` | 지금 화면에 그려진 page의 행을 현재 정렬 순서로 돌려준다   | `bai_list_visible_session` |
| `bai_get_current_<noun>`  | 열려 있거나 선택된 항목 하나를 돌려주고, 없으면 `null`이다 | `bai_get_current_vfolder`  |
| `bai_get_<noun>_filter`   | page가 URL에 둔 filter·정렬·page 상태를 돌려준다           | `bai_get_session_filter`   |
| `bai_prepare_<noun>`      | 생성·수정 form을 열고 값을 채운다. submit하지 않는다       | `bai_prepare_session`      |

- **Noun**: `<noun>`은 snake_case 단수형이고, schema의 resource 이름을 쓴다(`session`, `vfolder`, `deployment`, `model_card`).
- **App shell tools**: 특정 page에 속하지 않는 tool은 짧은 동사구로 이름을 짓는다. FR-4073이 `bai_whoami`, `bai_get_current_page`, `bai_navigate`를 app shell에 두고, #11476이 `bai_list_images`를 더한다. 이 tool은 현재 project가 session에 쓸 수 있는 이미지를 tool이 불릴 때만 `scopedImagesV2`로 읽는다(scope: 다른 이미지 선택기처럼 현재 domain, 현재 project, public registry를 OR로 묶는다, ALIVE 이미지, launcher처럼 private 이미지와 다른 사용자가 session에서 commit한 이미지는 제외). 각 이미지는 `bai_prepare_session`이 받는 `registry/namespace:tag@architecture` 형식과 함께 열 수 있는 app(`ai.backend.service-ports`), tag의 version, 지원 accelerator, resource limit을 담는다. ImageV2에는 agent에 설치되었는지를 나타내는 field가 없어서(#10300), launcher의 이미지 선택기와 달리 아직 어느 agent도 받지 않은 이미지도 목록에 들어간다.
- **Pending**: page가 새 page나 filter를 아직 불러오는 동안 화면의 행은 이전 결과다. 그동안 `bai_list_visible_<noun>`, `bai_get_<noun>_filter`, `bai_get_current_<noun>`의 결과에는 `pending: true`가 붙고, agent는 다시 부른다. page가 넘기는 값만으로는 부족하다. 같은 page 안의 `bai_navigate` 뒤에는 router의 search가 먼저 바뀌고, page의 URL 상태와 `useDeferredValue`는 아직 이전 view에 머물 수 있다. 그래서 `usePageReadTools`는 `window.location.search`가 행을 그린 search와 다를 때, 또는 URL에 있는 param이 page가 그린 view 상태와 다를 때(`viewLagsUrl`)도 `pending`을 붙인다. Users와 Credentials page는 같은 view를 새로 고치는 동안에도 `pending`을 보고하므로, `pending`은 다시 부르라는 뜻이지 view가 바뀌었다는 뜻이 아니다.
- **Unique names**: tool 작성자는 같은 이름의 tool이 두 component에서 동시에 mount되지 않도록 등록 위치를 고른다. 브라우저가 중복 이름을 거절하면 `useWebMCPTool`은 `useBAILogger`로 경고만 남긴다. 이름에 project나 tab을 넣어 중복을 피하지 않는다.

### 4. tool은 읽기, 이동, form 채우기만 한다

| 허용                                                  | 금지                                                       |
| ----------------------------------------------------- | ---------------------------------------------------------- |
| component가 이미 화면에 그린 data와 URL 상태를 읽는다 | 생성·수정·확인 action을 submit한다                         |
| app 안의 다른 page나 항목으로 이동한다                | 삭제, purge, 종료, revoke 같은 destructive action을 부른다 |
| form이나 modal을 열고 값을 채운다                     | page 안의 확인 dialog를 조건으로 위 두 가지를 허용한다     |

- **Enforced by the tool list**: WebUI는 submit이나 삭제를 부르는 `execute`를 만들지 않는 것으로 이 규칙을 지킨다. agent가 UI의 승인 버튼을 누를 수 있어도, tool을 불러서는 그 action이 일어나지 않는다.
- **Prepare description**: `bai_prepare_<noun>`의 `description`은 form을 submit하지 않으며 submit은 사람이 한다고 적는다.
- **Hand-off by link**: agent는 보통 사용자가 볼 수 없는 자기 browser에서 일한다. 그래서 `bai_prepare_<noun>`은 채운 form을 그대로 여는 `webui_url`을 돌려주고, 사용자는 그 link를 자기 browser에서 열어 확인한 뒤 직접 submit한다. form 상태는 URL에 담고, 비밀 값은 담지 않는다.
- **Agent-filled marker**: `bai_prepare_<noun>`이 연 form의 URL에는 `agentPrefill` parameter가 붙고, page는 그 parameter가 있을 때 "AI agent가 채운 form이니 확인 후 submit하라"는 알림을 보여준다. `bai_navigate`는 form 상태 parameter(`formValues`)를 담은 경로를 거절한다(`use_prepare_tool`). 그래야 알림 없이 채워진 form이 생기지 않는다.
- **Applied and unverified**: `bai_prepare_<noun>`의 `applied`에는 입력 그대로 들어간 값과 form에서 다시 읽어 확인한 값만 둔다. form의 규칙이나 server가 바꿀 수 있는 값은 `unverified`에 둔다. 채울 값이 하나도 없으면 form을 열지 않는다.
- **Link warnings**: `webui_url`이 6000자를 넘으면 `warnings: [{ field, reason }]`에 그 사실을 담는다. form 값에 대한 말이 아니라 link 자체의 문제이므로 `unverified`와 나눈다. 6000은 aiohttp와 nginx의 기본 8 KB request line 아래로 잡은 값이고, 실제 배포에서 재지는 않았다.
- **Secrets stay out of the link**: `webui_url`은 form 값을 평문으로 싣고 채팅과 browser 기록을 거쳐 간다. 그래서 사람이 쓴 text를 받는 입력(`startupCommand` 등)의 설명은 비밀값을 넣지 말라고 적고, 비밀값은 사용자가 launcher의 환경 변수에 직접 넣게 한다. launcher도 사람이 입력한 form을 같은 방식으로 URL에 동기화하므로, 이 경고는 새 노출 경로가 아니라 그 link가 채팅으로 건너간다는 점에 대한 것이다.
- **Next step**: `nextStep`은 결과로 무엇을 할지 말한다. `rejected`가 있으면 필드를 고쳐 다시 부르거나 적용되지 않은 값을 사용자에게 알리라고 하고, link를 넘기라고 하지 않는다. `rejected`에 image가 있으면 form은 이미 launcher가 고른 다른 image로 바뀐 상태이므로 이 문구가 그 사실도 함께 말한다.
- **No extra data**: tool은 자기를 등록한 component가 화면에 그리는 data만 돌려준다. 권한 때문에 화면에 없는 field를 tool을 위해 더 가져오지 않는다.
- **Catalog lookups**: 예외는 하나다. 사용자가 WebUI 어딘가에서 이미 고를 수 있는 목록을, tool이 불릴 때 읽기 전용으로 조회하는 경우다. 이 목록은 tool의 component가 화면에 그리지 않아도 된다. `bai_list_images`가 이렇게 session launcher의 이미지 선택지를 돌려주므로 agent는 이미지 이름을 추측하지 않는다. 이런 조회는 그 화면이 보여 주는 선택지를 읽되(그에 맞는 최신 query로 읽으므로, 그 query에 대응하는 filter가 없으면 목록이 조금 다를 수 있다), 그 화면이 사용자에게 보이지 않는 field는 돌려주지 않는다. 민감할 수 있는 data(다른 사용자, credential, secret, quota)는 이 예외에 들지 않으며, 그런 data와 모든 mutation은 위 규칙을 따른다.
- **No login by URL**: `bai_navigate`는 `sToken`이나 `stoken` parameter가 붙은 경로를 거절한다(`path_not_allowed`). 이 parameter는 도착하는 것만으로 login을 시작하기 때문이다.

### 5. tool은 입력을 스스로 검사한다

`validateWebMCPInput(schema, input)`는 평평한 object schema만 다룬다. `WebMCPInputSchema` 타입이 이 부분집합만 허용하므로 중첩 object, array, `oneOf`는 컴파일되지 않는다.

| keyword                       | 검사                                                |
| ----------------------------- | --------------------------------------------------- |
| `type`                        | `string`, `integer`, `number`(유한한 수), `boolean` |
| `enum`                        | `string`과 수 property에서 값이 목록 안에 있는지    |
| `required`                    | 목록의 key가 `undefined`가 아닌지                   |
| `minimum`·`maximum`           | 수의 범위                                           |
| `minLength`·`maxLength`       | 문자열 길이                                         |
| `additionalProperties: false` | 선언하지 않은 key가 없는지                          |

- **Input forms**: 문자열 입력은 먼저 JSON으로 parse한다. `undefined`, `null`, 그리고 parse 결과가 `null`인 입력은 `{}`로 본다.
- **Always on**: `useWebMCPTool`이 `execute`를 부르기 전에 항상 검사한다. 여러 property 사이의 규칙(예: 둘 중 하나만)은 tool의 `execute`가 직접 확인한다.
- **Closed schemas**: `WebMCPInputSchema` 타입이 `additionalProperties: false`를 필수로 요구한다. 그래야 agent가 잘못 쓴 key가 조용히 무시되지 않고 error로 돌아간다.

### 6. 실패는 구조화된 error로 돌려준다

| `code`                                         | 누가 돌려주는가  | 언제                                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_input`                                | `useWebMCPTool`  | `validateWebMCPInput`이 거절했다. `issues: [{ path, message }]`가 붙는다                                                                                                                                                                                                     |
| `execution_failed`                             | `useWebMCPTool`  | 입력 검사나 `execute`가 예외를 던졌거나, 반환값을 JSON으로 바꿀 수 없거나, 바꾼 결과가 `undefined`다. `message`에는 예외나 client와 Relay가 던지는 plain object의 `message`, `msg`, `title` 중 처음 나온 문자열을 담고, 셋 다 없으면 고정된 문구를 담는다                    |
| `tool_unavailable`                             | `useWebMCPTool`  | 등록이 끝난 뒤의 호출이다. component가 `null` tool을 넘기게 되었거나, unmount되었거나, gate가 꺼졌다                                                                                                                                                                         |
| `page_forbidden`·`page_not_found`·`page_error` | `bai_navigate`   | page 대신 route error 화면이 떴다. 화면은 `RouteErrorContent`가 `routeErrorScreenAtom`에 남기는 종류(`forbidden`·`not_found`·`error`)로 판단하고, `bai_get_current_page`는 같은 값을 `errorScreen`으로 돌려준다. 그 화면이 있는 동안 tab 제목은 page 이름 대신 화면 제목이다 |
| 그 밖의 snake_case 문자열                      | tool의 `execute` | tool이 자기 규칙으로 거절했다. `webMCPError(code, message)`로 만든다                                                                                                                                                                                                         |

- **Shape**: 모든 error는 `{ error: { code, message, issues? } }`이다(`WebMCPErrorResult`).
- **Success shape**: 성공한 호출은 camelCase key를 가진 JSON object 하나를 돌려준다.
- **Link key**: 사람에게 건넬 절대 URL은 `webui_url` key에 담는다. `bai-agent` CLI의 query 결과 행이 같은 이름을 쓰므로, agent는 CLI와 browser 어느 쪽에서 받았든 같은 key를 사용자에게 건넨다. camelCase 규칙의 유일한 예외다.

### 7. annotation은 정해진 조건에서만 단다

| annotation                   | 다는 tool                                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| `readOnlyHint: true`         | 읽기만 하는 tool. 이동과 form 채우기 tool은 달지 않는다                                               |
| `untrustedContentHint: true` | 이름, email, 설명, project 이름처럼 사용자가 쓴 text를 반환값에 담는 tool                             |
| `consequentialHint`          | 쓰지 않는다. 4항 때문에 되돌릴 수 없는 결과를 내는 tool이 없고, `WebMCPToolAnnotations` 타입에도 없다 |

- **Description is page content**: agent는 tool의 `description`도 page가 보낸 신뢰할 수 없는 내용으로 받는다. tool 작성자는 `description`에 사용자가 쓴 data를 넣지 않는다.

### 8. data를 가진 component가 등록하고, unmount가 등록을 푼다

- **Owner**: tool은 그 data나 그 form의 열림 상태를 이미 가진 component가 `useWebMCPTool(tool)`로 등록한다. `bai_prepare_<noun>`은 form을 여는 state를 가진 page component가 등록한다. component는 tool을 등록하려고 새 query를 보내지 않는다. 예외는 하나다. `bai_prepare_<noun>`은 agent가 이름으로 준 참조(예: mount할 folder)를 호출 시점에 읽기 전용 query로 찾을 수 있다. 등록만으로는 요청이 나가지 않고, 입력한 이름과 사용자가 그 form에서 고를 수 있는 범위로 조건을 좁힌다.
- **Lifetime**: `useWebMCPTool`은 등록할 때 만든 `AbortController`를 unmount 때 abort한다. route가 바뀌면 이전 page의 tool이 사라지고 새 page의 tool이 등록된다.
- **Re-registration**: `name`, `description`, `inputSchema`, `annotations` 중 하나가 바뀌면 `useWebMCPTool`은 이전 등록을 abort하고 다시 등록한다.
- **Latest closure**: 브라우저는 effect가 끝난 한참 뒤에 `execute`를 부르므로 `useWebMCPTool`은 BUI의 `useEventNotStable`로 안정적인 `execute`를 만든다(`useEffectEvent`는 effect 안에서만 안전하다). 이 hook은 layout effect에서 최신 closure로 바꾸므로 `execute`는 항상 최신 render의 값을 읽고, 값만 바뀌어서는 다시 등록되지 않는다.
- **Not ready**: 아직 준비되지 않은 tool은 component가 `null`을 넘겨 등록하지 않는다.

## 대안과 기각 사유

- **Polyfill and local relay**: `@mcp-b/global` polyfill과 `@mcp-b/webmcp-local-relay`로 API가 없는 브라우저에서도 tool을 노출하는 형태이고, FR-3764가 dev server에서 쓴 방식이다. 어느 브라우저에서든 동작하는 것이 장점이다. 기각한 이유는 runtime dependency와 relay용 CSP 예외(`frame-src blob:`)를 production 번들과 CSP에 넣어야 하기 때문이다.
- **Approval dialog for destructive tools**: 삭제 tool을 두고 실행 전에 page가 확인 dialog를 띄우는 형태다. agent가 할 수 있는 일이 넓어지는 것이 장점이다. 기각한 이유는 Context의 마지막 항목대로 그 dialog가 사람의 승인을 보장하지 못하기 때문이다.
- **Schema validation library**: ajv나 zod로 입력을 검사하는 형태다. JSON Schema 전체를 다룰 수 있는 것이 장점이다. 기각한 이유는 tool 입력이 평평한 object로 충분하고, 그 부분집합을 위해 runtime dependency를 들일 이유가 없기 때문이다.
- **Build-time flag**: `VITE_WEBMCP` 같은 build 변수로 켜는 형태다. 꺼진 build에서 코드가 빠지는 것이 장점이다. 기각한 이유는 배포된 번들 하나를 site마다 켜고 끌 수 없기 때문이다. 운영자가 켜고 끄는 WebUI 기능(`enableModelFolders`, `enableReservoir` 등)은 모두 `config.toml`의 `[general]`에 있다.

## Consequences

- **On by default**: key가 없는 배포도 tool을 등록하지만, WebMCP를 구현한 브라우저에서만 보인다. 끄려면 정적 `config.toml`에 `enableWebMCP = false`를 쓴다. webserver가 만드는 `/config.toml`에는 이 key가 없어서 webserver 배포는 지금 끌 수 없고, 끄는 경로가 필요해지면 webserver template에 key를 더한다. 꺼진 배포에서 `useWebMCPTool`은 context를 읽고 effect에서 바로 돌아가며 브라우저 API에는 닿지 않는다.
- **Browser support**: WebMCP를 구현한 브라우저에서만 tool이 보인다. 지금은 origin trial이나 feature flag를 켠 Chrome이다.
- **Writes stay manual**: agent가 form을 채워도 submit은 사람이 누른다. 사람 없이 끝나는 쓰기 자동화는 이 tool들로 만들 수 없다.
- **Plugin risk**: System Settings의 `pluginLogin` / `pluginPage`가 불러오는 제3자 JavaScript도(ADR 0028) 같은 page에서 `document.modelContext.registerTool`을 부를 수 있다. 이 ADR의 규칙은 WebUI 저장소의 코드에만 적용된다. 운영자가 plugin이 등록하는 tool을 확인한다.
- **Flat inputs only**: 복잡한 입력이 필요한 tool은 입력을 여러 개의 평평한 property로 나누거나 tool을 나눈다.

## 출처

- Jira: FR-4071 (epic), FR-4072 (이 결정과 BUI·설정 코드), FR-4073 (app shell tool).
- webmachinelearning/webmcp의 `index.bs`(2026-09-18에 확인)와 webmcp issue #288.
- 이전 시도: FR-3764, commit `c82dc64f6`.
- 결정일: 2026-09-25.
- 관련: [ADR 0001](0001-explicit-project-prop-contract.md)은 전역으로 mount되는 component가 현재 project를 읽는 방식을 정한다. `.claude/rules/destructive-confirmation.md`는 사람이 하는 destructive action의 확인 방식을, `.claude/rules/use-effect-event.md`는 `useEffectEvent`의 규칙을 정한다.

## 용어

| 용어         | 뜻                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| WebMCP       | web page가 JavaScript로 tool을 등록하고 브라우저에 연결된 AI agent가 그 tool을 부르게 하는 W3C community group 제안이다. 진입점은 `document.modelContext`다. |
| tool         | `name`, `description`, `inputSchema`, `execute`로 이루어진 등록 단위다. agent는 이름과 JSON 입력으로 tool을 부르고, `execute`의 반환값을 JSON으로 받는다.    |
| polyfill     | 브라우저에 없는 API를 page의 JavaScript로 흉내 내 채워 넣는 library다. FR-3764는 `@mcp-b/global`로 `document.modelContext`를 채웠다.                         |
| relay        | page 밖의 MCP client와 page의 tool을 이어 주는 별도 process와 page 안의 embed다. FR-3764는 `@mcp-b/webmcp-local-relay`를 썼다.                               |
| origin trial | Chrome이 실험 기능을 특정 site에 token으로 미리 열어 주는 제도다.                                                                                            |
| AbortSignal  | `AbortController`가 만드는 web 표준 객체다. `registerTool`에 넘긴 signal을 abort하면 브라우저가 그 tool의 등록을 푼다.                                       |
