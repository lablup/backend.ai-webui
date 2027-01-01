# 0077 — Personal ingress tokens issued on demand

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The chat and the WebUI Assistant issue the user's own [access token](#glossary) for a deployment whose address takes one. The user does not type or create it.
- `createIngressFetch` is the only code that puts that token on a request.
- The token text stays in the memory of one module.

## Context

- **Token text shown once**: the manager answers the text of a token only when it creates it, so a stored connection cannot read it again.
- **Two purposes**: an [ingress gateway](#glossary) group admits requests of an `AUTHENTICATED` address by token, and passes every request of a `PUBLIC` address to the app with its `Authorization` header.
- **One 401**: an `AUTHENTICATED` address answers 401 to a missing, expired or deleted token, and to a user who lost the update permission, without saying which.

## Diagram

```mermaid
flowchart LR
  callers["ChatCard, WebUI Assistant"] -- "createIngressFetch(access)" --> fetch["helper/ingressTokenFetch.ts"]
  fetch -- "createMyIngressAccessToken, purgeIngressAccessToken" --> manager["Manager"]
  fetch -- "Authorization: Bearer token" --> app["AUTHENTICATED address"]
  callers -- "plain fetch" --> other["PUBLIC address, other origin"]
```

## Decision

### 1. One fetch adds the token

| Item     | Value                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| Access   | `ingressAccessOf(deployment.url, deployment.ingressFrontends.items)`: the frontend whose `url` is `deployment.url`  |
| Token    | only when the `ingressGatewayGroupPurpose` of the open address is `AUTHENTICATED`                                   |
| Request  | only when its origin is the origin of that `url`                                                                    |
| Lifetime | 24 hours, replaced 5 minutes before the end by the browser's own clock                                              |
| 401      | one new token and one resend of the same request; a second 401 is returned                                          |
| Issue    | one per ingress at a time, shared by the chat panels and the Assistant                                              |
| Purge    | the replaced token; at logout every issued one, and one still being issued when it arrives, without waiting         |
| Failure  | `IngressTokenError`: for a `_forbidden` code the permission reason, or the act-as reason; else the server's message |

The open address is the frontend's `previousAddress` while it has one (`url` is still that address), else the frontend itself. A `url` that matches no frontend gets no token.

### 2. The token stays in memory

The token text is not written to Web Storage, `userConfig`, the Relay store (the mutation's `updater` empties the field), the URL, a log, a query key or a `useChat` id. Keys and ids use the ingress ID, so a new token keeps the conversation. The tokens are dropped when `globalThis.backendaiclient` is another object.

A saved Assistant connection to a deployment holds its base URL and deployment ID. The address and the ingress are read from the deployment again.

## Rejected alternatives

- **Paste or create button**: the user chooses which token is used. It is rejected because every reload asks again.
- **Token in `sessionStorage`**: a reload would keep it. It is rejected because a script of the page could read it, and issuing one again costs one request.
- **Token for every deployment address**: no purpose has to be read. It is rejected because a `PUBLIC` address hands the header to the app, which would receive the user's token.

## Consequences

- A new caller of a deployment's address sends the request through `createIngressFetch`.
- A token that a reload or a closed tab leaves behind stays until it expires.
- A purge at logout is best effort: one sent as the session ends, or for a token that arrives after it, may be refused, and the token stays until it expires.
- A redirect to another origin relies on the browser dropping `Authorization`, as the Fetch standard requires.

## Sources

- #11969.
- Decision date: 2026-12-31.
- Related: [ADR 0035](0035-personal-settings-in-the-user-app-config.md), [ADR 0041](0041-webui-assistant-calls-page-webmcp-tools.md).

## Glossary

| Term            | Meaning                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------- |
| Access token    | A secret that admits requests to every address of one ingress. A personal one has a user. |
| Ingress         | The entity that opens one app; an address of it is an ingress frontend.                   |
| Ingress gateway | The cluster's entry that publishes addresses; its group sets their purpose.               |
