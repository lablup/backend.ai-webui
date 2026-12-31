# 0076 — Table name cell shared through ui-common

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 행의 이름과 그 옆의 action을 보여 주는 표의 cell은 ui-common `NameActionCell`이다. `packages/backend.ai-ui/`(BUI)의 `BAINameActionCell`은 그 위의 [adapter](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md#용어)이고, call site가 쓰는 prop을 유지한다.
- 이 결정은 [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md) 1절 **Table cluster**의 한 문장, "`BAINameActionCell`은 link adapter와 BUI 전용 token 때문에 BUI에 남는다"를 뒤집는다.
- 이 cell에는 ADR 0009에 대한 예외가 둘 있다. adapter가 theme token 둘을 knob으로 넘기고(1절 **Single components**), adapter의 props type이 ui-common의 type을 extend하지 않는다(4절 **Adapter props**). 다른 모든 component에는 ADR 0009가 그대로 유효하다.

## Context

- **Two copies**: BUI에는 `BAINameActionCell`이 있었고, Lablup의 다른 제품인 Quill에는 같은 cell을 위한 자체 `NameActionCell`이 있었다(lablup/ui-common#167). 두 사본은 action을 More menu로 접는 계산과 확인 질문을 각자 갖고 있었다.
- **Link**: `BAILink`는 `react-router-dom`의 `Link`를 render하고, ui-common은 router에 의존하지 않는다. cell에서 link를 쓰는 부분은 title뿐이다.
- **Tokens**: cell은 `info` action의 색에 `--color-info`를, `danger` action의 색에 `--color-error`를 쓴다. 두 token은 Astryx가 선언하고 WebUI theme이 값을 정한다. hover 배경인 `--color-info-bg`와 `--color-error-bg`는 WebUI theme만 선언한다.

## 설계도

```mermaid
flowchart LR
  site["react/ 또는 BUI의 call site"]
  subgraph bui["packages/backend.ai-ui"]
    adapter["BAINameActionCell"]
    title["CellTitle: BAILink, BAIText"]
  end
  subgraph uic["@lablup/ui-common"]
    cell["NameActionCell: 접기, More menu, pending 상태"]
    confirm["ConfirmPopover, AlertModal"]
  end
  site -- "actions, popConfirm, to, title" --> adapter
  adapter -- "title, to, copyable" --> title
  title -- "children" --> cell
  adapter -- "NameAction[], hover 색 knob" --> cell
  cell -- "NameActionConfirm" --> confirm
```

## Decision

### 1. ui-common이 cell을 소유한다

- **Shared part**: `@lablup/ui-common/components/NameActionCell`의 `NameActionCell`이 layout, More menu로 접기, hover 때 보이기, pending 상태, 확인 질문, "More actions" 문구(`uic.NameActionCell.more`)를 소유한다. 이 가운데 하나를 바꾸는 일은 ui-common에서 한다.
- **Confirmation**: `confirm`이 있는 action은 button에서는 `ConfirmPopover`로, More menu에서는 `AlertModal`로 묻는다. 둘 다 handler가 돌려준 promise가 끝나지 않은 동안 pending 상태이고, promise가 resolve되면 닫히며, reject되면 열린 채로 남는다.

### 2. BUI는 adapter를 유지한다

| 부분          | `BAINameActionCell`이 하는 일                                                                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title         | prop을 번역하는 것에 더해 link(`BAILink`), 말줄임, copy button을 그려 `children`으로 넘긴다.                                                                      |
| Action fields | `title`, `type`, `disabled: { reason }`, `showInMenu`, `action`, `popConfirm`을 `NameAction`으로 번역한다. `popConfirm`이 있으면 `onClick`과 `action`은 무시한다. |
| Hover colors  | `--color-info-bg`와 `--color-error-bg`를 [component knob](#용어) `--name-action-cell-info-hover`와 `--name-action-cell-danger-hover`로 넘긴다.                    |
| Class name    | `custom.css` 파일과 e2e spec이 선택하는 `bai-name-action-cell-actions`를 action 묶음에 붙인다.                                                                    |

- **Props type**: `BAINameActionCellProps`는 단독 interface이고 `NameActionCellProps`를 extend하지 않는다. ADR 0009 4절에 대한 예외이고, `.claude/rules/component-props-extension.md`가 frozen antd 모양 interface에 허용하는 방식이다. 새 `NameActionCell` prop은 adapter가 더할 때만 call site에 닿는다.
- **Import**: `react/`와 BUI의 코드는 `NameActionCell`이 아니라 `BAINameActionCell`을 render한다.
- **Reversible actions only**: `popConfirm`은 되돌릴 수 있는 action에만 쓴다. 영구 삭제는 `onClick`에서 `BAIDeleteConfirmModal`을 연다(`.claude/rules/destructive-confirmation.md`).

### 3. ui-common은 Astryx token을 읽고 나머지는 adapter가 넘긴다

`NameActionCell`은 `var(--color-info, var(--color-accent))`와 `var(--color-error)`를 읽는다. hover 배경은 Astryx token으로 만든 기본값을 가지며, adapter가 두 knob으로 그것을 WebUI theme의 값으로 바꾼다. ui-common이 WebUI theme의 이름을 직접 읽는 ADR 0009 **Single components** 항목에 대한 예외다.

## 대안과 기각 사유

- **Cell stays in BUI**: ADR 0009의 결정이고, ui-common을 바꿀 필요가 없다. 두 사본이 그대로 남고, link와 token은 title과 색에만 관계되므로 기각한다.
- **Link in ui-common**: `NameActionCell`이 `to` prop을 받으면 adapter가 작아진다. 그러면 ui-common이 router에 의존하게 되므로 기각한다.
- **Call sites use `NameActionCell`**: BUI에 adapter가 필요 없다. 모든 call site가 prop을 바꾸고 link, 말줄임, copy button을 직접 그려야 하므로 기각한다.

## Consequences

- **Call sites**: call site는 바뀌지 않는다. `BAINameActionCellProps`에서는 어떤 call site도 쓰지 않던 `moreMenuDisabled`, action의 `style`, `popConfirm.cancelButtonProps`가 없어진다. `popConfirm`의 `title`과 `description`은 ui-common이 children으로만 그리므로 `ReactNode`로 남는다. `okText`와 `cancelText`는 string이다. Astryx `Button`이 pending 동안 label을 `aria-label`에도 쓰기 때문이다.
- **Release order**: 접기, More menu, 확인 질문의 변경은 새 ui-common version과 함께 WebUI에 들어온다.
- **Pending confirmation**: `onConfirm`이 요청의 promise를 돌려주지 않는 call site에서는 질문이 바로 닫힌다.

## 출처

- GitHub: #12709, lablup/ui-common#167, lablup/ui-common#227.
- 2026-12-31에 결정했다.
- 관련: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md)(Astryx로 가는 유일한 경로인 ui-common), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md)(modal을 여는 행의 action).

## 용어

| 용어           | 뜻                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| component knob | component knob은 제품이 ui-common component에 값을 넘기는 데 쓰는, `--<component>-<property>` 형태의 CSS custom property다(ADR 0009, 1절). |
