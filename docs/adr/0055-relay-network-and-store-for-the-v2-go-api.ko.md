# 0055 — Relay network and store for the v2 Go API

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `data/schema.graphql`은 backend.ai `v2` 브랜치의 `api/schema.graphql`에서 `extend type` 블록을 기본 타입에 합친 schema이고, relay-compiler는 이 파일 하나만 읽는다. client directive(`@since`, `@sinceMultiple`, `@deprecatedSince`, `@deprecatedSinceMultiple`, `@skipOnClient`)는 없고, 어떤 문서나 컴포넌트도 manager 버전으로 필드를 고르지 않는다.
- 모든 요청은 서명 없이 로그인 세션 쿠키로 나간다. GraphQL은 `POST /api/admin/gql`, REST는 `/api/v2` 아래다. 구독 network는 없고 상태 변화는 [polling](#용어)으로 받는다.
- 에러는 GraphQL `errors[].extensions.code`나 REST problem+json의 `error_code`, `msg`로 읽는다. 둘 다 `{domain}_{operation}_{detail}` 모양이다.
- Relay store는 `Node`를 전역 `id`로, [비 Node id 타입](#용어)을 `<typename>:<uuid>`로 키를 만든다.
- 화면은 route query 하나와 colocated fragment로 읽고, `limit`과 `offset`으로 page를 넘기고, `useStatusPolling`으로 polling하고, mutation 뒤에는 7절 표대로 갱신하고, store 밖에서는 어디서나 `entityId`를 쓴다.

## Context

- **서버**: v2 Go manager는 GraphQL을 `POST /api/admin/gql`에서, REST를 `/api/v2/<entity>/...`에서 답한다. 개인 bearer token이나 로그인 세션 쿠키를 받고, keypair HMAC 서명과 `X-BackendAI-SessionID` 헤더는 받지 않는다(backend.ai BEP-1086, auth). `Subscription` 타입이 없고 polling을 권한다(BEP-1086, events).
- **이 결정 전**: `RelayEnvironment.ts`는 `/admin/gql`에 keypair로 서명했고, 보내기 전에 `graphql-transformer.ts`로 버전 gate 필드를 지웠고([ADR 0006](0006-version-gated-field-pairs-across-manager-versions.ko.md), [ADR 0010](0010-component-level-manager-version-gates.ko.md)), 구독을 `graphql-sse`로 받았고, 지운 필드를 `null`로 저장했다(`treatMissingFieldsAsNull`).
- **Store 키**: Relay 기본 `getDataID`는 타입과 상관없이 `id`를 쓴다. `Node`를 구현하지 않으면서 `id: UUID!`를 가진 v2 타입이 일곱 개다: `ResourcePresetAvailability`, `SessionScopeRef`, `AgentResourceScopeRef`, `ResourceAllocationScopeRef`, `PartialBulkFailure`, `TransitionHistory`, `AuditLog`. 같은 UUID를 가진 둘은 한 record를 나눠 쓰게 되고, `ResourcePresetAvailability`는 같은 프리셋이라도 입력마다 다른 값을 답한다.
- **Page 모양**: 검색은 `limit`, `offset`을 받아 `<X>Page { items, totalCount }`를 답한다. `Query` 필드 여덟 개(`adminAuditLogConnection`, `adminUsersConnection`, ...)만 cursor `<X>Connection`을 답하고, 생성 시각 순서로만 정렬되며 앞으로만 읽는다.

## 설계도

```mermaid
flowchart LR
  route["Route query<br/>useLazyLoadQuery"] -- "fragment ref" --> rows["행, 상태, 상세 fragment<br/>useFragment"]
  route -- "operation 글과 변수" --> env["RelayEnvironment<br/>createFetchFn, getDataID"]
  poll["useStatusPolling<br/>숨은 탭에서 멈춤"] -- "2초마다 nodes(ids)" --> env
  poll -- "30초마다 목록 다시 읽기" --> route
  env -- "newSignedRequest('POST', '/admin/gql')" --> client["backend.ai-client<br/>apiURL, _wrapWithPromise"]
  client -- "POST /api/admin/gql, 세션 쿠키" --> manager["v2 manager"]
  client -- "/api/v2/..., 세션 쿠키" --> manager
  manager -- "data와 errors[].extensions.code" --> client
  manager -- "problem+json error_code, msg" --> client
```

## Decision

### 1. Schema와 compiler

| 항목             | 값                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema           | `data/schema.graphql`. `node scripts/sync-v2-schema.mjs <backend.ai>/api/schema.graphql`이 `buildSchema`와 `printSchema`로 `extend type` 블록을 기본 타입에 합쳐 쓴다. relay-compiler는 schema 파일 안의 `extend type` 필드를 client extension으로 읽어 operation 글에서 뺀다. `relay-base.config.js`가 relay-compiler에 이 파일을 가리킨다 |
| Client directive | 없다. `data/client-directives.graphql`, `react/src/helper/graphql-transformer.ts`, `graphqlClientDirectives.ts`를 지웠다                                                                                                                                                                                                                    |
| 버전 gate        | 없다. schema에 있는 필드는 고르고 없는 필드는 고르지 않는다. `isManagerVersionCompatibleWith`와 `supports` 호출은 그 호출을 가진 화면과 함께 없어진다                                                                                                                                                                                       |

### 2. 요청

| 항목        | 값                                                                                                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL         | `Client.apiURL`: 두 연결 방식 모두 `/admin/gql`은 `<endpoint>/api/admin/gql`, `/server` 경로(로그인 endpoint)는 `<endpoint><path>`, 그 밖의 경로는 `<endpoint>/api/v2<path>`가 된다 |
| 자격        | `_wrapWithPromise`가 `credentials: 'include'`로 보낸다. `Authorization`, `X-BackendAI-Version`, `X-BackendAI-Date`, `X-BackendAI-SessionID` 헤더는 없다                             |
| Relay fetch | `createFetchFn`이 operation 글을 바꾸지 않고 `newSignedRequest('POST', '/admin/gql')`로 보내고 응답 본문 전체를 Relay에 넘긴다. 401은 `AuthorizationError`가 된다                   |
| 구독        | 없다. `createRelayEnvironment(fetch)`는 subscribe 함수 없이 network를 만들고, `graphql-sse`는 의존성이 아니다                                                                       |
| 도달 확인   | `Client.probeServer`가 로그인 전에 열린 경로 `/api/v2/app-configs/public/get`에 POST한다. problem+json 4xx도 응답으로 센다                                                          |
| 옛 경로     | `bai/no-func-path` lint 규칙이 `react`, `backend.ai-ui`, `backend.ai-client` 소스의 `/func` 경로 조각을 막는다                                                                      |

### 3. 에러

| 출처                   | 읽는 값                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| REST 4xx               | `_wrapWithPromise`가 problem의 `msg`를 `msg`와 `description`으로, `error_code`를 함께 던진다                                              |
| REST 5xx               | problem에 `msg`가 없고 `title`이 description이다                                                                                          |
| GraphQL, 2xx 아님      | `error_code`는 `errors[0].extensions.code`, `msg`는 `errors[0].message`다                                                                 |
| GraphQL 루트 필드 에러 | `Client.query`가 `error_code`와 함께 던진다. Relay는 `extensions.code`를 그대로 두고 `@catch`용으로 `extensions.rawErrorMessage`를 더한다 |

화면은 코드의 마지막 `_` 뒤 부분으로 문구를 고른다: `bad-request`, `unauthorized`, `forbidden`, `not-found`, `conflict`, `not-implemented`.

### 4. Scalar와 store 키

| Scalar                     | TypeScript                                                                    |
| -------------------------- | ----------------------------------------------------------------------------- |
| `UUID`, `DateTime`, `Date` | `string`                                                                      |
| `Decimal`                  | `string`. 계산은 `react/src/helper/big-number.ts`로 한다                      |
| `BigInt`                   | `number`(모든 `BigInt` 필드가 `Number.MAX_SAFE_INTEGER` 아래의 바이트 크기다) |
| `JSON`                     | `unknown`. 읽는 곳에서 좁힌다                                                 |

`RelayEnvironment.ts`의 `getDataID`는 `id`를 그대로 돌려주고, 맨 UUID인 경우만 `<typename>:<uuid>`로 바꾼다. 맨 UUID `id`는 비 Node 타입만 가진다. 보내기 전에 지우는 필드가 없으므로 `treatMissingFieldsAsNull`은 끈다.

키는 타입과 UUID만 담고 필드 인자는 담지 않는다. `ResourcePresetAvailability`처럼 입력(`projectId`, `resourceGroupId`)마다 값이 다른 비 Node 타입은 프리셋마다 record가 하나이고, 다른 입력으로 읽은 값이 그 record를 덮어쓴다. 이런 타입을 여러 입력으로 읽는 query는 입력마다 별칭을 두거나 path 기반 id로 나눈다. 이 일은 session launcher 작업이 한다.

### 5. 읽기와 page

- Route 하나에 `useLazyLoadQuery`가 하나 있고, 자식은 fragment를 받는다(`queryRef`, `{typeName}Frgmt`).
- 엔티티마다 구체 타입 위에 fragment 세 개를 둔다: 행 fragment, 상태 fragment(`id`, `state`, `desiredState`와 상태 표시에 필요한 것), 상세 fragment. 같은 record를 쓰므로 상태 fragment를 polling하면 행과 상세가 함께 바뀐다.
- 번호 page 표는 URL 상태로 `limit`, `offset`, `filter`, `orderBy`를 만들고 `items`를 plural fragment에 넘긴다. page 수는 `totalCount`로 센다. select와 "더 보기" 목록은 `useLazyPaginatedQuery`로 offset page를 이어 붙인다. `<X>Connection` 필드 여덟 개만 `usePaginationFragment`와 `@connection`을 쓴다.
- 관계 필드는 호출자가 대상을 읽을 수 없으면 null이므로 `@required(action: THROW)`를 두지 않는다.

### 6. Polling

`useStatusPolling`(`packages/backend.ai-ui/src/hooks/useStatusPolling.ts`)은 상태 fragment를 spread한 `nodes(ids)` query, 전이 중인 행의 Relay id, 목록 다시 읽기를 받는다.

| 항목         | 값                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| 목록         | 30초마다 `onStableTick`(`STABLE_POLL_INTERVAL_MS`)                                                             |
| 전이 중인 행 | 2초마다 `nodes(ids)`(`TRANSITION_POLL_INTERVAL_MS`), 요청 하나에 id 100개, 요청이 진행 중이면 그 주기는 건너뜀 |
| 숨은 탭      | 두 요청 모두 보내지 않는다(`useInterval`)                                                                      |
| `null` 응답  | `onVanished(ids)`: 그 행이 purge되었거나 더 이상 읽을 수 없다                                                  |

### 7. Mutation 뒤 갱신

| Mutation                         | 갱신                                                               |
| -------------------------------- | ------------------------------------------------------------------ |
| update, restore, 종료, 상태 요청 | 돌려받은 엔티티에 화면의 fragment를 spread한다. 다시 읽지 않는다   |
| partial bulk update, restore     | `successes`에 행 fragment를 spread하고 `failed`를 보인다           |
| create, soft delete, purge, link | 목록을 다시 읽는다                                                 |
| unlink                           | `purgedId @deleteRecord`. `totalCount`를 보이는 목록은 다시 읽는다 |

### 8. 식별자

| 쓰는 곳                                                                   | 값                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| URL, route 인자, select 값, filter, scope, mutation 인자, REST 호출       | `entityId`, 관계 행이나 field 행은 그 UUID 필드                        |
| Relay store, `@refetchable`, `node`/`nodes`, `@deleteRecord`, React `key` | `id`                                                                   |
| 금지                                                                      | `id`를 디코딩하거나 타입 이름으로 만드는 일(`toLocalId`, `toGlobalId`) |

## 대안과 기각 사유

- **v2 schema에 client directive 유지**: 한 문서로 옛 manager 화면도 동작한다. v2 브랜치는 서버 하나와만 통신하므로 모든 gate가 실행되지 않는 분기가 되어 기각했다.
- **v2와 옛 manager를 합친 schema**: 옛 문서가 계속 컴파일된다. Go 서버가 옛 필드를 답하지 않으므로 컴파일되는 화면도 실행 중 실패해서 기각했다.
- **`getDataID`에 비 Node 타입 목록을 명시**: 규칙이 타입을 이름으로 가리킨다. `id: UUID!`를 가진 비 Node 타입이 새로 생기면 누가 목록을 늘릴 때까지 record를 말없이 나눠 쓰게 되어 기각했다. UUID 모양 규칙은 그 경우도 덮는다.
- **Offset page 위의 `@connection` handler**: 모든 목록에서 `usePaginationFragment`가 동작한다. Relay 내부를 고쳐야 하고, 앞 행이 바뀌면 offset page가 행을 중복하거나 빠뜨려서 기각했다.

## Consequences

- 모든 화면의 문서가 v2 schema와 맞을 때까지 통합 브랜치에서 relay-compiler가 실패한다.
- `get_manager_version`과 화면의 버전 검사는 로그인과 영역 작업이 지울 때까지 남는다. 요청에는 영향이 없다.
- v2 경로가 없는 REST 호출은 메서드가 남고, 그 화면이 옮겨질 때까지 `/api/v2` 아래에서 404를 받는다.
- keypair 서명 헬퍼는 Electron 로컬 proxy(`src/wsproxy`)를 위해 `Client`에 남는다. 웹 앱의 어떤 요청도 쓰지 않는다.

## 출처

- #11969; backend.ai BEP-1086(v2 API: operations, auth, events), backend.ai `v2` 브랜치의 `api/AGENTS.md`. 2026-12-17 결정.
- 관련: [ADR 0006](0006-version-gated-field-pairs-across-manager-versions.ko.md), [ADR 0010](0010-component-level-manager-version-gates.ko.md), [ADR 0036](0036-component-unit-test-conventions.ko.md).

## 용어

| 용어            | 뜻                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------- |
| Polling         | 밀어 주는 갱신을 받는 대신 같은 query를 타이머로 다시 읽는 일                                      |
| 비 Node id 타입 | `Node`를 구현하지 않으면서 `id: UUID!` 필드를 가진 GraphQL 타입. 그 값은 그 타입 안에서만 고유하다 |
