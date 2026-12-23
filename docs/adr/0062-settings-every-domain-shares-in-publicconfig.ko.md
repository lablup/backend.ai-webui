# 0062 — Settings every domain shares in publicConfig

## Summary

- 모든 도메인에 값이 하나인 WebUI 설정은 `publicConfig` app config 문서의 `settings` 아래에 둔다. 첫 설정은 `maxDecimalPlaces`다.
- 시스템 설정에서 superadmin만 저장한다. 로그인한 모든 사용자가 로그인할 때 읽는다.
- 이 문서는 [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.ko.md) 가운데 설정을 public 문서와 domain 문서에 둔다는 부분만 대체한다. [ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md)의 로그인 읽기와 settings 층에는 `publicConfig`를 더하고, [ADR 0034](0034-system-settings-changes-applied-without-a-reload.ko.md) 2절의 다시 만들기에는 세 번째 층으로 더한다.

## Context

- **Earlier rule**: ADR 0028은 설정을 도메인마다 `publicConfigByDomain.<domain>.settings` 또는 `domainConfig.settings`에 저장한다.
- **Manager definition**: v2 manager는 `publicConfig`를 정의하고 허용 scope는 `public`(rank 100) 하나다. 문서를 도메인으로 나누지 않는다.

## 설계도

```mermaid
flowchart LR
  page["System Settings"]
  doc["publicConfig.settings"]
  signin["sign-in query<br/>myAppConfigs"]
  state["loginConfigState"]
  format["getMaxDecimalPlaces"]
  page -- "superadmin saves" --> doc
  doc -- "myAppConfigs 응답" --> signin
  signin -- "readWebUISettingsRow 결과" --> state
  state -- "setMaxDecimalPlaces" --> format
```

## Decision

### 1. A third scope in the definition table

`WEBUI_SETTING_DEFINITIONS`는 공통 설정에 scope `global`을 준다. `withWebUISettings`는 public 문서와 domain 문서 다음에 `globalWebUISettingsState`를 적용하고, 다른 scope의 문서에 있는 key는 무시한다. 검증은 ADR 0028의 것을 쓴다. 시스템 설정은 `publicConfig`의 `settings` key에 `upsertScopedAppConfig`로 저장하고(ADR 0033), JSON Config는 이 값을 `global` 아래에서 읽고 쓴다.

### 2. Read at sign-in

로그인 쿼리가 `myAppConfigs`에 `publicConfig`도 요청하고, 그 값을 `setMaxDecimalPlaces`에 넘긴다. 값이 없거나 서버에 정의가 없으면 코드 기본값을 쓴다. 바꾼 값은 다른 사용자에게 다음 로그인이나 page load부터 보이고, 이미 화면에 있는 숫자는 다시 format하지 않는다. 사용자가 다른 서버에 접속하면 `loadConfigFromWebServer`가 이 값을 지운다.

### 3. Reset all leaves it

시스템 설정의 전체 초기화는 현재 도메인이 저장한 것만 지운다. 공통 값은 그 행에서 초기화한다.

## 대안과 기각 사유

- **A key in every domain document**: 새 문서를 읽지 않아도 된다. 값이 도메인마다 달라지고 새 도메인에는 값이 없어 기각한다.
- **Reading it before sign-in**: 익명 읽기를 쓰면 로그인 화면에서도 쓸 수 있다. 로그인 화면에는 이 값에 따라 달라지는 숫자가 없어 기각한다.

## Consequences

- **Diagnostics**: app config 검사는 `publicConfig` 정의와 그 허용 항목을 기대한다.
- **Public value**: manager가 인증 없이 문서를 내주므로 비밀 값을 넣지 않는다.

## 출처

- #11969 (epic), 2026-12-24.
- backend.ai `v2` branch, `migrations/0093_public_app_config.sql`.

관련: [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.ko.md), [ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md).
