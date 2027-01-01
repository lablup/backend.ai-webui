# 0077 — Personal ingress tokens issued on demand

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 채팅과 WebUI 도우미는 토큰이 필요한 주소의 배포에 쓸 본인용 [access token](#용어)을 발급한다. 사용자는 토큰을 입력하거나 만들지 않는다.
- 그 토큰을 요청에 붙이는 코드는 `createIngressFetch` 하나다.
- 토큰 원문은 모듈 하나의 메모리에만 있다.

## Context

- **Token text shown once**: manager는 토큰을 만들 때만 원문을 답하므로 저장한 연결은 원문을 다시 읽을 수 없다.
- **Two purposes**: [ingress gateway](#용어) group은 `AUTHENTICATED` 주소의 요청을 토큰으로 받고, `PUBLIC` 주소의 요청은 `Authorization` header까지 그대로 앱에 넘긴다.
- **One 401**: `AUTHENTICATED` 주소는 토큰이 없거나 만료, 삭제된 경우와 사용자가 수정 권한을 잃은 경우 모두 이유를 나누지 않고 401로 답한다.

## 설계도

```mermaid
flowchart LR
  callers["ChatCard, WebUI Assistant"] -- "createIngressFetch(access)" --> fetch["helper/ingressTokenFetch.ts"]
  fetch -- "createMyIngressAccessToken, purgeIngressAccessToken" --> manager["Manager"]
  fetch -- "Authorization: Bearer token" --> app["AUTHENTICATED 주소"]
  callers -- "토큰 없는 fetch" --> other["PUBLIC 주소, 다른 origin"]
```

## Decision

### 1. One fetch adds the token

| 항목     | 값                                                                                                             |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| Access   | `ingressAccessOf(deployment.url, deployment.ingressFrontends.items)`: `url`이 `deployment.url`과 같은 frontend |
| Token    | 열린 주소의 `ingressGatewayGroupPurpose`가 `AUTHENTICATED`인 경우만                                            |
| Request  | 요청의 origin이 그 `url`의 origin인 경우만                                                                     |
| Lifetime | 24시간. 끝나기 5분 전부터 브라우저 시계 기준으로 새로 바꾼다                                                   |
| 401      | 새 토큰 하나를 발급해 같은 요청을 한 번 다시 보낸다. 두 번째 401은 그대로 돌려준다                             |
| Issue    | ingress마다 한 번에 하나이며 채팅 칸과 도우미가 함께 쓴다                                                      |
| Purge    | 교체된 토큰. 로그아웃할 때는 발급한 모든 토큰과, 발급 중이던 토큰은 도착하는 대로. 답을 기다리지 않는다        |
| Failure  | `IngressTokenError`: `_forbidden` code는 권한 이유나 act-as 이유, 그 밖에는 서버의 message                     |

열린 주소는 frontend에 `previousAddress`가 있으면 그 주소이고(`url`이 아직 그 주소다), 없으면 frontend 자체다. `url`과 같은 frontend가 없으면 토큰을 붙이지 않는다.

### 2. The token stays in memory

토큰 원문은 Web Storage, `userConfig`, Relay store(mutation의 `updater`가 field를 비운다), URL, log, query key, `useChat` id에 넣지 않는다. key와 id는 ingress ID를 쓰므로 토큰이 바뀌어도 대화가 남는다. `globalThis.backendaiclient`가 다른 객체가 되면 토큰을 버린다.

저장한 도우미의 배포 연결에는 base URL과 배포 ID가 있다. 주소와 ingress는 배포에서 다시 읽는다.

## Rejected alternatives

- **Paste or create button**: 사용자가 쓸 토큰을 고른다. 새로고침할 때마다 다시 입력해야 해서 버렸다.
- **Token in `sessionStorage`**: 새로고침해도 남는다. 페이지의 script가 읽을 수 있고 다시 발급하는 데 요청 하나면 되어 버렸다.
- **Token for every deployment address**: 용도를 읽지 않아도 된다. `PUBLIC` 주소는 header를 앱에 넘겨 앱이 사용자의 토큰을 받으므로 버렸다.

## Consequences

- 배포 주소를 부르는 새 코드는 `createIngressFetch`로 요청을 보낸다.
- 새로고침이나 닫은 tab이 남긴 토큰은 만료될 때까지 남는다.
- 로그아웃의 purge는 되는 만큼만 한다. session이 끝나며 보낸 것이나 그 뒤에 도착한 토큰의 것은 거부될 수 있고, 그 토큰은 만료될 때까지 남는다.
- 다른 origin으로 가는 redirect는 Fetch 표준대로 브라우저가 `Authorization`을 빼는 것에 기댄다.

## Sources

- #11969.
- 결정 날짜: 2026-12-31.
- 관련: [ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md), [ADR 0041](0041-webui-assistant-calls-page-webmcp-tools.ko.md).

## 용어

| 용어            | 뜻                                                                                   |
| --------------- | ------------------------------------------------------------------------------------ |
| Access token    | ingress 하나의 모든 주소에 요청을 허용하는 비밀 값. 본인용 토큰은 사용자가 기록된다. |
| Ingress         | 앱 하나를 여는 엔티티. 그 주소 하나가 ingress frontend다.                            |
| Ingress gateway | 주소를 여는 클러스터의 입구. 그 group이 주소의 용도를 정한다.                        |
