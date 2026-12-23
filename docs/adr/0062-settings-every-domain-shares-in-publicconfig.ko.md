# 0062 — Settings every domain shares in publicConfig

## Summary

- 모든 도메인에 값이 하나인 WebUI 설정은 `publicConfig` app config 문서의 `settings` 아래에 둔다. 첫 설정은 `maxDecimalPlaces`다.
- 시스템 설정에서 superadmin만 저장한다. 로그인한 모든 사용자가 로그인할 때 읽는다.
- 이 문서는 [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.ko.md) 가운데 설정을 public 문서와 domain 문서에 둔다는 부분만 대체한다.

## Context

- **이전 규칙**: ADR 0028은 설정을 도메인마다 `publicConfigByDomain.<domain>.settings` 또는 `domainConfig.settings`에 저장한다.
- **Manager 정의**: v2 manager는 `publicConfig`를 정의하고 허용 scope는 `public`(rank 100) 하나다. 문서를 도메인으로 나누지 않는다.
- **이전 서버**: 정의가 없는 서버는 이 이름에 빈 문서를 돌려준다.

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

`WEBUI_SETTING_DEFINITIONS`는 공통 설정에 scope `global`을 준다. 합치기, 검증, 저장은 ADR 0028의 것을 쓴다.

### 2. Read at sign-in

로그인 쿼리가 `myAppConfigs`에 `publicConfig`도 요청한다. 값이 없으면 코드 기본값을 쓴다. 바꾼 값은 사용자가 다음에 로그인할 때부터 보인다.

### 3. Reset all leaves it

시스템 설정의 전체 초기화는 현재 도메인이 저장한 것만 지운다. 공통 값은 그 행에서 초기화한다.

## Rejected alternatives

- **도메인 문서마다 키를 두기**: 새 문서를 읽지 않아도 된다. 값이 도메인마다 달라지고 새 도메인에는 값이 없어 기각한다.
- **로그인 전에 읽기**: 익명 읽기를 쓰면 로그인 화면에서도 쓸 수 있다. 로그인 화면에는 이 값에 따라 달라지는 숫자가 없어 기각한다.

## Consequences

- **진단**: app config 검사는 `publicConfig` 정의와 그 허용 항목을 기대한다.
- **공개 값**: manager가 인증 없이 문서를 내주므로 비밀 값을 넣지 않는다.

## Sources

- #11969 (epic), 2026-12-24.
- backend.ai `v2` branch, `migrations/0093_public_app_config.sql`.

Related: [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.ko.md), [ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md).
