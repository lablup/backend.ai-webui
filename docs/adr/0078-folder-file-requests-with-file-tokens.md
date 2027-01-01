# 0078 — Folder file requests with file tokens

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The WebUI sends a folder's file requests to the [Storage Proxy](#glossary) with a [file token](#glossary) that the manager issues.
- `VFolderFiles` in `backend.ai-client` is the only code that issues a file token. It also puts it on every request but those of a resumable upload.
- The token text stays in the memory of the client instance.

## Context

- **No manager file route**: the v2 manager serves no file route below a folder. The Storage Proxy serves the files, and a signed-in session does not authenticate a request to it.
- **Short lifetime**: a file token names one folder and a set of operations, and it expires within minutes.

## Diagram

```mermaid
flowchart LR
  screens["BAIFileExplorer"] -- "list_files(path, id)" --> files["VFolderFiles"]
  files -- "issueVFolderFileToken(id, operations)" --> manager["Manager"]
  files -- "Authorization: Bearer file token" --> proxy["Storage Proxy"]
```

## Decision

### 1. One object holds the tokens

| Item       | Value                                                                               |
| ---------- | ----------------------------------------------------------------------------------- |
| Location   | `packages/backend.ai-client/src/resources/vfolder-files.ts`, `client.vfolder.files` |
| Operations | only those the request needs                                                        |
| Reuse      | per folder and operation set, until 30 seconds before the expiry                    |
| Issue      | one at a time per folder and operation set                                          |
| 401        | one new token and one resend; a second 401 is thrown                                |
| Forgotten  | at logout and when a login starts                                                   |
| Request    | `fetch` with the `Authorization` header and `credentials: 'omit'`                   |
| Path       | relative to the folder root, `.` for the root (`normalizeVFolderPath`)              |

A file upload is a tus upload that `tus-js-client` sends (`react/src/helper/uploadVFolderFile.ts`). Before each of its requests the helper takes `token()` and sets the `Authorization` header, only for an address below `/v1/uploads` of the token's Storage Proxy. On a 401 it calls `discardToken()` and sends once more.

### 2. The token stays in memory

`VFolderFiles` does not write the token text to Web Storage, a log, an error or a query key. It goes in a URL only where the browser cannot send a header: `downloadURL` adds it to the address of a file or archive download.

### 3. A refusal is not a session expiry

A Storage Proxy request does not go through `Client._wrapWithPromise`, so its 401 does not report an expired login session (ADR 0075). A refusal is thrown with the fields of a manager error. A request with no answer is thrown with the type `storage-proxy-unreachable` and the origin of the Storage Proxy.

## Rejected alternatives

- **Requests through `_wrapWithPromise`**: the error shape and the log come for free. It is rejected because it sends the session cookie and reports a 401 as an expired session.
- **Token in `sessionStorage`**: a reload would keep it. It is rejected because a script of the page could read it, and issuing one again costs one request.
- **One token with every operation**: fewer issues. It is rejected because a token expires with its shortest operation, and a read-only folder refuses the whole issue.

## Consequences

- A new file operation sends its request through `client.vfolder.files`. The resumable upload is the one exception.
- A browser reaches a Storage Proxy only when the proxy allows the WebUI's origin, and the screen names the proxy's origin when it cannot.

## Sources

- #11969.
- Decision date: 2027-01-02.
- Related: [ADR 0075](0075-single-detection-point-for-login-session-expiry.md), [ADR 0077](0077-personal-ingress-tokens-issued-on-demand.md).

## Glossary

| Term          | Meaning                                                                            |
| ------------- | ---------------------------------------------------------------------------------- |
| Storage Proxy | The server that reads and writes the files of a storage volume.                    |
| File token    | A signed text that allows a set of file operations on one folder until it expires. |
