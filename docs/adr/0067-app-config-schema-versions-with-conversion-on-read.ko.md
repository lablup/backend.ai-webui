# 0067 — App config schema versions with conversion on read

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- app config 문서의 [sub-key](#용어)마다 schema version을 따로 두고, sub-key 객체 안에 `schemaVersion`으로 저장한다. 이 field가 없는 sub-key는 version 1이며, 지금까지의 모든 release가 쓴 모양이다.
- `react/src/helper/appConfigMigrations.ts`의 `APP_CONFIG_MIGRATIONS`가 sub-key마다 순서가 있는 순수 함수 목록을 가진다. 지금은 비어 있다. 저장된 모양을 바꾸는 release가 함수 하나를 뒤에 더한다.
- WebUI는 문서를 읽을 때 sub-key를 메모리에서만 변환한다. 새 모양은 누군가 그 sub-key를 다음에 저장할 때에만 manager에 도달한다.
- 변환할 수 없는 sub-key는 없는 값으로 읽히므로 page는 기본값을 보여 준다. 저장된 값은 그 sub-key를 다음에 저장할 때까지 남고, `AppConfigReadIssueNotifier`가 사용자에게 알린다.
- 이 WebUI가 아는 것보다 높은 version의 sub-key는 저장된 그대로 읽고 절대 쓰지 않는다.

## Context

- **Missing version**: `userConfig`, `domainConfig`, `publicConfigByDomain`은 모양의 version을 기록하지 않는다. 읽는 코드가 옛 값과 깨진 값을 구분할 수 없어서 `sanitizeDashboardPageConfig`와 `sanitizeBoard`는 맞지 않는 것을 버리고, 사용자는 알림 없이 꾸민 내용을 잃는다.
- **Independent sub-keys**: 문서 하나가 서로 무관한 기능의 sub-key를 담는다. `dashboard`(ADR 0026), `settings`(ADR 0028, ADR 0035), `themeFamily`(ADR 0043), `analytics`(ADR 0039)이다. 각각 쓰는 코드가 다르고 모양도 따로 바뀐다.
- **Whole-document upsert**: 쓰기는 scope 하나의 문서 전체를 교체한다(ADR 0033). 그래서 sub-key 하나를 바꾸는 client가 나머지 sub-key도 함께 돌려보낸다.
- **Existing version field**: 테마 문서 `publicConfigByDomain.<domain>.appearance`는 이미 `schemaVersion: 2`를 가지며 `pickValidAppearanceConfig`가 이를 검사한다.

아래 표는 각 scope를 누가 쓸 수 있는지 보여 준다. manager 소스(`api/rest/v2/app_config_fragment/registry.py`, `services/app_config/processors.py`, `api/adapters/app_config_fragment/KNOWLEDGE.md`)와 `data/schema.graphql`에서 읽은 내용이다.

| Scope  | manager 권한                                    | 쓰는 WebUI 화면                                                   |
| ------ | ----------------------------------------------- | ----------------------------------------------------------------- |
| PUBLIC | superadmin만                                    | System Settings, Branding(superadmin)                             |
| DOMAIN | domain scope에 create와 update 권한이 있는 role | System Settings, 공지(superadmin)                                 |
| USER   | 사용자 자신 또는 superadmin                     | 로그인한 사용자, 또는 act-as 대상의 `userConfig`를 쓰는 모든 화면 |

- **Reach of a script**: superadmin은 모든 scope의 fragment를 나열하고(`adminAppConfigFragments`) 어느 scope에나 쓸 수 있다(`scopedAtomicBulkUpsertAppConfigFragments`). 따라서 superadmin 계정을 쓰는 script는 모든 문서에 닿을 수 있다.

## 설계도

```mermaid
flowchart LR
  manager["Manager app config<br/>저장된 문서"]
  atom["myAppConfigState<br/>저장된 그대로"]
  read["readAppConfigDocument<br/>APP_CONFIG_MIGRATIONS"]
  readers["useMyAppConfig, account settings,<br/>System Settings, login page"]
  write["updateAppConfigDocument"]
  notifier["AppConfigReadIssueNotifier"]
  manager -- "로그인 때 읽기" --> atom
  atom -- "문서" --> read
  manager -- "scope 읽기, 익명 public 읽기" --> read
  read -- "현재 모양의 sub-key" --> readers
  atom -- "로그인한 사용자 문서의 문제" --> notifier
  readers -- "sub-key 하나의 변경" --> write
  atom -- "쓰기 기준이 되는 저장된 문서" --> write
  write -- "그 sub-key는 변환하고 version을 기록, 나머지는 저장된 그대로" --> manager
```

## Decision

### 1. sub-key마다 두는 version

- **Location**: version은 sub-key 자신의 객체 안에 있는 정수 `schemaVersion`이다. `userConfig.dashboard.schemaVersion`, `domainConfig.settings.schemaVersion`, `publicConfigByDomain.<domain>.settings.schemaVersion`에 있다.
- **Implicit version 1**: `schemaVersion`이 없는 sub-key와 객체가 아닌 sub-key(`themeFamily`, 세션 기록)는 version 1이다. 쓰기는 그 sub-key에 migration이 하나 이상 있을 때만 이 field를 더하므로, 이 결정은 저장된 문서를 바꾸지 않는다.
- **Reserved name**: sub-key 안의 설정, 대시보드 page, 그 밖의 항목은 `schemaVersion`이라는 이름을 쓸 수 없다.
- **Exception**: `appearance`는 자신의 검사를 유지한다. 이 결정의 두 함수는 `appearance`를 바꾸지 않고 통과시킨다.

### 2. migration 목록

- **Registry**: `APP_CONFIG_MIGRATIONS[configName][name]`은 배열이고 `name`은 sub-key이다. `publicConfigByDomain`에서는 모든 도메인의 slice에 적용된다. index `i`의 항목이 version `i + 1`을 `i + 2`로 바꾸고, 현재 version은 배열 길이에 1을 더한 값이다.
- **Contract**: migration은 sub-key 값의 순수 함수이다. version 1이 문자열이나 배열이었더라도 객체를 돌려주고, 변환할 수 없으면 throw한다. 실행하는 코드가 단계마다 `schemaVersion`을 기록하고, 읽는 코드는 이 field가 든 값을 받는다. migration은 자신의 sub-key만 본다.
- **Permanent entries**: 한번 반영된 migration은 고치거나 지우지 않는다. 문서가 몇 년 만에 처음 저장될 수도 있기 때문이다. migration마다 이전 release가 쓴 값으로 unit test를 둔다.
- **Order across branches**: release branch는 `main`에 있는 순서대로 migration을 가져간다. 그래서 version 번호는 모든 release에서 같은 모양을 뜻한다.
- **Shared shapes**: `userConfig.dashboard`, `domainConfig.dashboardTemplates`, `publicConfigByDomain.<domain>.dashboardTemplates`는 모두 panel key를 담는다. panel을 바꾸면 세 곳 각각에 migration을 등록한다.
- **When to add one**: 이전 release가 쓴 값을 잘못 읽거나 버리게 되는 release가 migration을 더한다. panel key의 이름 변경이나 설정의 구조 변경이 그렇다. 새 선택 field나 새 panel에는 필요 없으며, 옛 client도 그 옆에 계속 저장한다(ADR 0026, **Older clients**).

### 3. 읽을 때 변환

- **Read points**: `readAppConfigDocument`는 `useMyAppConfig`와 account settings가 읽는 `readableAppConfigState`, `useScopedAppConfig`, login page가 쓰는 `fetchPublicDomainConfigOnce`, 로그인 때의 `readDomainWebUISettings`에서 실행된다. 다른 방법으로 app config 문서를 읽는 코드도 이 함수를 부른다.
- **Stored copy**: `myAppConfigState`와 Relay store는 문서를 저장된 그대로 가지며, 쓰기는 그 위에서 만들어진다.
- **Rollback and replay**: 두 모양의 key는 섞이지 않는다. 실패한 쓰기는 자신이 version을 바꾼 sub-key를 통째로 rollback한다(`changedPaths`). reload는 서버의 sub-key를 변환한 뒤 보내지 않은 변경을 그 위에 다시 적용하므로, 바뀐 key만 교체되고 다른 client의 변경은 남는다(`replayChanges`). 서버에 그 sub-key가 더 없으면 바뀐 key와 version만 들어간다. 서버의 값이나 이 탭이 처음 읽은 값을 변환할 수 없으면 sub-key를 통째로 교체한다. 그 사이 더 새로운 WebUI가 저장한 sub-key에 대한 보내지 않은 변경은 reload가 버리고, 대기 중이던 그 sub-key의 저장은 reject한다.
- **Write**: `updateAppConfigDocument`는 변경이 속한 sub-key를 변환하고, 변경을 적용하고, version을 기록한다. sub-key 전체를 바꾸는 updater는 `schemaVersion`이 없는 값을 받으므로, 남길 것이 없으면 sub-key를 지운다. 나머지 sub-key는 저장된 그대로 돌려보낸다.
- **No write without a save**: 읽기는 mutation을 보내지 않는다. 그래서 scope를 쓸 수 없는 사용자는 아무것도 보내지 않고, act-as 탭은 page를 여는 것만으로 대상의 문서를 변환하지 않는다.

### 4. 변환할 수 없는 sub-key

- **Cause**: migration이 throw했거나 객체를 돌려주지 않았거나, `schemaVersion`이 양의 정수가 아니다.
- **Result**: 읽는 코드는 `undefined`를 받고, 아무것도 저장하지 않은 계정에 보여 주는 기본값을 보여 준다. 그 sub-key의 다음 저장은 빈 값에서 시작해 저장된 값을 교체한다.
- **Automatic writes**: `useSessionHistoryStore`는 이 브라우저의 옛 세션 기록을 스스로 올린다. 이런 sub-key에 migration을 더할 때는 그 쓰는 코드가 먼저 `readableAppConfigState.issues`를 검사하게 해서, 사용자의 저장만 저장된 값을 교체하게 한다. `startAccountUserSettingsSync`는 계정에 설정이 없을 때만 이 브라우저의 옛 설정(version 1)을 올린다. 먼저 변환한다. 변환에 실패하면 아무것도 저장하지 않고, 계정에 설정이 생긴 뒤에도 local 값을 남기며, 그 값에서 닫혀 있던 tour는 그 세션 동안 닫힌 상태로 둔다.
- **Tours**: tour를 닫는 것은 `settings`의 저장이 아니다. `settings`를 변환할 수 없거나 더 새로운 WebUI가 저장했으면 모든 tour를 이미 연 것으로 읽고, tour를 닫아도 아무것도 쓰지 않는다.
- **Notice**: `AppConfigReadIssueNotifier`가 page load마다 sub-key 이름을 담은 경고를 하나 보여 주고 error를 log에 남긴다. `userConfig`는 모든 사용자에게 알린다. 나머지 두 문서는 저장하는 page가 superadmin에게만 있으므로 superadmin에게만 알린다.

### 5. 더 새로운 WebUI가 저장한 sub-key

- **Read**: 값은 저장된 그대로 읽는 코드에 전달되고, 그 코드의 validator가 아는 것만 남긴다.
- **Write**: `updateAppConfigDocument`가 throw하므로 `set`, `reset`, `upsertScopedAppConfig`는 reject하고 그 sub-key에 대해 아무것도 보내지 않는다. 같은 문서의 다른 sub-key는 계속 쓸 수 있다.
- **Notice**: 같은 component가 두 번째 경고를 보여 주며, 여기에서 바꾼 내용은 저장되지 않는다고 알린다.

## 대안과 기각 사유

- **Upgrade script**: upgrade 때 script가 모든 문서를 변환한다. client에 옛 모양이 남지 않는다. 기각한다. WebUI는 정적 파일과 데스크톱 앱이라 upgrade 때 실행되는 단계가 없고, script에는 superadmin 자격 증명이 필요하며, 사용자가 저장하는 동안 문서를 덮어쓰게 된다. 같은 manager를 쓰는 옛 WebUI도 사용자가 저장할 때가 아니라 그 즉시 문서를 읽지 못하게 된다.
- **Write back on read**: client가 읽자마자 변환한 문서를 저장한다. 옛 모양이 더 빨리 사라진다. 기각한다. domain과 public 문서를 읽는 사용자 대부분은 그 문서를 쓸 수 없고, act-as 탭에서 page를 여는 것만으로 대상 계정이 바뀐다.
- **One version per document**: 숫자 하나가 문서 전체를 나타낸다. 기각한다. `dashboard`가 바뀌면 옛 WebUI가 `settings`도 저장할 수 없게 된다.
- **Version map beside the sub-keys**: `userConfig.schemaVersions.dashboard`는 문자열이나 배열에도 version을 줄 수 있다. 기각한다. sub-key를 통째로 교체하는 옛 client가 옛 모양 옆에 새 version을 남긴다. 객체 안에 두면 version은 자신이 설명하는 값과 함께 사라진다.
- **Saving over a newer sub-key**: 옛 client가 자신의 모양으로 저장하고 version을 낮춘다. 그 사용자는 계속 고칠 수 있다. 기각한다. 더 새로운 WebUI가 저장한 내용을 사용자가 잃는다.

## Consequences

- **Releases before this one**: 26.10은 app config를 읽고 쓰지만 `schemaVersion`을 모른다. 26.10의 validator는 이 field를 무시하고 쓰기는 이 field를 남긴다. 그래서 더 새로운 WebUI가 `dashboard`나 `settings`를 변환한 뒤에는 26.10 client가 높은 version 아래에 version 1의 page나 설정을 쓸 수 있다. 26.10이 version field를 읽지 않으므로 어떤 version field로도 이를 막을 수 없다.
- **Mixed deployments**: 사용자가 변환된 sub-key를 새 WebUI에서 저장하면, 옛 WebUI는 그 sub-key를 일부만 또는 기본값으로 보여 주고 저장할 수 없다.
- **Unvalidated values**: `userConfig.settings`와 세션 기록에는 validator가 없어서, 옛 client는 더 새로운 값을 지금처럼 검사 없이 읽는 코드에 넘긴다. 새 모양이 옛 읽기 코드를 깨뜨릴 값은 migration 대신 새 이름을 쓴다.
- **Shared settings sub-key**: `domainConfig.settings`는 System Settings와 공지를 함께 담는다. 변환할 수 없으면 둘 중 하나를 저장할 때 다른 하나의 저장된 값이 사라진다.
- **Concurrent sessions**: 쓰기는 이번 page load가 읽은 문서 위에서 만들어진다(ADR 0033). 다른 client가 sub-key를 변환하기 전에 열린 탭은 여전히 그것을 옛 모양과 옛 version으로 교체하므로, 새 client가 그 안에서 바꾼 내용은 사라진다.
- **Merged defaults**: manager는 DOMAIN과 USER scope의 `userConfig`를 key마다 merge한다. 두 scope가 한 sub-key의 서로 다른 version을 가지면, merge된 객체는 version 하나 아래에 두 모양을 섞는다. DOMAIN scope에 `userConfig`를 쓰는 WebUI 화면은 없다. API로 쓰는 관리자는 migration이 있는 sub-key의 기본값을 그곳에 두지 않는다.
- **Old shapes in the bundle**: 모든 migration은 login page의 bundle을 포함해 client 코드에 남는다.

## 출처

- #11454 — 이 결정, 2026-12-24.
- manager 소스 `6650295627`(26.10.0)과 `data/schema.graphql`. 읽기만 했고, 실행 중인 manager에 쓰기를 시도하지는 않았다.
- `26.10` branch의 app config를 읽고 쓰는 코드. `26.9`는 app config를 쓰지 않는다.

관련: [ADR 0026](0026-dashboard-boards-in-manager-app-config.ko.md), [ADR 0028](0028-webui-settings-in-the-app-config-settings-key.ko.md), [ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md), [ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md).

## 용어

| 용어    | 뜻                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| sub-key | `userConfig`나 `domainConfig`의 최상위 key, 또는 `publicConfigByDomain`에서 도메인 하나의 slice 안에 있는 key이다. `dashboard`, `settings` 등이다. |
