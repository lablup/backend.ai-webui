# 0078 — Folder file requests with file tokens

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- WebUI는 manager가 발급한 [file token](#용어)을 붙여 폴더의 파일 요청을 [Storage Proxy](#용어)에 보낸다.
- `backend.ai-client`의 `VFolderFiles`만 file token을 발급한다. 이어 올리기의 요청을 뺀 모든 요청에는 `VFolderFiles`가 token을 붙인다.
- token 원문은 client instance의 메모리에만 있다.

## Context

- **No manager file route**: v2 manager에는 폴더 아래의 파일 route가 없다. 파일은 Storage Proxy가 제공하고, 로그인 session은 Storage Proxy 요청을 인증하지 않는다.
- **Short lifetime**: file token은 폴더 하나와 operation 목록을 정하고 몇 분 안에 만료된다.

## 설계도

```mermaid
flowchart LR
  screens["BAIFileExplorer"] -- "list_files(path, id)" --> files["VFolderFiles"]
  files -- "issueVFolderFileToken(id, operations)" --> manager["Manager"]
  files -- "Authorization: Bearer file token" --> proxy["Storage Proxy"]
```

## Decision

### 1. One object holds the tokens

| 항목       | 값                                                                                  |
| ---------- | ----------------------------------------------------------------------------------- |
| Location   | `packages/backend.ai-client/src/resources/vfolder-files.ts`, `client.vfolder.files` |
| Operations | 요청에 필요한 것만                                                                  |
| Reuse      | 폴더와 operation 목록마다, 만료 30초 전까지                                         |
| Issue      | 폴더와 operation 목록마다 한 번에 하나                                              |
| 401        | 새 token 하나와 재전송 한 번. 두 번째 401은 던진다                                  |
| Forgotten  | logout할 때와 login을 시작할 때                                                     |
| Request    | `Authorization` header와 `credentials: 'omit'`을 쓰는 `fetch`                       |
| Path       | 폴더 root 기준, root는 `.` (`normalizeVFolderPath`)                                 |

파일 올리기는 `tus-js-client`가 보내는 tus 올리기다(`react/src/helper/uploadVFolderFile.ts`). helper는 요청마다 `token()`으로 token을 받아 `Authorization` header에 넣으며, token의 Storage Proxy의 `/v1/uploads` 아래 주소에만 넣는다. 401을 받으면 `discardToken()`을 호출하고 한 번 더 보낸다.

### 2. The token stays in memory

`VFolderFiles`는 token 원문을 Web Storage, log, error, query key에 쓰지 않는다. token은 browser가 header를 보낼 수 없는 곳에서만 URL에 들어간다. `downloadURL`이 파일과 archive download 주소에 넣는다.

### 3. A refusal is not a session expiry

Storage Proxy 요청은 `Client._wrapWithPromise`를 거치지 않으므로 그 401은 login session 만료를 알리지 않는다(ADR 0075). 거절은 manager error의 field를 담아 던진다. 응답이 없는 요청은 type `storage-proxy-unreachable`과 Storage Proxy의 origin을 담아 던진다.

## 대안과 기각 사유

- **Requests through `_wrapWithPromise`**: error 모양과 log를 따로 만들지 않아도 된다. session cookie를 보내고 401을 session 만료로 알리므로 기각한다.
- **Token in `sessionStorage`**: reload해도 남는다. page의 script가 읽을 수 있고 다시 발급하는 비용이 요청 하나이므로 기각한다.
- **One token with every operation**: 발급 횟수가 적다. token은 가장 짧은 operation의 시간에 만료되고, 읽기 전용 폴더는 발급 전체를 거절하므로 기각한다.

## Consequences

- 새 파일 operation은 `client.vfolder.files`로 요청을 보낸다. 이어 올리기만 예외다.
- browser는 Storage Proxy가 WebUI의 origin을 허용할 때만 연결하고, 연결하지 못하면 화면이 proxy의 origin을 알린다.

## 출처

- #11969.
- 결정일: 2027-01-02.
- 관련: [ADR 0075](0075-single-detection-point-for-login-session-expiry.ko.md), [ADR 0077](0077-personal-ingress-tokens-issued-on-demand.ko.md).

## 용어

| 용어          | 뜻                                                                    |
| ------------- | --------------------------------------------------------------------- |
| Storage Proxy | storage volume의 파일을 읽고 쓰는 서버다.                             |
| File token    | 폴더 하나의 파일 operation 목록을 만료 전까지 허용하는 서명된 글이다. |
