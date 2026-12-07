# 0043 — Theme family sync at sign-in

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- After a sign-in with another account, the [theme providers](#glossary) of the [shell](#glossary) kept the previous account's [theme family](#glossary) (#11437). Giving them the new family in the commit that already holds the shell makes the shell's `WebUIThemeProvider` the owner of the brand theme's CSS, and the admin console then loses that CSS.
- `createGlobalStorageStateHook` in `react/src/hooks/useLocalStorageGlobalState.tsx` keeps the value of a storage key in a Jotai atom. Every component that calls the created hook reads that atom, so a value written from a mount effect reaches the components that mount in the same commit.
- `AccountThemeFamilyGate` in `react/src/components/MainLayout/AccountThemeFamilyGate.tsx` writes the account's `userConfig.themeFamily` into the [family mirror](#glossary). It renders the shell one commit after the app-level theme provider rendered that family, so the app-level provider injects the CSS of a brand [runtime theme](#glossary).
- The theme providers keep their places in the tree, and neither Astryx nor `@lablup/ui-common` changes.
- **Out of scope**: a change of the family or of the [appearance document](#glossary) while the shell is mounted (#11472).

## Context

- **Theme family**: The appearance document lists the families under `theme.families`, and a user picks one in User Settings. The account keeps the choice in `userConfig.themeFamily` ([ADR 0033](0033-scoped-and-merged-app-config-hooks.md)).
- **Family mirror**: `react/src/hooks/useCustomThemeConfig.tsx` keeps a copy of the choice in localStorage under `backendaiwebui.settings.themeFamily`, and in sessionStorage in an act-as tab ([ADR 0035](0035-personal-settings-in-the-user-app-config.md)). The boot script in `index.html` reads the copy before React renders. The copy survives logout, so the next account starts with the previous account's family.
- **Theme providers**: The `WebUIThemeProvider` in `DefaultProvidersForReactRoot` is the app-level `<Theme>`, with the `brand` role. The shell's `WebUIThemeProvider` in `MainLayout` wraps the shell in a second `<Theme>`, whose role is `admin` on the admin console and `brand` elsewhere. `MainLayout` takes both themes from `useWebUIThemes` above the gate, and the element mounts under the gate. Further `WebUIThemeProvider` elements, with the `admin` role or `mode="invert"`, wrap regions inside the shell.
- **Theme names**: `useWebUIThemes` resolves each role's theme with `resolveRoleTheme`, and `computeThemeName` names the theme `bai-r<rev>-<family>-<role>-h<hash>`. On the user console the app-level provider and the shell's `WebUIThemeProvider` therefore use the same theme name.
- **Precompiled theme**: The brand theme of the shipped `default` family is precompiled (`builtBackendAiBrandTheme`), and no `<Theme>` injects its CSS. Every other theme is a runtime theme.
- **First injector**: In Astryx 0.7.11, the version `@lablup/ui-common` pins, `useThemeStyleInjection` in `Theme` injects a runtime theme's CSS from the first `<Theme>` that uses the theme's name. Every later `<Theme>` with that name skips the injection.
- **Removal**: The `<Theme>` that injected the CSS removes it when its `theme` prop changes or when it unmounts, also while other `<Theme>`s still use the name.
- **Effect order**: Within one commit React runs a descendant's insertion effect before its ancestor's, so the descendant is the first injector.
- **Stale family**: `DismissSplashOnMount` wrote the account's family into the mirror from a mount effect. The earlier hook announced a write through a DOM event, and each caller added its listener in `useEffect`. The shell's theme providers mounted in the same commit as `DismissSplashOnMount`, so they had no listener yet and kept the previous account's family.
- **Lost brand CSS**: Once every caller shares one value, a write made while the shell is mounted switches the app-level provider and the shell's `WebUIThemeProvider` to the new family in one commit. The shell's provider is the descendant, so it injects the brand CSS. On the admin console it switches to the admin theme and removes the brand CSS, which the app-level provider still uses for `<html>`, `NotificationHost` and the components `routes.tsx` renders beside `MainLayout`, such as `FolderExplorerOpener` and `FileUploadManager`.

## Diagram

```mermaid
sequenceDiagram
  participant signin as connectViaGQL
  participant gate as AccountThemeFamilyGate
  participant atom as Family mirror atom
  participant storage as localStorage or sessionStorage
  participant app as App-level WebUIThemeProvider
  participant shell as Shell with its WebUIThemeProvider
  signin->>gate: client ready, userConfig.themeFamily loaded
  Note over gate: Commit 1 mounts the gate without the shell
  gate->>atom: effect writes the account's family
  atom->>storage: JSON of the family
  atom->>app: account's family
  atom->>gate: account's family
  Note over app: Commit 2 injects the brand CSS of the account's family
  gate->>gate: effect sets isShellAllowed
  gate->>shell: commit 3 renders the shell
  Note over shell: The brand CSS exists, so no shell provider injects it
  Note over gate: With the same family or a read that is not loaded, commit 1 renders the shell
```

## Decision

### 1. One Jotai atom per storage key

- **Factory**: `createGlobalStorageStateHook(getStorage: () => Storage | undefined)` is called at module scope and returns a hook. `useLocalStorageGlobalState` is the hook created for localStorage. `react/src/hooks/useCustomThemeConfig.tsx` creates a second one, `useThemeFamilyGlobalState`, with `() => (getActAsTarget() ? sessionStorage : localStorage)`.
- **Hook shape**: The created hook is `useGlobalStorageState<T>(key: string, defaultValue: T)` and returns `readonly [T, (next: T) => void]`. The setter takes a value, not an updater function.
- **Atom**: Each created hook holds one atom per storage key, in an `atomFamily` created inside the factory. The atom holds the value last written through that hook, and every caller reads it with `useAtom`. Jotai reads the store again when a caller subscribes, so a caller that mounts in the commit of a write renders the written value next.
- **One hook per key**: A storage key is read and written through one created hook only, because two created hooks do not share atoms.
- **First read**: While no caller has written, the atom reads the storage synchronously, so the first render has the stored value.
- **Write**: The setter stores the JSON round trip of the value in the atom and writes it to the storage in the same call, because `index.html` reads the storage before React. A value of `undefined` removes the entry.
- **Refused write**: When the storage refuses a write, the atom keeps the value, also after the last caller unmounted, until the next write through the hook.
- **Outside writes**: The hook does not listen to the `storage` event. While a caller is mounted, every caller reads the atom, so a write another tab or other code makes to the storage is not read. When the first caller mounts after none was mounted, the atom reads the storage again.
- **Failure report**: The hook reports a storage read, write or remove that fails with `console.error`.
- **Users**: `ThemeModeProvider` in `react/src/hooks/useThemeMode.tsx` keeps `themeMode` through `useLocalStorageGlobalState`. `useThemeFamilyMirror` in `react/src/hooks/useCustomThemeConfig.tsx` keeps the family mirror through `useThemeFamilyGlobalState`.

### 2. `AccountThemeFamilyGate` writes the mirror

- **Place**: `MainLayout` renders the gate inside its `<Suspense>`, around `DismissSplashOnMount`, `PrefetchLabelableEntityTypes` and the shell's `WebUIThemeProvider`. The gate takes only `children`.
- **Routes without the gate**: Only the `/` route renders `MainLayout`. The routes `/interactive-login`, `/cli-login`, `/edu-applauncher` and `/applauncher` render no gate, and their app-level `WebUIThemeProvider` keeps the mirrored family.
- **Wait**: The gate calls `useSuspendedBackendaiClient`, so it renders after sign-in filled `myAppConfigState` (ADR 0033). `DismissSplashOnMount` and `PrefetchLabelableEntityTypes` render under it and need no wait of their own.
- **Mirror access**: `useThemeFamilyMirror()` returns `readonly [string | undefined, (next: string | undefined) => void]`. The value is the family as stored, before `useCustomThemeConfig` falls back to `default` for a family the appearance document lacks.
- **Write**: The gate compares the mirror with `useMyAppConfig('userConfig', 'themeFamily')`. When the read status that `useMyAppConfig` returns as its fourth item is `loaded` and the two differ, an effect writes the account's family, or `undefined` when the account has none.
- **Failed read**: When the read status is not `loaded`, the gate keeps the mirror and writes nothing.
- **Write window**: The effect runs on mount, and again when the account's family changes before the shell mounts. After the shell mounted the gate never writes: `UserSettingsGeneralPane` writes a later change with `setActiveThemeFamily`, after the server accepted it.
- **Splash**: `DismissSplashOnMount` stays a child of the gate and does not write the mirror, so the splash covers the screen until the shell mounts.

### 3. The shell mounts one commit after the family matches

- **Flag**: The gate renders its children only while its state `isShellAllowed` is true. The state starts true when the mirror already holds the account's family, or when the read status is not `loaded`.
- **Later commit**: Otherwise an effect sets the flag after the commit in which the gate rendered the mirror equal to the account's family. The app-level `WebUIThemeProvider` takes its theme from `useWebUIThemes`, which reads the same atom, and switches in that commit, so it has injected the brand CSS before the shell's providers mount.
- **Transition**: The effect sets the flag inside `startTransition`, so a shell that suspends on its first render does not make the `<Suspense>` around the gate show its fallback again.
- **One direction**: The flag never returns to false, so a later difference between `userConfig.themeFamily` and the mirror does not unmount the shell.

### 4. Rules for code near the gate

- **No theme in the gate**: `AccountThemeFamilyGate` renders no `<Theme>`. A `<Theme>` there would switch family in the same commit as the app-level provider and inject the brand CSS.
- **Themes outside the gate**: On the `/` route, the `WebUIThemeProvider` in `DefaultProvidersForReactRoot` is the only `<Theme>` that `react/src` renders outside the gate. `MainLayout` above the gate, `LoginView` and the components `routes.tsx` renders beside `MainLayout` render none; `MainLayout` calls `useWebUIThemes` there but renders its `WebUIThemeProvider` inside the gate.
- **Mirror writers**: Only the gate, through `useThemeFamilyMirror`, and `UserSettingsGeneralPane`, through `setActiveThemeFamily`, write the mirror. Code that needs the family reads `useCustomThemeConfig`.
- **Enforcement**: No lint rule checks these three rules; review does.

## Rejected alternatives

- **Atom-backed hook alone**: The hook change by itself gives every provider the account's family. It is rejected because the shell then mounts before the write, so the shell's `WebUIThemeProvider` injects the brand CSS and removes it on the admin console.
- **Role in the app-level theme**: The app-level `<Theme>` takes its role from the route scope and the shell's `WebUIThemeProvider` is removed, which leaves one provider at the app level. It is rejected because the app-level `<Theme>` then injects the admin CSS on the admin console and removes it when the route changes to a project admin page, where a nested `WebUIThemeProvider` with the `admin` role still uses it.
- **CSS-holding theme**: An empty `<Theme>` mounted first for each theme name would inject the CSS and never switch. It is rejected because it works only while it mounts before every other user of each name, which nothing checks, and because it builds themes a user may never see.
- **Reference-counted injection**: Astryx 0.7.12 counts the `<Theme>`s that use a theme name and removes the CSS with the last one, which removes the ordering constraint in every case. It is rejected for this change because the WebUI gets that version only when `@lablup/ui-common` moves its Astryx pin, which this repository cannot do alone (#11472).
- **`atomWithStorage` from jotai**: `atomWithStorage` with a storage adapter that has no `subscribe` would replace the hand-written atom with fewer lines. It is rejected because it reads the storage again whenever the atom gets its first subscriber, which drops a value the storage refused, and because it keeps the caller's value instead of its JSON round trip. Keeping both behaviours would move the same code into the adapter.
- **Write during sign-in**: `connectViaGQL` could write the mirror right after `setMyAppConfigs`, with no component involved. It is rejected because `connectViaGQL` makes the client ready in the same call, so the order of the app-level provider's commit and the shell's mount would depend on how React schedules the two updates, and no component's code would show that order.

## Consequences

- **Sign-in commits**: A sign-in that changes the family takes two more commits before the shell mounts, and the splash covers them. A sign-in that keeps the family mounts the shell in the gate's first commit.
- **Brand CSS owner**: A sign-in does not make a shell provider the injector of a brand runtime theme's CSS, so switching between the user console and the admin console after it does not remove that CSS.
- **Admin CSS owner**: The gate orders the brand theme only. The admin theme's CSS still comes from the admin provider whose insertion effect runs first in the commit that first uses the name.
- **One family per document**: The theme providers of one document cannot disagree on the family. A change another tab made to the storage is read at the next page load.
- **Changes under a mounted shell**: The gate orders only the sign-in write of the family. A family change in User Settings, or an appearance document that `loadCustomThemeConfig` settles or the Branding page applies while the shell is mounted, still switches every mounted provider in one commit (#11472).
- **Astryx version**: Sections 3 and 4 are needed only up to Astryx 0.7.11. From 0.7.12 a theme's CSS stays until the last `<Theme>` that uses the name unmounts, so the hook of section 1 alone keeps the brand CSS.
- **Unchecked rules**: A `<Theme>` rendered outside the gate, or a third writer of the mirror, can make the admin console lose the brand CSS again. `AccountThemeFamilyGate.test.tsx` covers the gate's own order with a real Astryx `Theme`.

## Sources

- GitHub issue #11437, decided 2026-11-30. PR #11438 implemented the rejected "Role in the app-level theme" alternative, and its review thread on `MainLayout.tsx` describes the lost admin CSS.
- GitHub issue #11472 for the changes under a mounted shell.
- `useThemeStyleInjection` in `@astryxdesign/core` `src/theme/Theme.tsx` at Astryx 0.7.11 and 0.7.12, and `useAtomValue` in `jotai` 2.20.2.
- Related: [ADR 0033](0033-scoped-and-merged-app-config-hooks.md) (the sign-in read of `userConfig`), [ADR 0035](0035-personal-settings-in-the-user-app-config.md) (the family mirror of an act-as tab), [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) (`Theme` comes from `@lablup/ui-common`).

## Glossary

| Term                | Meaning                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| theme family        | A theme family is one named set of theme seeds in the appearance document, such as `default` or `stained`, that a user picks in User Settings.                                                           |
| family mirror       | The family mirror is the copy of the account's theme family in localStorage or sessionStorage that `index.html` reads before React renders. ADR 0035 and the code comments also call it the FOUC mirror. |
| theme provider      | A theme provider is a component that renders an Astryx `<Theme>`, such as `WebUIThemeProvider`.                                                                                                          |
| shell               | The shell is everything `MainLayout` renders inside `AccountThemeFamilyGate`: `BAIAppShell` with the header, the sider and the routed page.                                                              |
| appearance document | The appearance document is the domain's saved `appearance` slice, or the shipped `resources/theme.json` when the domain saved none (`useRawCustomThemeConfig`).                                          |
| runtime theme       | A runtime theme is a theme built in the browser from the appearance document, whose CSS Astryx injects into the document instead of loading a precompiled file.                                          |
