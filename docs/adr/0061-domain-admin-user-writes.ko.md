# 0061 — Domain admin user writes

## Summary

- 도메인 관리자는 Users 화면(`/admin/users`)에서 superadmin처럼 자기 도메인의 사용자 한 명을 생성하고, 사용자를 수정하고, 활성화하거나 비활성화한다.
- Users 화면은 매니저가 superadmin에게만 허용하는 것을 보이지도 매니저에 보내지도 않는다.
- 이 문서는 [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.ko.md)에서 사용자 쓰기를 superadmin 전용으로 두는 부분만 대신한다.

## Context

- **Earlier rule**: ADR 0012는 `scoped*` mutation이 없는 쓰기를 superadmin에게만 렌더하고, 사용자 쓰기를 그 대상으로 적는다.
- **Manager permission**: v2 매니저의 `createUser`, `updateUser`, `joinProjectUsers`, `leaveProjectUsers`는 도메인, 사용자, 프로젝트에 대한 호출자의 권한을 확인하므로, 매니저는 자기 도메인에 대한 도메인 관리자의 호출을 받는다.
- **Manager limits**: 매니저는 리소스 정책과 스토리지 정책, profile, 컨테이너 계정의 설정, `SUPERADMIN`이나 `MONITOR` 역할의 부여, 그 역할을 가진 사용자의 변경을 superadmin에게만 허용한다. superadmin이 아닌 사용자가 자기 계정에 보낸 `updateUser`는 거부한다.

## 설계도

```mermaid
flowchart LR
  list["AdminUserManagement<br/>useIsDomainAdmin을 읽는다"]
  modal["UserSettingModal<br/>useIsSuperAdmin을 읽는다"]
  manager["v2 manager"]
  list -- "userSettingFrgmt, open" --> modal
  list -- "updateUser isActive" --> manager
  modal -- "createUser, updateUser, joinProjectUsers, leaveProjectUsers" --> manager
```

## Decision

### 1. A domain admin gets the single-user writes

`AdminUserManagement`는 보는 사람이 superadmin이거나 `useIsDomainAdmin()`이 참일 때 생성 버튼, 수정 동작, 활성화와 비활성화 동작을 렌더한다.

### 2. Rows and fields the manager refuses are absent

| 도메인 관리자에게 없는 것                                                  | 위치                            |
| -------------------------------------------------------------------------- | ------------------------------- |
| `SUPERADMIN` 사용자, `MONITOR` 사용자, 자기 계정의 수정과 활성화, 비활성화 | `AdminUserManagement`의 행 동작 |
| 역할, 리소스 정책, 컨테이너 UID, 컨테이너 GID 입력 칸과 그 입력 값         | `UserSettingModal`              |

`UserSettingModal`은 도메인 관리자에게 리소스 정책과 superadmin 역할은 superadmin만 바꾼다고 알린다.

### 3. The other user actions stay superadmin-only

여러 명 생성, CSV 생성, 일괄 수정, 삭제, 복원, 완전 삭제, 로그인 차단 해제, 다른 사용자로 사용은 superadmin에게만 렌더한다.

## 대안과 기각 사유

- **Read-only domain admin**: Users 화면이 도메인 관리자에게 목록으로만 남으면 쓰기에 역할 분기가 필요 없다. 매니저의 도메인 관리자 역할은 이미 사용자를 쓸 수 있고 화면이 그것을 감추게 되므로 기각한다.
- **Disabled fields**: `UserSettingModal`이 superadmin 입력 칸을 비활성 상태로 보이면 도메인 관리자가 값을 볼 수 있다. 안내 한 줄이 제한을 알리고 리소스 정책 목록은 admin 검색이므로 기각한다.

## Consequences

- **Screen conditions**: 행의 조건은 매니저의 규칙을 반복한다. 매니저가 규칙을 바꾸면 화면도 같이 바꿔야 하고, 그 전까지는 매니저가 요청을 거부한다.
- **Other writes**: keypair, 리소스 정책, resource preset, fair share 설정은 ADR 0012가 정한 대로 superadmin 전용이다.

## 출처

- #11969 (epic), 2026-12-23.
- backend.ai `v2` branch의 `internal/domain/user/rules.go`와 `internal/domain/user/operations.go`.

관련: [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.ko.md).
