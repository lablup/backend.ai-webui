# 0061 — Domain admin user writes

## Summary

- A domain admin creates one user, edits a user, and activates or deactivates a user of the own domain on the Users page (`/admin/users`), as a superadmin does.
- The Users page neither shows nor sends to the manager what the manager keeps for a superadmin.
- This document replaces only the part of [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.md) that keeps user writes superadmin-only.

## Context

- **Earlier rule**: ADR 0012 renders a write that has no `scoped*` mutation only for a superadmin, and it names user writes among them.
- **Manager permission**: The v2 manager's `createUser`, `updateUser`, `joinProjectUsers`, and `leaveProjectUsers` check the caller's permission on the domain, the user, or the project, so the manager accepts them from a domain admin for the own domain.
- **Manager limits**: The manager lets only a superadmin set the resource and storage policies, the profiles, and the container account, give the `SUPERADMIN` or `MONITOR` role, or change a user who holds one. It refuses a non-superadmin's `updateUser` on the own account.

## Diagram

```mermaid
flowchart LR
  list["AdminUserManagement<br/>reads useIsDomainAdmin"]
  modal["UserSettingModal<br/>reads useIsSuperAdmin"]
  manager["v2 manager"]
  list -- "userSettingFrgmt, open" --> modal
  list -- "updateUser isActive" --> manager
  modal -- "createUser, updateUser, joinProjectUsers, leaveProjectUsers" --> manager
```

## Decision

### 1. A domain admin gets the single-user writes

`AdminUserManagement` renders the create button, the edit action, and the activate or deactivate action when the viewer is a superadmin or `useIsDomainAdmin()` is true.

### 2. Rows and fields the manager refuses are absent

| What a domain admin does not get                                                              | Where                             |
| --------------------------------------------------------------------------------------------- | --------------------------------- |
| Edit and activate or deactivate on a `SUPERADMIN` user, a `MONITOR` user, and the own account | `AdminUserManagement` row actions |
| Role, resource policy, container UID, and container GID fields, and their input values        | `UserSettingModal`                |

`UserSettingModal` tells a domain admin that only a superadmin changes the resource policy and the superadmin role.

### 3. The other user actions stay superadmin-only

Bulk creation, creation from CSV, bulk update, delete, restore, purge, unblocking a login, and acting as a user render only for a superadmin.

## Rejected alternatives

- **Read-only domain admin**: The Users page stays a list for a domain admin, which needs no role branch for writes. It is rejected because the manager's domain admin role already writes users and the page would hide that.
- **Disabled fields**: `UserSettingModal` shows the superadmin fields disabled, so a domain admin sees their values. It is rejected because one note states the limit, and the resource policy list is an admin search.

## Consequences

- **Screen conditions**: The row conditions repeat the manager's rules. When the manager changes a rule, the page needs the same change; until then the manager refuses the request.
- **Other writes**: Keypairs, resource policies, resource presets, and fair share settings stay superadmin-only as ADR 0012 decided.

## Sources

- #11969 (epic), 2026-12-23.
- backend.ai `v2` branch, `internal/domain/user/rules.go` and `internal/domain/user/operations.go`.

Related: [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.md).
