# 0064 — Chat history per account in IndexedDB

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- WebUI는 채팅 기록을 브라우저의 IndexedDB database `backendaiwebui.chat_history`에 저장한다. 지금까지는 기록 전체를 localStorage 값 하나에 두었고, 브라우저는 한 사이트가 localStorage에 저장하는 전체를 약 5 MB로 제한한다.
- 모든 record는 [owner](#용어), 즉 server와 로그인한 사용자에 속한다. 채팅 page는 로그인한 owner의 기록을 연다.
- 채팅 하나가 record 하나이고, 메시지에 들어 있는 첨부 파일은 따로 record가 된다. 메시지를 저장하면 그 채팅과 새 첨부 파일만 쓴다.
- 채팅 page가 읽고 바꾸는 것은 메모리에 있는 [chat history store](#용어)다. store는 변경을 IndexedDB에 쓰고, `BroadcastChannel`로 다른 탭에 알린다.
- 기록에는 owner별 한도와 브라우저 전체 한도가 있다. 한도를 넘으면 가장 오래된 채팅의 첨부 파일부터 지우고, 그다음 가장 오래된 채팅을 지우며, 사용자에게 한 번 알린다.
- 범위는 `react/`의 채팅 page다. 기록은 브라우저에만 있고 manager는 아무것도 저장하지 않는다.

## Context

- **Size**: 채팅에 첨부한 이미지는 메시지 안에 `data:` URL로 저장된다. 사진 몇 장이면 localStorage 한도가 차고, 그때부터 기록에서 첨부 파일이나 채팅 전체가 빠진다.
- **Cost of a save**: 기록이 JSON 값 하나였기 때문에, 메시지를 저장할 때마다 main thread가 모든 채팅을 다시 serialize했다.
- **Synchronous readers**: 채팅 page는 render 중에 기록을 읽었다. IndexedDB는 비동기로 답하므로, 메모리에 없는 채팅은 기다려야 한다.
- **Growing history while a reply streams**: 사용자가 다른 채팅으로 옮긴 뒤에 답변이 끝날 수 있고, 탭 두 개가 같은 채팅을 열 수 있다. 저장은 화면에 있는 버전이 아니라 채팅의 가장 새로운 버전에서 시작해야 한다.
- **Account settings**: [ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md)는 계정의 개인 설정을 manager app config에 저장한다. 그 문서는 작고, 로그인할 때 통째로 읽고 바뀔 때마다 통째로 쓴다. 채팅 기록은 수백 MB까지 커지고 메시지마다 바뀌므로 거기에 두지 않는다.

## 설계도

```mermaid
flowchart LR
  page["ChatPage<br/>useChatHistoryStore, useHistory"]
  subgraph tab["탭 하나"]
    store["chatHistoryStore.ts<br/>owner마다 store 하나, 메모리"]
    db["chatHistoryDB.ts<br/>한도와 삭제"]
  end
  idb["IndexedDB<br/>summaries, chats, attachments"]
  other["chatHistoryStore.ts<br/>다른 탭"]
  legacy["localStorage<br/>이 owner의 entry"]
  page -- "chat id: 메모리에 없을 때만 기다림" --> store
  store -- "채팅과 summary" --> page
  page -- "바뀐 채팅" --> store
  store -- "한 번에 채팅 하나" --> db
  db -- "record와 새 첨부 파일" --> idb
  idb -- "시작할 때 summary, 열 때 채팅" --> db
  store -- "BroadcastChannel: owner, chat id, summary" --> other
  legacy -- "한 번 가져온 뒤 삭제" --> store
```

## Decision

### 1. 기록의 owner

- **Owner string**: `getChatHistoryOwner`가 `<server>|<user UUID>`를 만든다. server는 endpoint의 origin과 path이며 끝의 slash는 뺀다.
- **Act-as tabs**: act-as 탭은 `|act-as|<admin user UUID>`를 붙이므로, 그 채팅은 별도의 기록에 남는다.
- **Entry without an owner**: localStorage 값 `backendaiwebui.cache.chat_history`에는 계정이 적혀 있지 않다. 처음 열리는 store가 이 값을 지우고, 그 안의 채팅은 가져오지 않는다.
- **Entry of an owner**: `backendaiwebui.cache.chat_history.<owner>` 값은 같은 채팅을 `[id, chat]` 쌍의 배열로 담는다. 그 owner의 store가 한 번 가져오고 지운다. localStorage를 유지하는 release branch는 이 형식으로 쓴다.

### 2. Record

| object store  | key                             | 값                                                                                    |
| ------------- | ------------------------------- | ------------------------------------------------------------------------------------- |
| `summaries`   | `[owner, id]`                   | 기록 목록에 보이는 것(`id`, `label`, `updatedAt`)과 text 크기, 첨부 파일 크기         |
| `chats`       | `[owner, chatId]`               | 채팅. 메시지 안의 첨부 파일 자리에는 `attachment:<id>`가 있다                         |
| `attachments` | `[owner, chatId, attachmentId]` | `data:` URL 문자열. id는 panel, message, part의 위치, URL의 길이와 글자 32개로 만든다 |

- **Missing attachment**: 첨부 파일 record가 없는 채팅은 빈 `url`로 읽힌다. 메시지 목록은 이미 이를 저장되지 않은 첨부 파일로 보여 준다.
- **Token**: `provider.apiKey`는 record에 넣지 않는다. 채팅을 열면 chat card가 deployment의 token을 조회한다. 다른 tab이 chat을 바꾸면, 이 tab은 panel의 agent, deployment, endpoint URL이 모두 같을 때만 그 panel의 token이나 key를 유지한다.

### 3. 메모리 우선

- **Order of a change**: store는 메모리를 바로 바꾸고 쓰기를 queue에 넣는다. 쓰기는 한 번에 하나씩 실행되고, queue에 있던 쓰기는 채팅의 가장 새로운 버전을 쓴다.
- **Failed write**: 채팅은 메모리에서 계속되고, 이 브라우저가 기록을 저장할 수 없다고 사용자에게 한 번 알린다. 메시지 전송은 쓰기 결과와 관계없다.
- **Other tabs**: 쓰기가 끝나면 store가 owner, chat id, summary를 보낸다. 그 채팅을 메모리에 가진 탭은 다시 읽는다. 아직 쓰지 않은 자기 변경이 있으면 다시 읽지 않고, 그 변경을 다음에 저장한다.
- **Waiting for a chat**: `useChatHistoryStore`는 채팅이 메모리에 없을 때만 suspend한다. `ChatPage`가 chat id를 defer하므로 다음 채팅을 읽는 동안 열려 있던 채팅이 화면에 남고, 300 ms 뒤에 흐려진다.

### 4. 한도

| 한도               | 값              | 지우는 것                                                                |
| ------------------ | --------------- | ------------------------------------------------------------------------ |
| owner 하나         | 200,000,000자   | 그 owner의 가장 오래된 채팅의 첨부 파일, 그다음 오래된 채팅              |
| 모든 owner         | 500,000,000자   | 같은 순서로, 모든 owner에서                                              |
| 브라우저가 가득 참 | 브라우저가 정함 | 저장에 필요한 만큼 같은 순서로 한 번, 그다음 저장하려는 채팅의 첨부 파일 |

- **Useless removal**: 오래된 채팅을 지워도 거부된 쓰기가 성공하지 않으면, store는 page를 다시 load할 때까지 더 지우지 않는다. 지울 수 있는 채팅을 모두 지워도 공간이 모자라면 아무것도 지우지 않는다.
- **Kept chats**: 저장하려는 채팅, 그 탭의 page에 열려 있는 채팅, 아직 저장되지 않은 변경이 있는 채팅은 지우지 않는다.
- **Notice**: 첨부 파일이 저장되지 않는다는 것과 가장 오래된 채팅이 지워졌다는 것을 page load마다 각각 한 번 알린다.

### 5. `idb` package

- **Reason**: IndexedDB API는 request event로 답한다. `idb`는 request와 transaction을 promise로 바꾸고 object store에 type을 붙인다. 이 코드는 `openDB`와 type만 쓴다.
- **Size**: `openDB`는 minify 후 4.3 kB, gzip 후 1.6 kB다(`idb` 8.0.4를 Vite library build로 측정). 의존성은 없다.
- **Tests**: unit test는 개발 의존성 `fake-indexeddb`로 실행한다.

## 대안과 기각 사유

- **localStorage with an entry per owner**: 비동기 읽기와 새 package가 필요 없다. 기각했다. 약 5 MB인 브라우저 한도가 그대로이고 저장할 때마다 기록 전체를 serialize하기 때문이다.
- **History in the manager app config**: 다른 브라우저에서도 기록을 볼 수 있다. 기각했다. app config는 통째로 쓰는 작은 문서이고(ADR 0035), manager에는 채팅 record용 API가 없기 때문이다.
- **Attachments as `Blob`**: `Blob`은 `data:` URL보다 공간을 약 4분의 1 덜 쓴다. 기각했다. 메시지가 `data:` URL을 담으므로 저장하고 읽을 때마다 변환해야 하고, 문자열은 저장한 그대로 돌아오기 때문이다.
- **IndexedDB without a package**: 의존성이 늘지 않는다. 기각했다. `idb`가 1.6 kB로 제공하는 promise와 transaction 처리를 여기서 작성하고 테스트해야 하기 때문이다.
- **Expiry by age**: 일정 일수보다 오래된 채팅을 지울 수 있다. 기각했다. 가끔 채팅하는 사용자가 한도 안에 드는 기록을 잃기 때문이다.

## Consequences

- **Room for images**: 이미지가 많은 기록도 한도까지는 모두 저장된다.
- **Earlier history**: 이 결정 전에 저장된 채팅은 채팅 page가 처음 열릴 때 지워진다.
- **Token chosen by hand**: 사용자가 model form에서 고른 token은 reload 뒤에 남지 않고, 채팅은 다시 deployment의 유효한 token을 쓴다.
- **Same chat in two tabs**: 탭 두 개가 같은 순간에 같은 채팅을 바꾸면 변경을 합치지 않고, 나중에 쓴 것이 남는다.
- **Reading from IndexedDB**: store 밖에서 채팅이 필요한 코드는 promise를 기다린다. 다른 코드는 이 database를 읽지 않는다.
- **History after sign-out**: owner의 기록은 sign-out 뒤에도 브라우저에 남고 다음 sign-in 때 다시 보인다. 모든 owner에 대한 한도가 지우기 전까지 남는다.

## 출처

- #12271 — 이 결정의 이슈.
- #7959 — localStorage 한도에 들어가지 않는 채팅에 관한 이슈.
- `react/src/pages/ChatPage/components/Chat/chatHistoryDB.ts`, `react/src/pages/ChatPage/components/Chat/chatHistoryStore.ts` — 이 결정의 코드.
- [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) — 브라우저 한도.
- 2026-12-24에 결정했다.

관련: [ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md) (계정의 개인 설정, manager에 저장).

## 용어

| 용어               | 뜻                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| owner              | 저장된 채팅이 어느 계정의 것인지 나타내는 문자열이다. server와 사용자의 UUID로 만든다.                      |
| chat history store | `getChatHistoryStore(owner)`가 돌려주는 객체다. owner 하나의 채팅을 메모리에 담고, 변경을 IndexedDB에 쓴다. |
