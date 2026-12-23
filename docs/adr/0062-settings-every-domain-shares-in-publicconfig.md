# 0062 — Settings every domain shares in publicConfig

## Summary

- A WebUI setting that has one value for every domain lives in the `publicConfig` app config document, under `settings`. The first one is `maxDecimalPlaces`.
- Only a superadmin writes it, on System Settings. Every signed-in user reads it at sign-in.
- This document replaces only the part of [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.md) that keeps the settings in the public and domain documents.

## Context

- **Earlier rule**: ADR 0028 stores a setting per domain, in `publicConfigByDomain.<domain>.settings` or `domainConfig.settings`.
- **Manager definition**: The v2 manager defines `publicConfig` with the single allow-list scope `public` (rank 100). The document is not split by domain.
- **Older server**: A server without the definition answers an empty document for the name.

## Diagram

```mermaid
flowchart LR
  page["System Settings"]
  doc["publicConfig.settings"]
  signin["sign-in query<br/>myAppConfigs"]
  state["loginConfigState"]
  format["getMaxDecimalPlaces"]
  page -- "superadmin saves" --> doc
  doc --> signin
  signin --> state
  state --> format
```

## Decision

### 1. A third scope in the definition table

`WEBUI_SETTING_DEFINITIONS` gives a shared setting the scope `global`. The merge, the validation, and the save are those of ADR 0028.

### 2. Read at sign-in

The sign-in query asks `myAppConfigs` for `publicConfig` too. With no value the code default holds. A change shows to a user from the next sign-in.

### 3. Reset all leaves it

The reset-all action of System Settings removes what the current domain saved. A shared value is reset on its own row.

## Rejected alternatives

- **A key in every domain document**: No new document is read. It is rejected because the value would differ between domains and a new domain would start without it.
- **Reading it before sign-in**: The anonymous read would let the login page use it. It is rejected because the login page shows no number that depends on it.

## Consequences

- **Diagnostics**: The app config check expects the `publicConfig` definition and its allow-list entry.
- **Public value**: The manager serves the document without authentication, so no secret goes into it.

## Sources

- #11969 (epic), 2026-12-24.
- backend.ai `v2` branch, `migrations/0093_public_app_config.sql`.

Related: [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.md), [ADR 0033](0033-scoped-and-merged-app-config-hooks.md).
