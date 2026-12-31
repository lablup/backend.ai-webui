# 0076 — Table name cell shared through ui-common

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The table cell that shows a row's name with its actions beside it is ui-common `NameActionCell`. `BAINameActionCell` in `packages/backend.ai-ui/` (BUI) is an [adapter](0009-ui-common-as-the-single-entry-point-to-astryx.md#glossary) over it and keeps the props its call sites use.
- This reverses one sentence of [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md), section 1, **Table cluster**: "`BAINameActionCell` stays in BUI because of its link adapter and its BUI-only tokens".
- This cell has two exceptions to ADR 0009: the adapter passes two theme tokens through knobs (section 1, **Single components**), and its props type does not extend the ui-common type (section 4, **Adapter props**). For every other component ADR 0009 stays in force.

## Context

- **Two copies**: BUI had `BAINameActionCell`, and Quill, another Lablup product, had its own `NameActionCell` for the same cell (lablup/ui-common#167). Each copy had its own folding of actions into the More menu and its own confirmation.
- **Link**: `BAILink` renders the `Link` of `react-router-dom`, and ui-common does not depend on a router. Only the title of the cell uses the link.
- **Tokens**: The cell colors an `info` action with `--color-info` and a `danger` action with `--color-error`. Astryx declares both, and the WebUI theme sets their values. Only the WebUI theme declares the hover backgrounds `--color-info-bg` and `--color-error-bg`.

## Diagram

```mermaid
flowchart LR
  site["call site in react/ or BUI"]
  subgraph bui["packages/backend.ai-ui"]
    adapter["BAINameActionCell"]
    title["CellTitle: BAILink, BAIText"]
  end
  subgraph uic["@lablup/ui-common"]
    cell["NameActionCell: folding, More menu, pending state"]
    confirm["ConfirmPopover, AlertModal"]
  end
  site -- "actions, popConfirm, to, title" --> adapter
  adapter -- "title, to, copyable" --> title
  title -- "children" --> cell
  adapter -- "NameAction[], hover color knobs" --> cell
  cell -- "NameActionConfirm" --> confirm
```

## Decision

### 1. ui-common owns the cell

- **Shared part**: `NameActionCell` in `@lablup/ui-common/components/NameActionCell` owns the layout, the folding into the More menu, the hover reveal, the pending state, the confirmation, and the "More actions" text (`uic.NameActionCell.more`). A change to one of these goes into ui-common.
- **Confirmation**: An action with `confirm` asks in `ConfirmPopover` from its button and in `AlertModal` from the More menu. Both are pending while the promise that the handler returns is unsettled, close when it resolves, and stay open when it rejects.

### 2. BUI keeps the adapter

| Part          | What `BAINameActionCell` does                                                                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title         | Besides mapping props, it draws the link (`BAILink`), the truncation, and the copy button, and passes them as `children`.                                                       |
| Action fields | It translates `title`, `type`, `disabled: { reason }`, `showInMenu`, `action`, and `popConfirm` into `NameAction`. When `popConfirm` is set, it ignores `onClick` and `action`. |
| Hover colors  | It passes `--color-info-bg` and `--color-error-bg` through the [component knobs](#glossary) `--name-action-cell-info-hover` and `--name-action-cell-danger-hover`.              |
| Class name    | It puts `bai-name-action-cell-actions` on the group of actions, which `custom.css` files and the e2e specs select.                                                              |

- **Props type**: `BAINameActionCellProps` is standalone and does not extend `NameActionCellProps`. This is an exception to section 4 of ADR 0009 that `.claude/rules/component-props-extension.md` allows for a frozen antd-shaped interface. A new `NameActionCell` prop reaches call sites only when the adapter adds it.
- **Import**: Code in `react/` and BUI renders `BAINameActionCell`, not `NameActionCell`.
- **Reversible actions only**: `popConfirm` is for an action that can be undone. A permanent deletion opens `BAIDeleteConfirmModal` from `onClick` (`.claude/rules/destructive-confirmation.md`).

### 3. ui-common reads Astryx tokens and the adapter passes the others

`NameActionCell` reads `var(--color-info, var(--color-accent))` and `var(--color-error)`. Its hover backgrounds have defaults made from Astryx tokens, and the adapter replaces them with the WebUI theme's values through the two knobs. This is an exception to the **Single components** item of ADR 0009, where ui-common reads the names of the WebUI theme directly.

## Rejected alternatives

- **Cell stays in BUI**: This is the decision of ADR 0009, and it needs no change in ui-common. It is rejected because the two copies would remain, while the link and the tokens concern only the title and the colors.
- **Link in ui-common**: `NameActionCell` would take a `to` prop, and the adapter would be smaller. It is rejected because ui-common would then depend on a router.
- **Call sites use `NameActionCell`**: BUI would need no adapter. It is rejected because every call site would change its props and draw its own link, truncation, and copy button.

## Consequences

- **Call sites**: No call site changes. `BAINameActionCellProps` loses what no call site used: `moreMenuDisabled`, an action's `style`, and `popConfirm.cancelButtonProps`. `popConfirm` keeps `ReactNode` for `title` and `description`, which ui-common renders only as children. `okText` and `cancelText` are strings, because Astryx `Button` also writes its label to `aria-label` while it is pending.
- **Release order**: A change to the folding, the More menu, or the confirmation reaches the WebUI with a new ui-common version.
- **Pending confirmation**: A call site whose `onConfirm` does not return the promise of its request closes the question at once.

## Sources

- GitHub: #12709, lablup/ui-common#167, lablup/ui-common#227.
- Decided 2026-12-31.
- Related: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) (ui-common as the only path to Astryx), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (a row action that opens a modal).

## Glossary

| Term           | Meaning                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| component knob | A component knob is a CSS custom property named `--<component>-<property>` through which a product passes a value into a ui-common component (ADR 0009, section 1). |
