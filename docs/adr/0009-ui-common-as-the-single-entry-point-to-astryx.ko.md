# 0009 — @lablup/ui-common as the single entry point to Astryx

> 1절 "New code" 항목의 form control 부분은 ADR 0014가 대신한다.
>
> 2절의 **Exempt files** 항목은 한 경우에 한해 [ADR 0059](0059-lint-enforced-lodash-es-and-bui-wrapper-imports.ko.md)이 대신한다. ui-common이 지원할 수 없는 Astryx 컴포넌트가 필요한 BUI 파일은 `packages/backend.ai-ui/eslint.config.js`의 자기 block에 경로로 적어 예외로 두고, 그 block은 ui-common issue를 적는다. Astryx CLI가 만들거나 읽는 파일은 전과 같이 예외다.
>
> 1절 **Table cluster** 항목의 마지막 문장은 [ADR 0076](0076-table-name-cell-shared-through-ui-common.ko.md)이 대신한다. `BAINameActionCell`은 ui-common `NameActionCell` 위의 adapter다. 이 adapter에 한해 **Single components** 항목(theme token을 knob으로 넘긴다)과 4절 **Adapter props** 항목에도 예외를 둔다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- **Single entry point**: `react/`와 `packages/backend.ai-ui/`(BUI)의 source는 Astryx를 `@lablup/ui-common`으로만 import한다. ui-common은 `@astryxdesign/core`의 export map을 1:1로 [mirror](#용어)하고, `@astryxdesign/lab`은 `@lablup/ui-common/lab`으로, theme와 token과 CSS는 같은 이름의 ui-common subpath로 내보낸다.
- **Guardrail**: 두 source tree에서 ESLint `no-restricted-imports`가 `@astryxdesign/*` import를 막는다. Astryx CLI가 만들거나 읽는 파일 몇 개만 예외다.
- **Dependency form**: `react/`와 BUI는 registry의 `@lablup/ui-common`을 exact version으로 설치하고, ui-common checkout을 link하지 않는다. `ui-common` CLI는 같은 version으로 함께 release되는 별도 package `@lablup/ui-common-cli`이고, `react/`의 devDependency다. `@astryxdesign/core`와 `@astryxdesign/cli`는 exact-pinned devDependency로 남아 core가 한 벌만 설치되게 한다.
- **BAI adapters**: BUI에서 ui-common으로 옮긴 component는 ui-common에서 Astryx 모양의 props를 갖는다. BUI는 같은 이름의 `BAI*` component를 frozen antd-v6 prop vocabulary를 ui-common props로 옮기는 얇은 [adapter](#용어)로 남기고, call site는 바뀌지 않는다.
- **Strings**: ui-common component의 문자열은 Astryx `useTranslator()`가 찾는다. BUI의 `loadBAILocale`이 ui-common 번역을 `BAILocale.astryxLocale`에 합치고, `BAIConfigProvider`가 그것을 Astryx `InternationalizationProvider`에 한 번 넘긴다.
- **Layers and agent docs**: cascade layer 순서에는 `astryx-theme` 다음에 `ui-common`이 들어간다. agent 지침의 `ASTRYX` block은 `ui-common agents`가 만드는 `UI-COMMON` block으로 바뀐다.
- **Out of scope**: [`theme-shim`](#용어) 교체 track, component별 이동 순서(FR-4087), ui-common 내부 설계(theme, CLI, admission rule)는 범위 밖이다. ui-common 쪽 결정은 ui-common의 `CONTRIBUTING.md`와 `docs/astryx.md`에 있다.

## Context

- **What ui-common is**: `@lablup/ui-common`은 backend.ai-go, continuum-hub, mlxcel 같은 여러 Lablup 제품이 함께 쓰는 UI package다. 0.2.0부터 자체 component와 `--token-*` token contract를 버리고 Astryx 위의 얇은 layer가 된다. Astryx를 다시 구현하거나 bundle하지 않는다. ui-common은 precompiled JS와 CSS를 싣고, Astryx는 external로 두어 exact version으로 pin한다.
- **What webui does today**: `react/`와 BUI는 `@astryxdesign/core`, `@astryxdesign/lab`, `@astryxdesign/theme-neutral`을 `pnpm-workspace.yaml`의 [catalog pin](#용어)으로 직접 dependency에 두고, source의 1,200곳 넘게 `@astryxdesign/core/<X>`를 import한다. `react/src/index.css`는 `@astryxdesign/core/reset.css` 같은 CSS를 직접 `@import`한다.
- **Why a decision is needed**: BUI의 `BAIModal`처럼 BAI 의존성이 없는 component가 ui-common으로 옮겨 가면, webui는 같은 Astryx를 두 경로로 import하게 된다. ui-common은 core의 `Dialog`를 mirror에서 빼고 자기 `Modal`로 대신하는데, webui가 core를 직접 import하면 그 제외가 효력이 없다. 어느 경로가 정답인지, core 한 벌만 설치되려면 dependency를 어떻게 선언하는지, 문자열과 cascade layer를 어디서 맞추는지를 한 번 정해야 한다.

## 설계도

### Package graph

```mermaid
flowchart LR
  subgraph webui["backend.ai-webui workspace"]
    react["react/ source"]
    bui["packages/backend.ai-ui/src"]
    lint["ESLint no-restricted-imports"]
    devdeps["react/ and BUI package.json<br/>core, cli, ui-common-cli as devDependencies, lab"]
  end
  uc["@lablup/ui-common<br/>registry, exact version"]
  uccli["@lablup/ui-common-cli<br/>the ui-common bin, same version"]
  core["@astryxdesign/core<br/>one copy"]
  neutral["@astryxdesign/theme-neutral"]
  lab["@astryxdesign/lab<br/>peer of ui-common, needs core as peer"]
  cli["@astryxdesign/cli"]
  react -- "import @lablup/ui-common/X" --> uc
  bui -- "import @lablup/ui-common/X" --> uc
  react -- "BAI* components" --> bui
  lint -. "rejects @astryxdesign/* imports" .-> react
  lint -. "rejects @astryxdesign/* imports" .-> bui
  uc -- "exact-pinned dependency" --> core
  uc -- "exact-pinned dependency" --> neutral
  uccli -- "exact-pinned dependency, wrapped by the ui-common bin" --> cli
  uccli -- "exact peer" --> uc
  devdeps -- "react/ devDependency" --> uccli
  uc -. "optional peer, @lablup/ui-common/lab" .-> lab
  devdeps -- "installs lab at the catalog pin" --> lab
  devdeps -- "same pin, fills lab's core peer" --> core
  lab -- "core peer" --> core
```

### A moved component at runtime

```mermaid
flowchart TB
  site["call site in react/<br/>BAIModal open, onOk, okText"]
  adapter["BUI BAIModal<br/>adapter, frozen antd-v6 vocabulary"]
  modal["ui-common Modal<br/>Astryx-shaped props"]
  translator["Astryx useTranslator<br/>keys uic.Component.key"]
  localeModule["BUI loadBAILocale with locale module ko_KR.ts etc.<br/>BAILocale.astryxLocale"]
  files["core and ui-common translation files<br/>plus BUI overrides"]
  provider["BAIConfigProvider<br/>InternationalizationProvider"]
  site -- "antd-v6 props" --> adapter
  adapter -- "mapped ui-common props" --> modal
  modal -- "string key and English defaultMessage" --> translator
  files -- "loaded and flattened" --> localeModule
  localeModule -- "locale prop from the host" --> provider
  provider -- "overrides for the current lang" --> translator
```

## Decision

### 1. source는 Astryx를 `@lablup/ui-common`으로만 import한다

`react/src/**`, `packages/backend.ai-ui/src/**`, `packages/backend.ai-ui/.storybook/**`의 Astryx import는 아래 표대로 ui-common subpath로 옮긴다. webui에 두는 일회성 [codemod](#용어) script `scripts/ui-common-codemod.mjs`가 표를 적용하고(rebase로 들어온 새 import에는 다시 돌린다), 그 뒤에는 2항의 ESLint rule이 같은 상태를 지킨다. ui-common version 사이의 migration은 이 script가 아니라 `ui-common upgrade`가 맡는다.

| 지금의 import | 바뀐 import |
|---|---|
| `@astryxdesign/core` (root) | `@lablup/ui-common` |
| `@astryxdesign/core/<X>` | `@lablup/ui-common/<X>` |
| `@astryxdesign/core/theme/tokens.stylex` | `@lablup/ui-common/theme/tokens.stylex` |
| `@astryxdesign/core/locales/<file>.json` | `@lablup/ui-common/locales/<file>.json` |
| `@astryxdesign/lab` | `@lablup/ui-common/lab` |
| `@astryxdesign/theme-neutral` | `@lablup/ui-common/theme/neutral` |
| CSS `@astryxdesign/core/reset.css` | `@lablup/ui-common/reset.css` |
| CSS `@astryxdesign/core/astryx.css` | `@lablup/ui-common/astryx.css` |
| CSS `@astryxdesign/lab/lab.css` | `@lablup/ui-common/lab/lab.css` |
| CSS `@astryxdesign/theme-neutral/theme.css` | `@lablup/ui-common/theme/neutral/theme.css` |

- **Excluded names**: ui-common은 core의 `Dialog`와 `AlertDialog` subpath를 [exclusion list](#용어)로 mirror에서 뺀다. `Dialog`, `DialogHeader`, `DialogProps` 대신 `@lablup/ui-common/Modal`의 `Modal`, `ModalHeader`, `ModalProps`를 쓰고, `AlertDialog` 대신 `@lablup/ui-common/AlertModal`의 `AlertModal`을 쓴다. `AlertDialog`는 top layer에 그려져 `Modal`의 level stack을 우회한다 (FR-4087).
- **Dialog cluster**: `BAIDialog`의 동작, 즉 top layer로 올리지 않고 portal로 그려 notice가 위에 남게 하는 것(FR-3578)과 level stack은 ui-common `Modal`이 가져가고, `BAIDialog`는 지운다. `BAIModal`은 `Modal` 위의 adapter로 BUI에 남아 antd 모양 prop, 창 최소화, `confirmBeforeClose`를 맡는다. `BAIUnmountAfterClose`도 BUI에 남는다. `Modal`의 `unmountOnClose`는 children만 내리고 `Modal`을 그리는 컴포넌트는 마운트된 채로 두므로, 마운트를 유지해야 하는 모달에 쓴다. 그 컴포넌트까지 내리는 것은 `BAIUnmountAfterClose`다 (FR-4087, #11429).
- **BAIFlex stays**: `BAIFlex`는 theme-shim 대신 Astryx spacing token(`--spacing-1`부터 `--spacing-12`)을 직접 쓰고, 모든 gap은 shim이 돌려주던 pixel과 같다. 약 290개 파일이 쓰는 frozen antd `Flex` 어휘이고 Astryx `Stack`, `HStack`, `VStack`이 같은 역할을 하므로 ui-common으로 옮기지 않는다. ui-common으로 옮긴 component는 `BAIFlex` 대신 이 Astryx layout component와 `@layer ui-common` CSS를 쓴다 (FR-4087).
- **Table cluster**: 표는 ui-common `DataGrid`에 있다. `DataGrid`는 Astryx 모양의 prop(`data`, `idKey`, column의 `renderCell`, `sort`, `page`와 `totalItems`, `columnSettings`, `csvExport`, `expansion`)을 쓰고, `BAITable`은 그 위의 adapter로 frozen antd-v6 어휘(`dataSource`, `rowKey`, `dataIndex`와 `render`, `order` 문자열, `current`와 `total`, `rowSelection`, `tableSettings`, `exportSettings`, `expandable`)를 번역하므로 call site는 바뀌지 않는다. column 번역은 `Table/dataGridColumns.tsx`에 있고, ui-common `BulkErrorModal`의 adapter인 `BAIBulkErrorModal`도 이것을 쓴다. `BAITableSettingModal`은 dialog를 처음 열 때 load하는 `LazyDataGridSettingsModal`의 adapter이고 `useBAITableSettingModal`은 `useDataGridSettingsModal`의 adapter이며, CSV export modal과 pagination 문구는 `DataGrid` 안으로 들어가 BUI에서 지웠다. column 재정렬에 쓰는 dnd-kit은 ui-common의 dependency다. `BAINameActionCell`은 link adapter와 BUI 전용 token(`--color-info` 등) 때문에 BUI에 남는다 (FR-4096).
- **Single components**: `BAIProgressWithLabel`, `BAITextHighlighter`, `BAICountdownBorder`, `BAIDoubleToken`, `BAIListAlert`는 ui-common `ProgressWithLabel`, `TextHighlighter`, `CountdownBorder`, `DoubleToken`, `ListBanner`의 adapter다. ui-common의 custom property는 prefix 없이 Astryx 명명을 따른다. theme 값은 theme token(`--color-warning-border-hover`처럼 WebUI theme이 선언한 이름)을 ui-common이 Astryx fallback과 함께 직접 읽으므로 BUI에 setter가 없고, theme token이 아닌 제품 값은 component knob(`--<component>-<property>`, 예: progress 모서리 3px의 `--progress-with-label-radius`)으로 넘긴다. host의 `TextHighlighter` 사본은 `BAITextHighlighter`로 합쳤다. `BAIFetchKeyButton`은 `BAIButton` prop을 이어받고 앱 전역 dayjs locale로 시각을 쓰므로 BUI에 남는다 (FR-4096).
- **Astryx forks**: `ComplexSelector`와 lab의 `Drawer`, `Tour`는 ui-common이 Astryx와 같은 이름과 import 경로로 싣는 fork다. `BAIDrawer`는 lab `Drawer` fork 위에 있다. `BAIDrawer`와 `BAIDrawerPortal`은 BUI에 남는다. ui-common에서 `Drawer`라는 이름은 lab fork의 것이고, fork의 style은 optional peer인 lab이 있어야 실리며, scrim이 있는 drawer는 BUI의 z-index ladder band를 쓰기 때문이다. 0.2.0-alpha.14부터 fork `Drawer`의 Escape는 core `Dialog`처럼 core의 layer-dismissal stack을 거친다. drawer 안에서 연 popover, selector, modal이 먼저 닫히고, scrim 없는 drawer도 맨 위 layer이면 focus가 어디 있든 Escape로 닫힌다 (FR-4098). lab 0.6.5는 scrim 없는 drawer를 manual popover로 top layer에 올리지만, fork는 0.2.0-alpha.17부터 `show()`와 z-index(base 1000, modal band 아래)를 유지한다. ui-common `Modal`과 notification stack이 z-index로 쌓이므로, top layer drawer는 그 위에 그려진다 (#10203).
- **Paged selector**: `BAIComplexSelect`의 본체는 ui-common `PagedSelector`(0.2.0-alpha.14)로 옮겼다. `PagedSelector`는 `ComplexSelector` fork 위에 있고, option 값(`string` 또는 `string[]`)을 value로 받으며 Astryx 모양의 prop(`isMultiple`, `onEndReached`, `hasClear`, `totalCount`)을 쓴다. `BAIComplexSelect`는 그 위의 adapter로 BUI에 남아 frozen antd 어휘(`multiple`, `endReached`, `allowClear`, `total`)와 `{ label, value }` 값을 번역하므로, 약 20개의 Relay `*Select` wrapper와 call site는 바뀌지 않는다. adapter는 현재 값의 label을 `labels`로 넘겨, 불러오지 않은 page에 있는 선택도 이름을 유지한다. panel 문자열은 ui-common catalog(`uic.PagedSelector.*`)가 맡으므로 `BAIComplexSelect`만 쓰던 BUI locale key는 지웠다 (FR-4098).
- **Form engine**: 자체 form engine(`Form`, `Form.Item`, `Form.List`, `Form.useForm`, validation rule, `FormConfigProvider`, item shell)은 `@lablup/ui-common/Form`에 있다. engine은 component prop이 아니라 form state API이므로 antd 모양의 API를 그대로 유지한다. BUI의 `form-engine`은 re-export만 하므로 call site는 바뀌지 않는다. item의 DOM hook은 `.uic-form-item*` class와 `data-uic-field-id`다. `BAIBulkEditFormItem`은 ui-common `BulkEditFormItem`의 adapter가 되고, `BAICheckbox`는 `CheckboxInput` 위의 antd 어휘와 status 읽기뿐이라 BUI에 남는다 (FR-4097).
- **ui-common's own CSS**: ui-common custom component의 style은 각 component가 직접 import하고, 모든 rule이 `@layer ui-common` 안에 있다. 전역 scrollbar rule만 담은 `@lablup/ui-common/ui-common.css`는 webui의 모양을 바꾸므로 `react/src/index.css`도 Storybook도 import하지 않는다.
- **Product theme stays**: `react/src/astryx-theme/`의 Backend.AI theme family는 webui의 제품 theme으로 남는다. 손으로 쓴 파일은 `defineTheme`과 `Theme`을 `@lablup/ui-common/theme`에서, `neutralTheme`을 `@lablup/ui-common/theme/neutral`에서 import한다.
- **New code**: 새 webui code는 BUI에 `BAI*` adapter가 있으면 그것을, 없으면 ui-common component를 직접 쓴다. form control은 ADR 0014가 정한 `BAI<X>` 이름으로 쓴다.

### 2. ESLint가 `@astryxdesign/*` import를 막는다

- **Rule**: `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`의 `no-restricted-imports`가 `@astryxdesign/*` group을 error로 막고, 메시지로 `@lablup/ui-common/<X>`를 가리킨다.
- **React blocks**: `react/eslint.config.js`는 rule을 다시 선언하는 block마다 pattern을 반복해야 한다. 공유 배열 `restrictedImportPatterns`에 pattern을 넣고, 지금 그 배열을 쓰지 않고 `backend.ai-ui/*` group을 손으로 반복하는 project-agnostic page block도 `...restrictedImportPatterns`를 쓰게 바꾼다.
- **BUI blocks**: BUI의 기존 `no-restricted-imports` block은 test와 story를 `ignores`로 빼고 `react-i18next` path를 막는다. flat config에서는 같은 파일에 걸린 뒤 block의 rule 설정이 앞 block을 대신하므로, ban pattern은 기존 block에 더하고, 기존 block이 빼는 파일(test, story, `useBAIi18n.ts`, `BAITrans.tsx`)만 대상으로 하는 block을 하나 더 두어 같은 pattern을 건다.
- **Exempt files**: 아래 파일은 `@astryxdesign/*`를 그대로 import하고, ban block의 `ignores`로 뺀다. negated group pattern으로 풀지 않는다.

| 파일 | 이유 |
|---|---|
| `packages/backend.ai-ui/src/**/*.doc.ts` | CLI의 integration 문서 입력이다. `@astryxdesign/cli/authoring`의 type만 쓰고 앱 bundle에 들어가지 않는다. |
| `packages/backend.ai-ui/src/astryx-docs/**` | CLI integration 문서(`backend-ai-ui.doc.ts`)와 그것을 `@astryxdesign/cli/authoring`으로 검증하는 test다. |
| `packages/backend.ai-ui/src/astryx-theme-augmentations.d.ts` | module augmentation은 core의 실제 module id(`@astryxdesign/core/Text` 등)를 대상으로 해야 한다. |
| `react/src/astryx-theme/built/**` | `astryx theme build` 출력이다. `scripts/verify.sh`가 CLI 출력과 byte 단위로 비교하고, 이미 ESLint `ignores`에 있다. codemod도 이 디렉터리를 건드리지 않는다. |

`packages/backend.ai-ui/astryx.integration.ts`는 `src` 밖이라 lint 대상이 아니다.

### 3. dependency 선언

| package | `react/package.json` | BUI `package.json` |
|---|---|---|
| `@lablup/ui-common` | `dependencies`에 추가 | `peerDependencies`와 `devDependencies`에 추가 |
| `@astryxdesign/core` | `dependencies`에서 `devDependencies`로 이동 | `peerDependencies`에서 삭제, `devDependencies`에 유지 |
| `@astryxdesign/cli` | `devDependencies`에 유지 | `devDependencies`에 유지 |
| `@lablup/ui-common-cli` | `devDependencies`에 추가 | 없음 |
| `@astryxdesign/lab` | `dependencies`에 유지 | `peerDependencies`와 `devDependencies`에 유지 |
| `@astryxdesign/theme-neutral` | 삭제 | 삭제 |

- **Version spec**: `@lablup/ui-common`과 `@lablup/ui-common-cli`의 spec은 `pnpm-workspace.yaml` catalog의 exact registry version이고, 두 package는 같은 version으로 함께 올린다. `workspace:`나 `link:` spec은 쓰지 않는다. registry package로 설치해야 link가 가리는 두 번째 core 문제가 설치 단계에서 그대로 드러난다.
- **CLI package**: ui-common 0.2.0-alpha.15부터 `@lablup/ui-common`에는 `bin`이 없고 `@astryxdesign/cli`에 의존하지 않는다. `ui-common` bin은 `@lablup/ui-common-cli`가 싣고, 이 package는 `@astryxdesign/cli`를 exact-pinned dependency로, `@lablup/ui-common`을 같은 version의 peer로 둔다. `scripts/verify.sh`와 루트 `package.json`의 `ui-common` script가 `react/`에서 이 bin을 실행하므로 `react/`만 devDependency로 둔다. Node 22.13 이상이 필요하다.
- **Release quarantine**: 새 version은 publish 후 7일 동안 `minimumReleaseAge`에 걸리므로, 올릴 때 두 package를 `minimumReleaseAgeExclude`에 날짜와 함께 넣고 7일 뒤 지운다.
- **Build externals**: BUI의 library build는 peer만 external로 두므로, `vite.config.ts`가 `@astryxdesign/*` 전체를 external로 더 둔다. core가 peer에서 빠져도 남은 core import가 `dist`에 두 번째 copy로 bundle되지 않는다.
- **Test runner**: ui-common의 custom component는 자기 `.css`를 import한다. `react/vitest.config.ts`는 `server.deps.inline`에 ui-common을 두어 Vite가 그 CSS import를 처리하게 한다.
- **Pinned core devDependency**: lab의 canary version은 core를 optional이 아닌 peer로 요구한다. webui의 importer에 core가 없으면 pnpm [`autoInstallPeers`](#용어)가 core를 하나 더 설치하고, `--frozen-lockfile`과 peer 검사는 통과한다. `react/`와 BUI가 같은 pin의 core를 devDependency로 두면 pnpm이 lab의 peer를 그 core로 채운다. CLI도 설치된 core를 읽으므로 core가 필요하다.
- **Lab stays installed**: `@lablup/ui-common/lab`은 optional peer인 `@astryxdesign/lab`이 설치되어 있어야 해석된다. `scripts/migration-gates/z-index-ladder-gate.mjs`도 `react/node_modules/@astryxdesign/lab/dist/lab.css`를 읽어 ladder band 안의 z-index literal이 없는지 검사한다. scrim 없는 drawer의 base(1000)는 ui-common fork가 정하므로 gate는 그 값을 `react/node_modules/@lablup/ui-common/dist/forks/Drawer/Drawer.js.map`에서 읽는다. source는 lab을 `@lablup/ui-common/lab`과 `@lablup/ui-common/lab/lab.css`로만 import한다(`BAIDrawer`, `BAITour`, `Stat` 등).
- **Single core gate**: webui는 Astryx를 patch하지 않는다. `ComplexSelector`, lab의 `Drawer`와 `Tour`에 필요한 수정은 ui-common이 같은 이름과 import 경로의 fork로 싣는다(FR-4098). FR-4059가 tripwire로 쓰던 version 없는 `patchedDependencies` key는 patch와 함께 사라졌고, 그 역할은 `scripts/migration-gates/single-astryx-core-gate.mjs`가 맡는다. 이 gate는 `pnpm-lock.yaml`에서 `@astryxdesign/core`와 `@astryxdesign/lab`이 `packages:`에 version 하나, `snapshots:`에 resolution 하나만 있고 그 version이 catalog pin과 같은지 검사한다. peer가 달라 같은 version이 두 번 resolve되어도 pnpm은 별도 copy를 설치하므로 `snapshots:`도 센다. `scripts/verify.sh`와 `.github/workflows/typecheck.yml`이 이 gate를 돌린다.
- **Pins move together**: ui-common 한 version은 Astryx pin 한 벌에 묶인다. catalog의 `@astryxdesign/*` pin은 ui-common이 pin한 version과 같아야 하며, ui-common을 올릴 때 함께 올린다. 둘이 다르면 core가 두 벌 설치된다.

### 4. BUI의 `BAI*` component는 ui-common component의 adapter가 된다

- **Props in ui-common**: BUI에서 ui-common으로 옮긴 component는 `isOpen`, `onOpenChange`, `onClose`, `label`, `variant` 같은 Astryx 모양의 props를 갖는다. ui-common은 `BAI*` 이름의 alias를 export하지 않는다.
- **Adapter props**: BUI는 같은 이름의 `BAI*` component와 `BAI*Props` type을 남긴다. adapter의 props interface는 ui-common component의 props type을 extend한다(`.claude/rules/component-props-extension.md`). 이름과 뜻이 같은 prop(`BAIModal`의 `isOpen`, `onOpenChange` 등)은 그대로 통과시킨다. 이름이나 모양이 다른 prop(`open`, `onOk`, `okText`, 지금 `'standard' | 'fullscreen'`인 `variant` 등)은 `Omit<>`한 뒤 BUI 쪽 모양으로 다시 선언한다.
- **Call sites unchanged**: `<BAIModal>`을 쓰는 파일 약 140개와 다른 옮긴 component의 call site는 수정하지 않는다. `BAIModalProps`를 extend하는 call site의 props interface도 그대로 compile된다.

### 5. 번역은 BUI locale module이 합치고 `BAIConfigProvider`가 한 번 넘긴다

- **Key format**: ui-common component는 기본 문자열을 Astryx `useTranslator()`로 찾는다. key는 `uic.<Component>.<key>`이고, 영어 `defaultMessage`는 ui-common code에 있다.
- **Explicit prop wins**: call site가 문자열 prop을 넘기면 그 값이 catalog보다 우선한다.
- **Locale modules**: `packages/backend.ai-ui/src/locale/<lang>_<REGION>.ts`는 `BAILocale.astryxLocale`에 BUI 자체의 Astryx key 번역(과 override)을 평평한 문자열로 담는다. host는 `packages/backend.ai-ui/src/locale/uiCommonMessages.ts`의 `loadBAILocale(lang, loadModule)`로 module을 불러온다. 이 함수는 module과 함께 같은 언어의 ui-common `loadUiCommonMessages`를 시작하고, 그 한 locale의 `uic.*` 번역을 평평한 문자열로 바꾼 뒤 module의 문자열을 그 위에 얹는다. locale module을 직접 import하면 BUI 자체 문자열만 얻는다. `BAILocale.lang`과 ui-common locale의 대응은 `resolveUiCommonLocale`이 정하며, `pt`만 `pt-PT`로 넘긴다. ui-common 번역이 없는 언어는 아무것도 불러오지 않고 영어 `defaultMessage`로 그려진다.
- **One mount**: `packages/backend.ai-ui/src/components/provider/BAIConfigProvider/BAIConfigProvider.tsx`는 지금처럼 `overrides={{ [lang]: locale.astryxLocale }}`를 `InternationalizationProvider`에 넘긴다. component마다 번역을 감싸는 wrapper는 없고, ui-common에 자체 context도 없다.
- **Moved keys**: 옮긴 component가 쓰던 BUI locale key는 그 component가 옮겨 갈 때 번역과 함께 ui-common key가 된다.

### 6. cascade layer 순서에 `ui-common`이 들어간다

네 곳의 layer 순서 선언이 모두 아래 문장이 된다.

```css
@layer reset, theme, base, astryx-base, astryx-theme, ui-common, components, utilities;
```

| 파일 | 역할 |
|---|---|
| `index.html` | 앱의 순서를 실제로 정하는 선언 |
| `react/src/index.css` | 앱 CSS의 mirror |
| `packages/backend.ai-ui/src/styles/backend.ai-ui.css` | BUI를 단독으로 쓰는 consumer용 |
| `packages/backend.ai-ui/.storybook/astryx.css` | Storybook용 |

- **Precedence**: ui-common component의 composite style은 Astryx base와 theme의 primitive style을 이기고, webui와 BUI의 `@layer components` rule은 ui-common을 이긴다.
- **Gate**: `scripts/migration-gates/layer-order-gate.mjs`의 `REQUIRED_ORDER`에 `astryx-theme` 다음으로 `ui-common`이 들어간다.

### 7. agent 지침과 token gate는 ui-common에서 만든다

- **Agent block**: `ASTRYX:START`/`ASTRYX:END` block은 `ui-common agents --write <file>`이 만드는 `UI-COMMON:START`/`UI-COMMON:END` block으로 바뀐다. 사본은 `react/AGENTS.md`에 하나만 둔다. root `AGENTS.md`(`CLAUDE.md`는 이 파일의 symlink)는 그 파일을 가리키고, `.claude/rules/ui-common.md`는 `react/AGENTS.md`의 symlink이며 그 `paths:` frontmatter 때문에 Claude Code는 `react/`나 `packages/backend.ai-ui/` 아래의 source 파일을 읽을 때만 불러온다. 이 block은 `astryx init --features agents` 출력의 import 경로를 ui-common으로 고쳐 쓴 것이다. marker가 다르므로 `astryx init`이나 `astryx upgrade`가 덮어쓰지 않는다.
- **Project lines**: `ASTRYX` block에 붙어 있던 MIGRATION RELAXATION, STATUS SEMANTICS(ADR 0007), BUI INTEGRATION 줄은 UI-COMMON block의 END marker 바로 뒤, marker 밖의 PROJECT LINES에 둔다. 그래서 `ui-common agents --write`로 block을 다시 만들어도 사라지지 않는다. block 아래의 재생성 안내는 `ui-common agents`를 다시 돌리라는 내용으로 바뀐다.
- **Staleness gate**: `scripts/verify.sh`는 `react/AGENTS.md`에 `ui-common agents --check`를 돌려, ui-common을 올린 뒤 block을 다시 만들지 않으면 실패한다.
- **Token gate**: `scripts/migration-gates/astryx-token-gate.mjs`의 `DEFAULT_DECLARED_CSS`에서 core와 theme-neutral 항목은 ui-common이 싣는 같은 CSS 파일로 바뀐다. `react/src/astryx-theme/built/backendai-default-built.css` 항목은 그대로다.

## 대안과 기각 사유

- **Import Astryx directly next to ui-common**: webui가 `@astryxdesign/*` import를 그대로 두고 ui-common은 custom component만 가져다 쓰는 형태다. codemod가 필요 없다는 것이 장점이다. 기각한 이유는 ui-common이 mirror에서 뺀 `Dialog`를 webui가 계속 쓸 수 있어 exclusion이 효력을 잃고, 같은 primitive에 import 경로가 둘 생겨 어느 쪽이 맞는지 아무도 검사하지 않기 때문이다. ui-common#41도 ui-common consumer의 `@astryxdesign/*` 직접 import를 금지한다.
- **Link the local ui-common checkout**: `workspace:`나 `link:` spec으로 ui-common 작업본을 연결하는 형태다. ui-common을 고치면 바로 반영되는 것이 장점이다. 기각한 이유는 3항의 Version spec에 있다.
- **Reach core only transitively**: webui의 `package.json`에서 `@astryxdesign/core`를 완전히 빼는 형태다. dependency 목록이 목표 상태와 정확히 맞는 것이 장점이다. 기각한 이유는 3항의 Pinned core devDependency에 있다. `publicHoistPattern`, `overrides`, `peerDependencyRules`로 두 번째 core를 막는 방법도 FR-4059에서 기각했다.
- **Rename call sites to Astryx-shaped props**: BUI adapter 없이 `<BAIModal>` call site를 ui-common `Modal`의 props로 고쳐 쓰는 형태다. frozen vocabulary가 코드에서 사라지는 것이 장점이다. 기각한 이유는 약 140개 파일을 한 번에 바꿔야 하고, `.claude/rules/component-props-extension.md`가 그 vocabulary의 이름을 바꾸지 않도록 동결했기 때문이다.
- **Antd-shaped props in ui-common**: ui-common component가 BUI의 antd-v6 props를 그대로 받는 형태다. adapter가 필요 없는 것이 장점이다. 기각한 이유는 ui-common이 여러 제품의 library이고, antd-v6 vocabulary는 webui의 과거 사정이지 library contract가 아니기 때문이다(FR-4054).
- **Per-component translation wrappers**: BUI가 옮긴 component마다 `useBAIi18n()`으로 문자열을 넣어 주는 wrapper를 두는 형태다. 기존 BUI locale key를 그대로 쓰는 것이 장점이다. 기각한 이유는 wrapper가 component 수만큼 늘고, `BAIConfigProvider`가 이미 mount한 Astryx provider 한 곳으로 충분하기 때문이다(FR-4055).
- **Keep the ASTRYX markers**: ui-common 지침을 기존 `ASTRYX` block 안에 손으로 고쳐 넣는 형태다. 새 generator가 필요 없는 것이 장점이다. 기각한 이유는 `astryx init`이나 `astryx upgrade`가 그 block을 다시 만들며 import 경로를 `@astryxdesign/*`로 되돌리기 때문이다.

## Consequences

- **One import path**: agent와 사람이 Astryx component를 찾을 때 경로는 `@lablup/ui-common/<X>` 하나다. `ui-common component`, `ui-common search` 같은 CLI 명령이 `astryx` 출력을 같은 경로로 고쳐 보여 주고, 제외된 이름에는 대신 쓸 이름을 붙인다.
- **Upgrade through ui-common**: Astryx version을 올리는 일은 ui-common의 `sync-astryx` 명령이 먼저 한다. webui는 그 뒤 ui-common version과 catalog pin을 함께 올리고 `ui-common upgrade`로 codemod를 돌린다. webui가 Astryx만 따로 올릴 수는 없다.
- **Global scrollbar**: webui는 `ui-common.css`를 싣지 않으므로 scrollbar 모양은 계속 `MainLayout.css`의 unlayered rule이 정한다.
- **Release before use**: webui는 ui-common의 변경을 release된 version으로만 받는다. ui-common을 고친 뒤 release하고, webui에서 catalog의 두 pin을 올려야 그 변경이 보인다.
- **Component home narrows**: `.claude/rules/bui-component-home.md`의 "새 재사용 component는 BUI"는 BAI 의존성이 있는 component에만 남는다. 제품 중립인 component는 ui-common으로 가고, BUI에는 adapter가 남는다.
- **Exempt files track core**: 2항의 예외 파일은 계속 `@astryxdesign/*` 경로를 쓰므로, Astryx를 올릴 때 codemod가 아니라 `astryx theme build` 재실행과 손 수정으로 따라간다.

## 출처

- Jira: [FR-4086](https://lablup.atlassian.net/browse/FR-4086)(webui rollout), [FR-4046](https://lablup.atlassian.net/browse/FR-4046)(map).
- [FR-4047](https://lablup.atlassian.net/browse/FR-4047): core export map의 1:1 mirror, exclusion list, `@lablup/ui-common/lab`, `theme/tokens.stylex`, `ui-common.css`.
- [FR-4049](https://lablup.atlassian.net/browse/FR-4049): precompiled JS와 CSS, exact-pinned external Astryx, webui가 StyleX compiler dependency를 유지한다.
- [FR-4059](https://lablup.atlassian.net/browse/FR-4059): core devDependency와 bare-name patch key. [FR-4098](https://lablup.atlassian.net/browse/FR-4098): Astryx patch를 ui-common fork로 옮기고 lockfile gate로 대신하며, `BAIComplexSelect`의 본체를 ui-common `PagedSelector`로 옮긴다.
- [FR-4054](https://lablup.atlassian.net/browse/FR-4054): Astryx 모양 props와 BUI adapter. [FR-4055](https://lablup.atlassian.net/browse/FR-4055): `useTranslator`와 provider에서의 병합. [FR-4087](https://lablup.atlassian.net/browse/FR-4087): 이동 순서와 `theme-shim` track. [FR-4097](https://lablup.atlassian.net/browse/FR-4097): form engine의 ui-common 이동.
- ui-common: [#40](https://github.com/lablup/ui-common/issues/40)(dependency form, theme, layer), [#41](https://github.com/lablup/ui-common/issues/41)(admission rule, 직접 import 금지), [#42](https://github.com/lablup/ui-common/issues/42)(`ui-common` CLI), [#52](https://github.com/lablup/ui-common/issues/52)(upgrade tool).
- [FR-4099](https://lablup.atlassian.net/browse/FR-4099): vendor tarball에서 registry의 `@lablup/ui-common` 0.2.0-alpha.15로 옮기고 CLI package `@lablup/ui-common-cli`를 더한다.
- [#10203](https://github.com/lablup/backend.ai-webui/issues/10203): ui-common 0.2.0-alpha.17과 Astryx 0.6.5로 올리고, scrim 없는 drawer를 top layer 밖에 둔다(ui-common [#59](https://github.com/lablup/ui-common/pull/59)).
- [#11429](https://github.com/lablup/backend.ai-webui/issues/11429): `unmountOnClose`는 모달의 children만 내리고, `BAIUnmountAfterClose`는 모달을 그리는 컴포넌트까지 내린다.
- 결정일: 2026-09-25.
- 관련: [ADR 0007](0007-badge-for-live-values-and-token-for-settled-values.ko.md)의 `Badge`·`Token`은 이제 `@lablup/ui-common/Badge`·`@lablup/ui-common/Token`에서 import하고, 그 ADR의 STATUS SEMANTICS 줄은 UI-COMMON block 바로 뒤의 PROJECT LINES로 옮겨 간다. `.claude/rules/component-props-extension.md`가 adapter props의 base를 정한다.

## 용어

| 용어 | 뜻 |
|---|---|
| mirror | ui-common이 generator로 `@astryxdesign/core`의 export map과 같은 subpath를 만들어 core를 그대로 re-export하는 것이다. `@lablup/ui-common/Button`은 core의 `Button`과 같은 module이다. |
| exclusion list | ui-common의 `exports.exclude.json`이다. 여기 있는 core export는 mirror에 생기지 않고, 대신 쓸 ui-common component가 있다. `Dialog`는 `Modal`이, `AlertDialog`는 `AlertModal`이 대신한다. |
| adapter | BUI에 남는 같은 이름의 `BAI*` component다. frozen antd-v6 props를 받아 ui-common component의 props로 옮겨 넘기는 일만 한다. |
| catalog pin | `pnpm-workspace.yaml`의 `catalog:`에 적은 version이다. 각 `package.json`은 `"catalog:"`로 그 version을 가리킨다. |
| autoInstallPeers | 요구된 peer dependency가 없으면 pnpm이 자동으로 설치하는 설정이다. 설치된 copy는 importer의 pin을 따르지 않는다. |
| codemod | source의 import 문을 AST 단위로 고쳐 쓰는 script다. 이 ADR의 일회성 script와 `ui-common upgrade`가 싣는 version별 jscodeshift 변환이 있다. |
| theme-shim | `packages/backend.ai-ui/src/theme-shim/`이었다. antd 시절 `theme.useToken()` 값과 같은 JS 값을 돌려주던 BUI 내부 layer이고, FR-3605가 지웠다. component는 이제 token을 `var(--…)`나 Astryx `useTheme().token()`으로 읽는다. |
