# 0064 — Chat history per account in IndexedDB

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The WebUI stores the chat history in the browser's IndexedDB, in the database `backendaiwebui.chat_history`. Until now it kept the whole history in one localStorage value, which a browser limits to about 5 MB for everything the site stores.
- Every record belongs to an [owner](#glossary): the server and the signed-in user. The chat page opens the history of the owner that is signed in.
- One chat is one record, and its inlined attachments are records of their own. Saving a message writes that chat and its new attachments only.
- The [chat history store](#glossary) in memory is what the chat page reads and changes. Each change is then written to IndexedDB, and other tabs are told through a `BroadcastChannel`.
- The history has a limit for each owner and one for the browser. When a limit is passed, the attachments of the oldest chats are removed first, then the oldest chats, and the user is told once.
- The scope is the chat page in `react/`. The history stays in the browser; the manager stores no part of it.

## Context

- **Size**: An image attached to a chat is stored inside the message as a `data:` URL. A few photos fill the localStorage limit, and from then on the history drops attachments or whole chats.
- **Cost of a save**: The history was one JSON value, so each saved message serialized every chat again on the main thread.
- **Synchronous readers**: The chat page read the history during render. IndexedDB answers asynchronously, so a chat that is not in memory needs a wait.
- **Growing history while a reply streams**: A reply can finish after the user has moved to another chat, and two tabs can have the same chat open. A save must start from the newest version of the chat, not from the version on screen.
- **Account settings**: [ADR 0035](0035-personal-settings-in-the-user-app-config.md) stores the personal settings of an account in the manager app config. That document is small, is read whole at sign-in and is written whole on each change. A chat history is up to hundreds of megabytes and changes with every message, so it does not go there.

## Diagram

```mermaid
flowchart LR
  page["ChatPage<br/>useChatHistoryStore, useHistory"]
  subgraph tab["One tab"]
    store["chatHistoryStore.ts<br/>one store per owner, in memory"]
    db["chatHistoryDB.ts<br/>limits and eviction"]
  end
  idb["IndexedDB<br/>summaries, chats, attachments"]
  other["chatHistoryStore.ts<br/>in another tab"]
  legacy["localStorage<br/>entry of this owner"]
  page -- "chat id: wait only when not in memory" --> store
  store -- "chat and summaries" --> page
  page -- "changed chat" --> store
  store -- "one chat at a time" --> db
  db -- "record and new attachments" --> idb
  idb -- "summaries at start, a chat when opened" --> db
  store -- "BroadcastChannel: owner, chat id, summary" --> other
  legacy -- "imported once, then removed" --> store
```

## Decision

### 1. The owner of a history

- **Owner string**: `getChatHistoryOwner` builds `<server>|<user UUID>`. The server is the origin and path of the endpoint without a trailing slash.
- **Act-as tabs**: An act-as tab adds `|act-as|<admin user UUID>`, so its chats are kept in a history of their own.
- **Entry without an owner**: The localStorage value `backendaiwebui.cache.chat_history` names no account. The first store that opens removes it, and its chats are not imported.
- **Entry of an owner**: The value `backendaiwebui.cache.chat_history.<owner>` has the same chats as an array of `[id, chat]` pairs. The store of that owner imports it once and removes it. Release branches that keep localStorage write this format.

### 2. Records

| object store  | key                             | value                                                                                                                                        |
| ------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `summaries`   | `[owner, id]`                   | what the history list shows (`id`, `label`, `updatedAt`), and the sizes of the text and of the attachments                                   |
| `chats`       | `[owner, chatId]`               | the chat, with `attachment:<id>` in place of each inlined attachment                                                                         |
| `attachments` | `[owner, chatId, attachmentId]` | the `data:` URL as a string; the id is made of the panel, the message, the position of the part, and the length and 32 characters of the URL |

- **Missing attachment**: A chat whose attachment record is gone is read with an empty `url`. The message list already shows that as an attachment that is not stored.
- **Token**: `provider.apiKey` is left out of the record. The chat card looks a token of the deployment up when the chat opens. When another tab has changed a chat, this tab keeps the token or key of a panel only if the agent, the deployment and the endpoint URL of the panel are the same.

### 3. Memory first

- **Order of a change**: The store changes its memory at once and then adds the write to a queue. One write runs at a time, and a queued write takes the newest version of the chat.
- **Failed write**: The chat goes on in memory, and the user is told once that this browser cannot store the history. Sending a message does not depend on the write.
- **Other tabs**: After a write, the store posts the owner, the chat id and the summary. A tab that has the chat in memory reads it again, unless it has a change of its own waiting; that change is stored next.
- **Waiting for a chat**: `useChatHistoryStore` suspends only when the chat is not in memory. `ChatPage` defers the chat id, so the open chat stays on screen while the next one is read, and it is dimmed after 300 ms.

### 4. Limits

| limit           | value                  | what is removed                                                                                  |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| one owner       | 200,000,000 characters | attachments of the owner's oldest chats, then the oldest chats                                   |
| all owners      | 500,000,000 characters | the same, over all owners                                                                        |
| browser is full | the browser decides    | the same once, for the room the save needs, then the attachments of the chat that is being saved |

- **Useless removal**: When removing older chats does not make a refused write succeed, the store stops removing them until the page is loaded again. Nothing is removed when all removable chats together would not make enough room.
- **Kept chats**: The chat that is being saved, the chats that are open on a page of the tab, and the chats with a change that is not stored yet are not removed.
- **Notice**: The user is told once per page load that attachments are not stored, and once that the oldest chats were removed.

### 5. The `idb` package

- **Reason**: The IndexedDB API answers through request events. `idb` turns each request and transaction into a promise and types the object stores. The code here uses `openDB` and its types only.
- **Size**: `openDB` adds 4.3 kB minified, 1.6 kB with gzip (measured with a Vite library build of `idb` 8.0.4). It has no dependencies.
- **Tests**: Unit tests run against `fake-indexeddb`, a development dependency.

## Rejected alternatives

- **localStorage with an entry per owner**: It needs no asynchronous read and no new package. Rejected, because the browser limit of about 5 MB stays and each save still serializes the whole history.
- **History in the manager app config**: The history would follow the user to another browser. Rejected, because the app config is one small document that is written whole (ADR 0035), and the manager has no API for chat records.
- **Attachments as `Blob`**: A `Blob` takes about a quarter less space than its `data:` URL. Rejected, because a message holds the `data:` URL, so each save and each read would convert it, and the string comes back exactly as it was.
- **IndexedDB without a package**: It adds no dependency. Rejected, because the promise and transaction handling that `idb` has in 1.6 kB would be written and tested here.
- **Expiry by age**: Chats older than a number of days could be removed. Rejected, because a user who chats rarely would lose a history that fits.

## Consequences

- **Room for images**: A history with many images is stored completely up to the limits.
- **Earlier history**: The chats stored before this decision are removed when the chat page first opens.
- **Token chosen by hand**: A token that the user picked in the model form is forgotten after a reload, and the chat uses a valid token of the deployment again.
- **Same chat in two tabs**: Two tabs that change the same chat at the same moment do not merge their changes; the later write stays.
- **Reading from IndexedDB**: Code that needs a chat outside the store waits for a promise. No other code reads the database.
- **History after sign-out**: The history of an owner stays in the browser after sign-out and shows again at the next sign-in, until the limit over all owners removes it.

## Sources

- #12271 — the issue of this decision.
- #7959 — the issue about chats that no longer fit the localStorage limit.
- `react/src/pages/ChatPage/components/Chat/chatHistoryDB.ts`, `react/src/pages/ChatPage/components/Chat/chatHistoryStore.ts` — the code of this decision.
- [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) — the browser limits.
- Decided 2026-12-24.

Related: [ADR 0035](0035-personal-settings-in-the-user-app-config.md) (personal settings of an account, stored in the manager).

## Glossary

| Term               | Meaning                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| owner              | The string that says which account a stored chat belongs to. It is made of the server and the UUID of the user.                          |
| chat history store | The object that `getChatHistoryStore(owner)` returns. It holds the chats of one owner in memory, and it writes each change to IndexedDB. |
