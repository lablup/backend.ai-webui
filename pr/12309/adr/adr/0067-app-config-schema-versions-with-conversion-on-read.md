# 0067 — App config schema versions with conversion on read

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Each [sub-key](#glossary) of an app config document has a schema version of its own, stored as `schemaVersion` inside the sub-key's object. A sub-key without it is version 1, which is the shape every release so far wrote.
- `APP_CONFIG_MIGRATIONS` in `react/src/helper/appConfigMigrations.ts` holds an ordered list of pure functions per sub-key. It is empty today. A release that changes a stored shape appends one function.
- The WebUI converts a sub-key in memory when it reads the document. The new shape reaches the manager only when somebody next saves that sub-key.
- A sub-key that cannot be converted reads as absent, so its page shows the default. The stored value stays until the next save of that sub-key, and `AppConfigReadIssueNotifier` tells the user.
- A sub-key with a higher version than this WebUI knows is read as stored and is never written.

## Context

- **Missing version**: `userConfig`, `domainConfig` and `publicConfigByDomain` record no shape version. A reader cannot tell an old value from a corrupt one, so `sanitizeDashboardPageConfig` and `sanitizeBoard` drop whatever does not match, and the user loses the customization without notice.
- **Independent sub-keys**: One document holds sub-keys of unrelated features: `dashboard` (ADR 0026), `settings` (ADR 0028, ADR 0035), `themeFamily` (ADR 0043), `analytics` (ADR 0039). Each has its own writer and changes shape on its own.
- **Whole-document upsert**: A write replaces the whole document of one scope (ADR 0033), so a client that changes one sub-key also sends the others back.
- **Existing version field**: The theme document `publicConfigByDomain.<domain>.appearance` already carries `schemaVersion: 2`, and `pickValidAppearanceConfig` checks it.

The table lists who may write each scope. It was read from the manager source (`api/rest/v2/app_config_fragment/registry.py`, `services/app_config/processors.py`, `api/adapters/app_config_fragment/KNOWLEDGE.md`) and `data/schema.graphql`.

| Scope  | Manager permission                                           | WebUI screens that write it                                              |
| ------ | ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| PUBLIC | superadmin only                                              | System Settings, Branding (superadmin)                                   |
| DOMAIN | a role with create and update permission on the domain scope | System Settings, the announcement (superadmin)                           |
| USER   | the user, or a superadmin                                    | every `userConfig` writer of the signed-in user, or of the act-as target |

- **Reach of a script**: A superadmin can list every scope's fragments (`adminAppConfigFragments`) and write any scope (`scopedAtomicBulkUpsertAppConfigFragments`), so a script with a superadmin account can reach every document.

## Diagram

```mermaid
flowchart LR
  manager["Manager app config<br/>documents as stored"]
  atom["myAppConfigState<br/>as stored"]
  read["readAppConfigDocument<br/>APP_CONFIG_MIGRATIONS"]
  readers["useMyAppConfig, account settings,<br/>System Settings, login page"]
  write["updateAppConfigDocument"]
  notifier["AppConfigReadIssueNotifier"]
  manager -- "sign-in read" --> atom
  atom -- "document" --> read
  manager -- "scoped read, anonymous public read" --> read
  read -- "sub-keys in the current shape" --> readers
  atom -- "issues of the signed-in user's documents" --> notifier
  readers -- "change of one sub-key" --> write
  atom -- "stored document as the base" --> write
  write -- "that sub-key converted and stamped, the others as stored" --> manager
```

## Decision

### 1. Version per sub-key

- **Location**: The version is the integer `schemaVersion` in the sub-key's own object: `userConfig.dashboard.schemaVersion`, `domainConfig.settings.schemaVersion`, `publicConfigByDomain.<domain>.settings.schemaVersion`.
- **Implicit version 1**: A sub-key without `schemaVersion`, and one that is not an object (`themeFamily`, the session histories), is version 1. A write adds the field only when the sub-key has at least one migration, so this decision changes no stored document.
- **Reserved name**: No setting, dashboard page or other entry of a sub-key may be named `schemaVersion`.
- **Exception**: `appearance` keeps its own check. Both functions of this decision pass it through unchanged.

### 2. Migration list

- **Registry**: `APP_CONFIG_MIGRATIONS[configName][name]` is an array, where `name` is the sub-key; for `publicConfigByDomain` it applies to every domain's slice. The entry at index `i` turns version `i + 1` into `i + 2`, and the current version is the array's length plus one.
- **Contract**: A migration is a pure function of the sub-key's value. It returns an object, also when version 1 was a string or an array, and throws when it cannot convert. The runner sets `schemaVersion` after each step, and readers receive the value with that field in it. A migration sees only its own sub-key.
- **Permanent entries**: A landed migration is not edited or removed, because a document may be saved for the first time in years. A unit test covers each one with a value the previous release wrote.
- **Order across branches**: A release branch takes migrations in the order `main` has them, so a version number means the same shape in every release.
- **Shared shapes**: `userConfig.dashboard`, `domainConfig.dashboardTemplates` and `publicConfigByDomain.<domain>.dashboardTemplates` all hold panel keys. A change to a panel registers a migration for each of the three.
- **When to add one**: A release adds a migration when a value the previous release wrote would be read wrongly or dropped: a renamed panel key, a restructured setting. A new optional field or a new panel needs none, and older clients keep saving next to it (ADR 0026, **Older clients**).

### 3. Conversion on read

- **Read points**: `readAppConfigDocument` runs in `readableAppConfigState`, which `useMyAppConfig` and the account settings read, in `useScopedAppConfig`, in `fetchPublicDomainConfigOnce` for the login page, and in `readDomainWebUISettings` at sign-in. Code that reads an app config document any other way calls it too.
- **Stored copy**: `myAppConfigState` and the Relay store keep the documents as stored, and a write builds on them.
- **Rollback and replay**: The keys of two shapes never mix. A failed write that changed a sub-key's version rolls the whole sub-key back (`changedPaths`). A reload replays an unsent change on the server's sub-key after it converts that sub-key, so only the changed keys are replaced and another client's changes stay (`replayChanges`). If the server no longer has the sub-key, it gets the changed keys and the version. If the server's copy, or the one this tab started from, cannot be converted, the whole sub-key is replaced. A reload drops an unsent change to a sub-key that a newer WebUI saved meanwhile, and the queued save of that sub-key rejects.
- **Write**: `updateAppConfigDocument` converts the sub-key the change lies in, applies the change and stamps the version. An updater of the whole sub-key gets the value without `schemaVersion`, so one that keeps nothing removes the sub-key. The other sub-keys go back as stored.
- **No write without a save**: Reading never sends a mutation, so a user who may not write a scope sends nothing, and an act-as tab does not convert the target's document by opening a page.

### 4. Sub-key that cannot be converted

- **Cause**: A migration threw or returned no object, or `schemaVersion` is not a positive integer.
- **Result**: The reader gets `undefined` and shows the default it shows for an account that saved nothing. The next save of that sub-key starts from empty and replaces the stored value.
- **Automatic writes**: `useSessionHistoryStore` copies this browser's old session history up on its own. A migration for such a sub-key makes that writer check `readableAppConfigState.issues` first, so only a user's save replaces the stored value. `startAccountUserSettingsSync` copies this browser's old settings, which are version 1, only when the account has none: it converts them first. When that fails, it stores nothing and keeps the local copies, also after the account has settings of its own, and the tours closed in them stay closed for the session.
- **Tours**: Closing a tour is not a save of `settings`. While `settings` cannot be converted, or a newer WebUI saved them, every tour reads as opened and closing one writes nothing.
- **Notice**: `AppConfigReadIssueNotifier` shows one warning per page load that names the sub-keys, and logs the error. Every user is told about `userConfig`. Only a superadmin is told about the other two documents, because only a superadmin has the pages that save them.

### 5. Sub-key a newer WebUI saved

- **Read**: The value reaches the reader as stored, and the reader's validator keeps what it recognizes.
- **Write**: `updateAppConfigDocument` throws, so `set`, `reset` and `upsertScopedAppConfig` reject and send nothing for it. The other sub-keys of the same document stay writable.
- **Notice**: The same component shows a second warning, which says that changes are not saved here.

## Rejected alternatives

- **Upgrade script**: A script converts every document at upgrade time, so the client holds no old shapes. Rejected because the WebUI is static files and a desktop app with no step that runs at upgrade, the script would need a superadmin credential, and it would overwrite documents while users save them. An older WebUI on the same manager would also stop reading its documents at once, not when a user saves.
- **Write back on read**: The client stores the converted document as soon as it reads it, so old shapes disappear sooner. Rejected because most readers of the domain and public documents may not write them, and opening a page in an act-as tab would change the target's account.
- **One version per document**: One number covers the whole document. Rejected because a change to `dashboard` would then also stop an older WebUI from saving `settings`.
- **Version map beside the sub-keys**: `userConfig.schemaVersions.dashboard` could also version a string or an array. Rejected because an older client that replaces a whole sub-key would leave the new version beside the old shape. Inside the object, the version goes away with the value it describes.
- **Saving over a newer sub-key**: The older client saves its own shape and lowers the version, so its users can still edit. Rejected because the user would lose what the newer WebUI saved.

## Consequences

- **Releases before this one**: 26.10 reads and writes app config and does not know `schemaVersion`. Its validators ignore the field and its writes keep it. After a newer WebUI converts `dashboard` or `settings`, a 26.10 client can therefore write a version 1 page or setting under the higher version. No version field can prevent this, because 26.10 does not read one.
- **Mixed deployments**: Once a user saves a converted sub-key in the newer WebUI, the older one shows that sub-key in part or as the default, and cannot save it.
- **Unvalidated values**: `userConfig.settings` and the session histories have no validator, so an older client hands a newer value to its reader unchecked, as it does today. A value whose new shape would break an old reader takes a new name instead of a migration.
- **Shared settings sub-key**: `domainConfig.settings` holds the System Settings and the announcement. If it cannot be converted, saving either one drops the stored value of the other.
- **Concurrent sessions**: A write builds on the document this page load read (ADR 0033). A tab that loaded before another client converted a sub-key still replaces it with the old shape and the old version, so what the newer client changed in it is lost.
- **Merged defaults**: The manager merges `userConfig` from the DOMAIN and USER scopes key by key. When the two scopes hold different versions of one sub-key, the merged object mixes both shapes under one version. No WebUI screen writes `userConfig` at DOMAIN scope. An administrator who does so by API keeps no default there for a sub-key that has migrations.
- **Old shapes in the bundle**: Every migration stays in the client code, including the login page's bundle.

## Sources

- #11454 — this decision, 2026-12-24.
- Manager source at `6650295627` (26.10.0) and `data/schema.graphql`, read only: no write was tried against a running manager.
- The app config readers and writers of the `26.10` branch. `26.9` does not use app config.

Related: [ADR 0026](0026-dashboard-boards-in-manager-app-config.md), [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.md), [ADR 0033](0033-scoped-and-merged-app-config-hooks.md), [ADR 0035](0035-personal-settings-in-the-user-app-config.md).

## Glossary

| Term    | Meaning                                                                                                                                         |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| sub-key | A top-level key of `userConfig` or `domainConfig`, or a key of one domain's slice in `publicConfigByDomain`, such as `dashboard` or `settings`. |
