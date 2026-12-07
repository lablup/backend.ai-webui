# 0043 — Theme family sync at sign-in

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 다른 계정으로 sign-in한 뒤에 [shell](#용어)의 [theme provider](#용어)들이 이전 계정의 [theme family](#용어)를 유지했다(#11437). shell이 이미 있는 commit에서 그 provider들에 새 family를 주면 shell의 `WebUIThemeProvider`가 brand theme CSS의 owner가 되고, 그 뒤 admin console에서 그 CSS가 사라진다.
- `react/src/hooks/useLocalStorageGlobalState.tsx`의 `createGlobalStorageStateHook`은 storage key의 값을 Jotai atom에 둔다. 만들어진 hook을 호출하는 모든 component가 그 atom을 읽으므로, mount effect에서 쓴 값이 같은 commit에 mount되는 component에도 전달된다.
- `react/src/components/MainLayout/AccountThemeFamilyGate.tsx`의 `AccountThemeFamilyGate`는 계정의 `userConfig.themeFamily`를 [family mirror](#용어)에 쓴다. 그리고 app-level theme provider가 그 family를 render한 commit의 다음 commit에 shell을 render하므로, brand [runtime theme](#용어)의 CSS는 app-level provider가 주입한다.
- theme provider들은 tree에서 자리를 옮기지 않고, Astryx와 `@lablup/ui-common`도 바뀌지 않는다.
- **Out of scope**: shell이 mount된 상태에서 family나 [appearance document](#용어)가 바뀌는 경우는 다루지 않는다(#11472).

## Context

- **Theme family**: appearance document는 `theme.families` 아래에 family들을 나열하고, 사용자는 User Settings에서 하나를 고른다. 계정은 그 선택을 `userConfig.themeFamily`에 저장한다([ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md)).
- **Family mirror**: `react/src/hooks/useCustomThemeConfig.tsx`는 그 선택의 사본을 localStorage의 `backendaiwebui.settings.themeFamily`에 두고, act-as 탭에서는 sessionStorage에 둔다([ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md)). `index.html`의 boot script가 React render 전에 그 사본을 읽는다. 사본은 logout 뒤에도 남으므로, 다음 계정은 이전 계정의 family로 시작한다.
- **Theme providers**: `DefaultProvidersForReactRoot`의 `WebUIThemeProvider`가 `brand` role의 app-level `<Theme>`이다. `MainLayout`에 있는 shell의 `WebUIThemeProvider`는 shell을 두 번째 `<Theme>`으로 감싸고, 그 role은 admin console에서 `admin`, 그 밖에서는 `brand`다. `MainLayout`은 두 theme을 gate 위에서 `useWebUIThemes`로 받고, 이 element는 gate 아래에 mount된다. shell 안의 영역은 `admin` role이나 `mode="invert"`를 준 또 다른 `WebUIThemeProvider`들이 감싼다.
- **Theme names**: `useWebUIThemes`는 각 role의 theme을 `resolveRoleTheme`으로 정하고, `computeThemeName`이 theme 이름을 `bai-r<rev>-<family>-<role>-h<hash>`로 짓는다. 그래서 user console에서는 app-level provider와 shell의 `WebUIThemeProvider`가 같은 theme 이름을 쓴다.
- **Precompiled theme**: 기본 제공 `default` family의 brand theme은 미리 compile되어 있고(`builtBackendAiBrandTheme`), 어떤 `<Theme>`도 그 CSS를 주입하지 않는다. 그 밖의 theme은 모두 runtime theme이다.
- **First injector**: `@lablup/ui-common`이 고정한 버전인 Astryx 0.7.11에서, `Theme`의 `useThemeStyleInjection`은 runtime theme의 CSS를 그 theme 이름을 처음 쓰는 `<Theme>`에서 주입한다. 같은 이름을 쓰는 이후의 `<Theme>`은 모두 주입을 건너뛴다.
- **Removal**: CSS를 주입한 `<Theme>`은 자신의 `theme` prop이 바뀌거나 unmount될 때, 다른 `<Theme>`이 그 이름을 아직 쓰고 있어도 CSS를 제거한다.
- **Effect order**: React는 한 commit 안에서 descendant의 insertion effect를 ancestor의 것보다 먼저 실행하므로, descendant가 first injector가 된다.
- **Stale family**: `DismissSplashOnMount`가 mount effect에서 계정의 family를 mirror에 썼다. 이전 hook은 쓰기를 DOM event로 알렸고, 각 caller는 `useEffect`에서 listener를 추가했다. shell의 theme provider들은 `DismissSplashOnMount`와 같은 commit에 mount되어 아직 listener가 없었고, 이전 계정의 family를 유지했다.
- **Lost brand CSS**: 모든 caller가 값 하나를 공유하면, shell이 mount된 상태에서 일어난 쓰기는 app-level provider와 shell의 `WebUIThemeProvider`를 한 commit에 새 family로 바꾼다. shell의 provider가 descendant이므로 brand CSS를 주입한다. admin console에서 shell의 provider는 admin theme으로 바뀌면서 brand CSS를 제거하는데, app-level provider는 `<html>`, `NotificationHost`, 그리고 `FolderExplorerOpener`와 `FileUploadManager`처럼 `routes.tsx`가 `MainLayout` 옆에 render하는 component에 그 CSS를 계속 쓴다.

## 설계도

```mermaid
sequenceDiagram
  participant signin as connectViaGQL
  participant gate as AccountThemeFamilyGate
  participant atom as Family mirror atom
  participant storage as localStorage or sessionStorage
  participant app as App-level WebUIThemeProvider
  participant shell as Shell with its WebUIThemeProvider
  signin->>gate: client 준비 완료, userConfig.themeFamily 로드됨
  Note over gate: Commit 1에서 gate가 shell 없이 mount된다
  gate->>atom: effect가 계정의 family를 쓴다
  atom->>storage: family의 JSON
  atom->>app: 계정의 family
  atom->>gate: 계정의 family
  Note over app: Commit 2에서 계정 family의 brand CSS를 주입한다
  gate->>gate: effect가 isShellAllowed를 켠다
  gate->>shell: commit 3에서 shell을 render한다
  Note over shell: brand CSS가 이미 있어서 shell의 provider는 주입하지 않는다
  Note over gate: family가 같거나 read가 loaded가 아니면 commit 1에서 shell을 render한다
```

## Decision

### 1. One Jotai atom per storage key

- **Factory**: `createGlobalStorageStateHook(getStorage: () => Storage | undefined)`는 module scope에서 호출하며 hook을 돌려준다. `useLocalStorageGlobalState`가 localStorage용으로 만든 hook이다. `react/src/hooks/useCustomThemeConfig.tsx`는 `() => (getActAsTarget() ? sessionStorage : localStorage)`로 두 번째 hook `useThemeFamilyGlobalState`를 만든다.
- **Hook shape**: 만들어진 hook은 `useGlobalStorageState<T>(key: string, defaultValue: T)`이고 `readonly [T, (next: T) => void]`를 돌려준다. setter는 updater 함수가 아니라 값을 받는다.
- **Atom**: 만들어진 hook은 저마다 factory 안에서 만든 `atomFamily`에 storage key마다 atom 하나를 둔다. atom은 그 hook으로 마지막에 쓴 값을 들고, 모든 caller가 `useAtom`으로 그 값을 읽는다. Jotai는 caller가 구독할 때 store를 다시 읽으므로, 쓰기가 일어난 commit에 mount된 caller도 다음 render에서 쓴 값을 render한다.
- **One hook per key**: storage key 하나는 만들어진 hook 하나로만 읽고 쓴다. 만들어진 hook 둘은 atom을 공유하지 않기 때문이다.
- **First read**: 아직 어떤 caller도 쓰지 않았으면 atom이 storage를 동기적으로 읽으므로, 첫 render가 저장된 값을 갖는다.
- **Write**: setter는 값의 JSON round trip 결과를 atom에 넣고 같은 호출에서 storage에도 쓴다. `index.html`이 React보다 먼저 storage를 읽기 때문이다. 값이 `undefined`이면 setter는 항목을 지운다.
- **Refused write**: storage가 쓰기를 거부하면 atom은 마지막 caller가 unmount된 뒤에도 그 값을 유지하고, hook으로 다음 쓰기가 일어나면 바꾼다.
- **Outside writes**: hook은 `storage` event를 듣지 않는다. caller가 하나라도 mount되어 있는 동안에는 모든 caller가 atom을 읽으므로, 다른 탭이나 다른 코드가 storage에 쓴 값은 읽지 않는다. mount된 caller가 없다가 첫 caller가 mount되면 atom이 storage를 다시 읽는다.
- **Failure report**: hook은 실패한 storage 읽기, 쓰기, 삭제를 `console.error`로 알린다.
- **Users**: `react/src/hooks/useThemeMode.tsx`의 `ThemeModeProvider`는 `useLocalStorageGlobalState`로 `themeMode`를 유지한다. `react/src/hooks/useCustomThemeConfig.tsx`의 `useThemeFamilyMirror`는 `useThemeFamilyGlobalState`로 family mirror를 유지한다.

### 2. `AccountThemeFamilyGate` writes the mirror

- **Place**: `MainLayout`은 자신의 `<Suspense>` 안에서 gate로 `DismissSplashOnMount`, `PrefetchLabelableEntityTypes`, shell의 `WebUIThemeProvider`를 감싼다. gate는 `children`만 받는다.
- **Routes without the gate**: `/` route만 `MainLayout`을 render한다. `/interactive-login`, `/cli-login`, `/edu-applauncher`, `/applauncher` route는 gate를 render하지 않고, 그 route의 app-level `WebUIThemeProvider`는 mirror에 있는 family를 유지한다.
- **Wait**: gate는 `useSuspendedBackendaiClient`를 호출하므로, sign-in이 `myAppConfigState`를 채운 뒤에 render된다(ADR 0033). `DismissSplashOnMount`와 `PrefetchLabelableEntityTypes`는 gate 아래에서 render되므로 따로 기다리지 않는다.
- **Mirror access**: `useThemeFamilyMirror()`는 `readonly [string | undefined, (next: string | undefined) => void]`를 돌려준다. 값은 저장된 그대로의 family로, appearance document에 없는 family를 `useCustomThemeConfig`가 `default`로 바꾸기 전의 값이다.
- **Write**: gate는 mirror를 `useMyAppConfig('userConfig', 'themeFamily')`와 비교한다. `useMyAppConfig`가 네 번째 항목으로 돌려주는 read status가 `loaded`이고 두 값이 다르면, effect가 계정의 family를 쓰고, 계정에 family가 없으면 `undefined`를 쓴다.
- **Failed read**: read status가 `loaded`가 아니면 gate는 mirror를 유지하고 아무것도 쓰지 않는다.
- **Write window**: effect는 mount될 때 실행되고, shell이 mount되기 전에 계정의 family가 바뀌면 다시 실행된다. shell이 mount된 뒤에는 gate가 쓰지 않는다. 이후의 변경은 서버가 받아들인 뒤 `UserSettingsGeneralPane`이 `setActiveThemeFamily`로 쓴다.
- **Splash**: `DismissSplashOnMount`는 gate의 child로 남고 mirror에 쓰지 않으므로, shell이 mount될 때까지 splash가 화면을 덮는다.

### 3. The shell mounts one commit after the family matches

- **Flag**: gate는 state `isShellAllowed`가 true인 동안에만 children을 render한다. mirror가 이미 계정의 family를 갖고 있거나 read status가 `loaded`가 아니면 이 state는 true로 시작한다.
- **Later commit**: 그렇지 않으면, gate가 mirror와 계정의 family가 같은 상태로 render한 commit 뒤에 effect가 flag를 켠다. app-level `WebUIThemeProvider`는 같은 atom을 읽는 `useWebUIThemes`에서 theme을 받아 그 commit에 함께 바뀌므로, shell의 provider들이 mount되기 전에 brand CSS를 주입해 둔다.
- **Transition**: effect는 `startTransition` 안에서 flag를 켠다. 그래서 첫 render에서 suspend하는 shell이 gate를 감싼 `<Suspense>`의 fallback을 다시 띄우지 않는다.
- **One direction**: flag는 false로 돌아가지 않는다. 그래서 이후에 `userConfig.themeFamily`와 mirror가 달라져도 shell이 unmount되지 않는다.

### 4. Rules for code near the gate

- **No theme in the gate**: `AccountThemeFamilyGate`는 `<Theme>`을 render하지 않는다. 거기에 `<Theme>`이 있으면 app-level provider와 같은 commit에 family를 바꾸고 brand CSS를 주입하게 된다.
- **Themes outside the gate**: `/` route에서 `react/src`가 gate 밖에 render하는 `<Theme>`은 `DefaultProvidersForReactRoot`의 `WebUIThemeProvider` 하나뿐이다. gate 위의 `MainLayout`, `LoginView`, 그리고 `routes.tsx`가 `MainLayout` 옆에 render하는 component는 `<Theme>`을 render하지 않는다. `MainLayout`은 gate 위에서 `useWebUIThemes`를 호출하지만, 자신의 `WebUIThemeProvider`는 gate 안에 render한다.
- **Mirror writers**: mirror에는 gate가 `useThemeFamilyMirror`로, `UserSettingsGeneralPane`이 `setActiveThemeFamily`로 쓰고, 그 밖의 코드는 쓰지 않는다. family가 필요한 코드는 `useCustomThemeConfig`를 읽는다.
- **Enforcement**: 이 세 규칙을 검사하는 lint rule은 없고, review가 확인한다.

## 대안과 기각 사유

- **Atom-backed hook alone**: hook만 바꿔도 모든 provider가 계정의 family를 받는다. 이 안은 기각한다. shell이 쓰기보다 먼저 mount되어, shell의 `WebUIThemeProvider`가 brand CSS를 주입하고 admin console에서 제거하기 때문이다.
- **Role in the app-level theme**: app-level `<Theme>`이 route scope에서 role을 받고 shell의 `WebUIThemeProvider`를 없애면, app-level에 provider가 하나만 남는다. 이 안은 기각한다. app-level `<Theme>`이 admin console에서 admin CSS를 주입하고 route가 project admin page로 바뀔 때 제거하는데, 그곳에 중첩된 `admin` role의 `WebUIThemeProvider`가 그 CSS를 아직 쓰기 때문이다.
- **CSS-holding theme**: theme 이름마다 빈 `<Theme>`을 먼저 mount하면 그 `<Theme>`이 CSS를 주입하고 바뀌지 않는다. 이 안은 기각한다. 그 `<Theme>`이 각 이름의 다른 모든 사용자보다 먼저 mount될 때만 동작하는데 이를 검사하는 것이 없고, 사용자가 보지 않을 수도 있는 theme까지 build하기 때문이다.
- **Reference-counted injection**: Astryx 0.7.12는 theme 이름을 쓰는 `<Theme>`을 세고 마지막 `<Theme>`이 떠날 때 CSS를 제거하므로, 모든 경우에서 순서 제약이 사라진다. 이번 변경에서는 이 안을 기각한다. `@lablup/ui-common`이 Astryx pin을 올려야 WebUI가 그 버전을 받는데, 이 저장소만으로는 pin을 올릴 수 없기 때문이다(#11472).
- **`atomWithStorage` from jotai**: `subscribe`가 없는 storage adapter를 준 `atomWithStorage`를 쓰면 직접 만든 atom을 더 적은 줄로 대신할 수 있다. 이 안은 기각한다. atom이 첫 subscriber를 얻을 때마다 storage를 다시 읽어서 storage가 거부한 값을 잃고, JSON round trip 결과가 아니라 caller가 준 값을 그대로 들기 때문이다. 두 동작을 모두 지키려면 같은 코드를 adapter 안으로 옮겨야 한다.
- **Write during sign-in**: `connectViaGQL`이 component 없이 `setMyAppConfigs` 바로 뒤에 mirror를 쓸 수 있다. 이 안은 기각한다. `connectViaGQL`이 같은 호출에서 client를 준비 상태로 만들므로, app-level provider의 commit과 shell의 mount 순서가 React가 두 update를 schedule하는 방식에 달리고, 어느 component의 코드에도 그 순서가 드러나지 않기 때문이다.

## Consequences

- **Sign-in commits**: family가 바뀌는 sign-in은 shell이 mount되기까지 commit이 두 번 더 들고, 그동안 splash가 화면을 덮는다. family가 그대로인 sign-in은 gate의 첫 commit에 shell을 mount한다.
- **Brand CSS owner**: sign-in은 shell의 provider를 brand runtime theme CSS의 injector로 만들지 않으므로, 그 뒤에 user console과 admin console 사이를 오가도 그 CSS가 제거되지 않는다.
- **Admin CSS owner**: gate는 brand theme의 순서만 정한다. admin theme의 CSS는 여전히, 그 이름을 처음 쓰는 commit에서 insertion effect가 가장 먼저 실행되는 admin provider가 주입한다.
- **One family per document**: 한 document의 theme provider들은 family가 서로 어긋날 수 없다. 다른 탭이 storage에 쓴 변경은 다음 page load에서 읽는다.
- **Changes under a mounted shell**: gate는 sign-in 때의 family 쓰기 순서만 정한다. User Settings에서 family를 바꾸거나, shell이 mount된 상태에서 `loadCustomThemeConfig`가 appearance document를 확정하거나 Branding page가 적용하면, mount된 모든 provider가 여전히 한 commit에 바뀐다(#11472).
- **Astryx version**: 3절과 4절은 Astryx 0.7.11까지만 필요하다. 0.7.12부터는 theme의 CSS가 그 이름을 쓰는 마지막 `<Theme>`이 unmount될 때까지 남으므로, 1절의 hook만으로 brand CSS가 유지된다.
- **Unchecked rules**: gate 밖에 render한 `<Theme>`이나 mirror의 세 번째 writer는 admin console에서 brand CSS가 다시 사라지게 만들 수 있다. `AccountThemeFamilyGate.test.tsx`가 실제 Astryx `Theme`으로 gate 자체의 순서를 검증한다.

## 출처

- GitHub issue #11437, 2026-11-30 결정. PR #11438이 기각한 대안 "Role in the app-level theme"을 구현했고, 그 PR의 `MainLayout.tsx` review thread가 admin CSS가 사라지는 경우를 설명한다.
- mount된 shell 아래에서 일어나는 변경은 GitHub issue #11472가 다룬다.
- Astryx 0.7.11과 0.7.12의 `@astryxdesign/core` `src/theme/Theme.tsx`에 있는 `useThemeStyleInjection`, 그리고 `jotai` 2.20.2의 `useAtomValue`.
- 관련: [ADR 0033](0033-scoped-and-merged-app-config-hooks.ko.md) (`userConfig`의 sign-in read), [ADR 0035](0035-personal-settings-in-the-user-app-config.ko.md) (act-as 탭의 family mirror), [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md) (`Theme`은 `@lablup/ui-common`에서 온다).

## 용어

| Term                | Meaning                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| theme family        | theme family는 appearance document에 있는 이름 붙은 theme seed 묶음 하나로, `default`나 `stained`처럼 사용자가 User Settings에서 고른다.                                        |
| family mirror       | family mirror는 계정의 theme family를 localStorage나 sessionStorage에 둔 사본으로, `index.html`이 React render 전에 읽는다. ADR 0035와 코드 comment는 FOUC mirror라고도 부른다. |
| theme provider      | theme provider는 `WebUIThemeProvider`처럼 Astryx `<Theme>`을 render하는 component다.                                                                                            |
| shell               | shell은 `MainLayout`이 `AccountThemeFamilyGate` 안에 render하는 전부로, header, sider, route된 page를 가진 `BAIAppShell`이다.                                                   |
| appearance document | appearance document는 domain이 저장한 `appearance` slice이고, domain이 저장한 것이 없으면 기본 제공 `resources/theme.json`이다(`useRawCustomThemeConfig`).                      |
| runtime theme       | runtime theme은 appearance document로 브라우저에서 만드는 theme으로, Astryx가 미리 compile한 파일을 읽지 않고 CSS를 document에 주입한다.                                        |
