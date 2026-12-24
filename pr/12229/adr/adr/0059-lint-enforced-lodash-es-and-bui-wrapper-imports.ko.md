# 0059 — Lint-enforced lodash-es and BUI wrapper imports

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/`와 `packages/backend.ai-ui/`의 소스는 lodash를 `lodash-es`에서만, `_`에 묶은 namespace로만 import한다(`import * as _ from 'lodash-es'` 후 `_.sumBy`). `lodash`, `lodash/*`, `lodash-es`의 default import와 이름 있는 값 import는 lint 오류다. 타입 import(`import type { DebouncedFunc }`)는 허용한다.
- BUI에 ui-common 컴포넌트의 [wrapper](#용어)가 있으면 코드는 wrapper를 import한다. 2절 wrapper 표의 ui-common 컴포넌트 이름은 wrapper 자신의 소스 파일 밖에서 lint 오류다.
- `lodash` 금지와 wrapper 금지는 `packages/eslint-config-bai/imports.js`에 `no-restricted-imports` pattern 항목으로 있고, `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`에서 이 rule을 선언하는 모든 block이 같은 항목을 spread한다. namespace 형태는 `packages/eslint-config-bai/plugin.js`의 `bai/lodash-namespace-import` rule이 검사한다.
- BUI 파일은 ui-common이 필요한 것을 줄 수 없을 때만, `packages/backend.ai-ui/eslint.config.js`의 이름 붙은 예외 block을 통해서만 `@astryxdesign/*`를 직접 import할 수 있다(3절).

## Context

- **Two lodash packages**: 이 결정 전에는 파일 9개가 `lodash`(CommonJS)를, 파일 449개가 `lodash-es`를 `import * as _`로 import했다. bundler는 CommonJS `lodash`에서 쓰지 않는 함수를 뺄 수 없어서 build에 `lodash-es`와 별도로 그 전체가 들어갔다. 프로젝트 문서는 `lodash-es`를 쓰라고 했지만 아무도 그것을 검사하지 않았다.
- **The namespace import tree-shakes**: Vite(Rollup)는 정적인 `_.name` 접근이 닿는 member만 남긴다. 저장소의 Vite 8.3.7로 build하면 `_.sumBy`를 부르는 모듈과 import한 `sumBy`를 부르는 모듈이 둘 다 gzip 6.86 kB였고, `_[name]`을 읽는 모듈은 lodash-es 전체인 39.7 kB였다. 그래서 이름 import는 크기를 줄이지 않고, namespace 형태가 call site를 짧게 유지한다.
- **Wrappers next to their components**: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md)는 새 webui 코드가 BUI의 `BAI*` adapter가 있으면 그것을 쓴다고 정한다. `.claude/rules/use-bai-card.md`도 `BAICard`에 대해 같은 것을 말한다. 그런데도 파일 14개가 `@lablup/ui-common/Card`를, 38개가 `MetadataListItem`을, 7개가 `TabList`를 render했다. lint rule은 form control에만 있었다(ADR 0014).
- **Replaced, not merged**: ESLint flat config에서 `no-restricted-imports`를 선언하는 block은 자기 파일에 대해 앞 block의 option을 대체한다. `react/eslint.config.js`는 이 rule을 block 네 개에서, BUI는 세 개에서 선언하므로 한 block에 넣은 항목은 다른 block에서 빠진다.

## 설계도

```mermaid
flowchart LR
  subgraph shared["packages/eslint-config-bai/imports.js"]
    lodash["lodashImportBans"]
    ns["lodashNamespaceImport (plugin.js)"]
    wrap["buiWrapperImportBans"]
    files["buiWrapperFiles"]
  end
  subgraph reactcfg["react/eslint.config.js"]
    base["baseRestrictedImportPatterns"]
    blocks["모든 no-restricted-imports block"]
    rns["TS·JS 파일 block"]
  end
  subgraph buicfg["packages/backend.ai-ui/eslint.config.js"]
    src["src block"]
    i18n["i18n source block"]
    exempt["Astryx 예외 파일 block"]
    tests["tests와 stories block"]
    wrapper["wrapper 파일 block"]
    bns["모든 TS·JS 파일 block"]
  end
  lodash -- "spread" --> base
  wrap -- "spread" --> base
  base -- "patterns에 spread" --> blocks
  lodash -- "spread" --> src
  wrap -- "spread" --> src
  lodash -- "spread" --> i18n
  wrap -- "spread" --> i18n
  lodash -- "spread" --> exempt
  wrap -- "spread" --> exempt
  lodash -- "spread" --> tests
  lodash -- "spread" --> wrapper
  files -- "files glob" --> wrapper
  ns -- "spread" --> rns
  ns -- "spread" --> bns
```

## Decision

### 1. lodash는 `lodash-es`에서 `_`로 가져온다

- **CommonJS ban**: `lodashImportBans`는 `lodash`와 `lodash/*` 경로를 금지한다.
- **Namespace form**: `bai/lodash-namespace-import`는 `lodash-es`의 default import, 이름 있는 값 import, 값 re-export, 그리고 `_`가 아닌 이름에 묶은 namespace import를 보고한다. 타입 전용 import와 specifier는 통과한다. `no-restricted-imports`의 import 이름 option은 모두 namespace import도 보고하므로 local rule로 둔다. 각 config의 block 하나가 test와 story를 포함한 모든 TS·JS 파일에 적용한다.
- **Dynamic access**: `_[name]`과 `_` 자체를 값으로 넘기는 코드는 lodash-es 전체를 끌어온다. rule이 아니라 review가 잡는다.
- **Shadowing**: `_`라는 지역 binding(쓰지 않는 `(_, record) =>` 매개변수)은 그 scope에서 namespace를 가린다. 그 scope에서 lodash를 부르는 코드는 먼저 매개변수 이름을 바꾼다.
- **Dependencies**: 루트 `package.json`에는 `lodash` 의존성이 없고, `react/vite.config.ts`는 그것을 pre-bundle하지 않는다. `pnpm-workspace.yaml` `overrides`의 `lodash` 항목은 남는다. 이 항목은 다른 package가 가져오는 lodash를 보안 수정 버전으로 고정한다.

### 2. BUI wrapper가 그 ui-common 컴포넌트를 대신한다

| ui-common subpath                | 금지하는 컴포넌트 이름             | 대신 쓰는 것                             |
| -------------------------------- | ---------------------------------- | ---------------------------------------- |
| `@lablup/ui-common/Card`         | `Card`                             | `BAICard`                                |
| `@lablup/ui-common/MetadataList` | `MetadataList`, `MetadataListItem` | `BAIMetadataList`, `BAIMetadataListItem` |
| `@lablup/ui-common/TabList`      | `TabList`                          | `BAITabList`                             |

- **Table**: `packages/eslint-config-bai/imports.js`의 `buiWrappers`가 이 표를 갖는다. 각 행은 pattern 항목 하나가 되고, 그 항목의 `regex`는 subpath와 ui-common root에 맞고 `importNames`는 컴포넌트 이름만 적는다. 같은 subpath의 type과 다른 이름(`CardProps`, `Tab`)은 계속 import할 수 있다.
- **Which wrappers belong**: wrapper가 ui-common 컴포넌트의 props나 그 상위 집합을 받아서, call site가 import와 element 이름만 바꾸면 전환되는 경우에 행을 추가한다. prop 모양이 다른 wrapper(`Banner` 위의 `BAIAlert`, `Modal` 위의 `BAIModal`, `Drawer` 위의 `BAIDrawer`)는 그 call site를 전환한 뒤에만 추가한다.
- **Wrapper source**: `buiWrapperFiles`는 각 wrapper 자신의 소스 파일(`src/components/BAICard.tsx`, …)을 적는다. BUI의 wrapper 파일 block은 이 파일들에 wrapper 표를 뺀 모든 금지를 적용한다.
- **Scope**: 금지는 test를 포함한 `react/` 소스 전체와, test와 story를 뺀 BUI 소스에 적용된다. form control은 자기 금지를 그대로 둔다(ADR 0014).

### 3. BUI의 직접 Astryx import는 이름 붙은 예외다

- **Order**: BUI에 필요한데 ui-common에 없는 컴포넌트는 먼저 ui-common에 추가한다([`bui-component-home.md`](../../.claude/rules/bui-component-home.md) 규칙 1). BUI는 ui-common이 그 컴포넌트를 지원할 수 없을 때만, 예를 들어 ui-common이 export하지 않는 Astryx 내부가 필요할 때만 `@astryxdesign/*`를 직접 import한다.
- **Exemption**: 그런 파일은 `packages/backend.ai-ui/eslint.config.js`에서 자기 block에 경로로 적고, 그 block은 완화하는 block들 뒤에 둔다. 그 block은 파일의 원래 block이 가진 `no-restricted-imports` option을 `astryxImportBan` 없이 되풀이하고, 주석에 파일, ui-common에 없는 것, 그 필요를 없앨 ui-common issue를 적는다. 이 용도로 `eslint-disable` 주석은 쓰지 않는다.
- **Replaced item of ADR 0009**: 이 절은 이 경우에 한해 ADR 0009 Decision 2절의 **Exempt files** 항목을 대신한다. Astryx CLI가 만들거나 읽는 파일은 그 항목대로 예외다.
- **Removal**: ui-common이 빠진 것을 내면 그 파일은 ui-common import로 옮기고 block에서 빠진다.

## 대안과 기각 사유

- **Ban lodash in one block**: lodash 항목을 각 config의 주 block에만 넣는다. diff가 작다는 장점이 있다. 뒤의 block들이 rule option을 대체해서 그 block 아래의 파일(project-agnostic page, `ProductAnalytics.tsx`, BUI의 i18n 예외 파일)을 검사하지 않게 되므로 기각한다.
- **Named imports (`import { sumBy } from 'lodash-es'`)**: `_`를 통한 접근이 tree-shaking을 깨뜨릴 수 없다는 장점이 있다. 측정한 bundle 크기가 같고, call site마다 import 줄이 필요하며, 파일 안에 이미 있는 함수 이름은 alias(`lodashFilter`)가 필요하므로 기각한다.
- **Ban only `lodash`**: rule이 작다는 장점이 있다. `lodash-es`의 default import와 이름 import가 namespace와 똑같이 허용되어 코드에 세 형태가 남으므로 기각한다.
- **Ban every ui-common subpath that has a `BAI*` file**: 모든 wrapper에 rule 하나를 쓰는 장점이 있다. 많은 `BAI*` 파일의 prop 모양이 달라서, call site를 전환하기 전에 그 ui-common 컴포넌트를 금지하면 지금 규칙을 따르는 코드가 lint에서 실패하므로 기각한다.
- **Allow `@astryxdesign/*` with `eslint-disable` comments**: config를 고치지 않아도 된다는 장점이 있다. disable 주석은 config에서 보이지 않고 ui-common이 왜 도울 수 없었는지 남기지 않으므로 기각한다.

## Consequences

- **One lodash in the bundle**: bundle에는 `lodash-es`만, 그중에서도 코드가 `_.name`으로 닿는 함수만 들어간다.
- **New wrapper**: ui-common 컴포넌트의 props를 받는 새 `BAI*` wrapper는 같은 PR에서 `buiWrappers`에 행을 추가하고 call site를 전환한다.
- **Lint scope**: `no-restricted-imports`와 `bai/lodash-namespace-import`는 정적 import와 re-export만 본다. dynamic `import('lodash')`는 review가 잡는다.
- **Remaining direct uses**: ui-common의 `Banner`, `Modal`, `Drawer`는 그 call site가 `BAIAlert`, `BAIModal`, `BAIDrawer`로 옮길 때까지 허용한다. `AstryxStylexProbePage.tsx`는 `BAICard`가 받지 않는 `xstyle` prop을 시험하므로 disable 주석과 함께 ui-common `Card`를 유지한다.

## 출처

- GitHub: #11940, #11852의 일부.
- 2026-12-16 결정.
- 관련: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md)(Astryx로 가는 유일한 경로인 ui-common, BUI adapter), [ADR 0014](0014-bai-names-for-ui-common-form-controls.ko.md)(form control 금지).
- 규칙: [`lodash-and-bui-wrapper-imports.md`](../../.claude/rules/lodash-and-bui-wrapper-imports.md), 이 결정을 따르는 작업 규칙.

## 용어

| Term    | Meaning                                                                                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| wrapper | wrapper는 `packages/backend.ai-ui/src/components/`에 있는 `BAI*` 컴포넌트로, `Card` 위의 `BAICard`처럼 ui-common 컴포넌트 하나를 프로젝트 기본값과 함께 render한다. |
