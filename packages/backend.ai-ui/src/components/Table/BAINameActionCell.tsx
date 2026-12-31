/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Adapter over ui-common `NameActionCell` that draws the title, whose link needs
 the app's router (ADR 0076).

 PILOT-DECISION: the props are standalone, not `NameActionCellProps`: a frozen
 antd-shaped surface that keeps the call sites compiling.
*/
import BAILink from '../BAILink';
import BAIText from '../BAIText';
import {
  NameActionCell,
  type NameAction,
  type NameActionConfirm,
} from '@lablup/ui-common/components/NameActionCell';
import React from 'react';
import type { LinkProps } from 'react-router-dom';

export interface BAINameActionCellAction {
  /** Unique key for React rendering and overflow tracking */
  key: string;
  /** Label shown as tooltip on icon buttons and as text in overflow menu */
  title: string;
  /** Icon rendered in both button and menu form */
  icon?: React.ReactNode;
  /** Click handler */
  onClick?: () => void;
  /** Async click handler with automatic loading state (mirrors BAIButton.action) */
  action?: () => Promise<void>;
  /** `default` is drawn in `--color-info`, `danger` in `--color-error`. */
  type?: 'default' | 'danger';
  /**
   * Whether the action is disabled. Pass `{ reason }` to disable it AND say
   * why — the reason becomes the button tooltip. A bare `true` disables it
   * without one, which is then a deliberate choice rather than a call site
   * that let two fields drift apart (FR-3722).
   */
  disabled?: boolean | { reason: string };
  /** Loading spinner for progress this cell does not own (e.g. a background
   * delete tracked by the parent). Use `action` when the click itself awaits. */
  loading?: boolean;
  /**
   * Where to show the action:
   * - 'auto': shown as button when space allows, otherwise in more menu (default)
   * - 'always': always shown only in the more menu
   */
  showInMenu?: 'auto' | 'always';
  /**
   * Asks before `onConfirm` runs: a popover on the button, an alert dialog
   * from the more menu. For reversible actions only; a permanent deletion
   * opens `BAIDeleteConfirmModal` from `onClick`
   * (`.claude/rules/destructive-confirmation.md`). Replaces `onClick` and
   * `action`.
   */
  popConfirm?: BAIPopconfirmConfig;
}

/**
 * Reads the reason out of the `disabled` union. Exported so a caller threading
 * a `disabled` value through its own props can render the reason itself — e.g.
 * on a `BAIButton`, whose `disabled` is a plain boolean beside a `title`
 * tooltip.
 */
export const disabledReason = (
  disabled: BAINameActionCellAction['disabled'],
) => (typeof disabled === 'object' ? disabled.reason : undefined);

/**
 * The antd `PopconfirmProps` subset the call sites pass. The button texts are
 * strings: Astryx `Button` also writes them to `aria-label` while pending.
 */
export interface BAIPopconfirmConfig {
  title?: React.ReactNode;
  /** Accepted and ignored: the popover anchors itself to the row action. */
  placement?: string;
  description?: React.ReactNode;
  okText?: string;
  cancelText?: string;
  okButtonProps?: { danger?: boolean; disabled?: boolean };
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

export interface BAINameActionCellProps {
  /** Icon displayed before the title text */
  icon?: React.ReactNode;
  /** Title text or custom content */
  title?: React.ReactNode;
  /** React Router path for making the title a link */
  to?: LinkProps['to'];
  /** Click handler for the title (used when `to` is not provided) */
  onTitleClick?: (e: React.MouseEvent) => void;
  /** Action definitions rendered as icon buttons, collapsing into overflow menu */
  actions?: BAINameActionCellAction[];
  /** When to show the actions area. Default: 'hover' */
  showActions?: 'hover' | 'always';
  /** Minimum number of action buttons to keep visible before overflow. Default: 0 */
  minVisibleActions?: number;
  /**
   * Width (px) the title keeps before an action may claim space; actions that
   * no longer fit fold into the more menu. Applies in both modes: hover mode
   * reserves the actions' width at rest too (#10371). The default suits an
   * identifier a few characters of which already identify the row; raise it
   * where the title is long and the cell narrow (FR-3926). Default: 40
   */
  minTitleWidth?: number;
  /** Show a copy-to-clipboard icon on hover next to the title text */
  copyable?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

const CellTitle: React.FC<
  Pick<BAINameActionCellProps, 'title' | 'to' | 'onTitleClick' | 'copyable'>
> = ({ title, to, onTitleClick, copyable }) => {
  const copyableConfig = copyable
    ? { text: typeof title === 'string' ? title : '' }
    : undefined;

  if (to) {
    return (
      <BAIText copyable={copyableConfig} ellipsis={{ tooltip: true }}>
        <BAILink
          to={to}
          type="hover"
          ellipsis
          // Block + shrinkable so the Text `ellipsis` injects has a width to
          // truncate against; the clip and the tooltip live on that Text.
          style={{ display: 'block', minWidth: 0 }}
        >
          {title}
        </BAILink>
      </BAIText>
    );
  }
  if (onTitleClick) {
    return (
      <BAIText copyable={copyableConfig} ellipsis={{ tooltip: true }}>
        <BAILink type="hover" onClick={onTitleClick} ellipsis>
          {title}
        </BAILink>
      </BAIText>
    );
  }
  // Only plain text gets the default truncation treatment. A node title
  // brings its own — wrapping it would nest a second `BAIText` around it, or
  // swallow an interactive one (the file explorer's inline-rename field).
  if (typeof title !== 'string' && typeof title !== 'number') {
    return title;
  }
  return (
    <BAIText
      ellipsis={{ tooltip: true }}
      copyable={copyableConfig}
      style={{ minWidth: 0 }}
    >
      {title}
    </BAIText>
  );
};

const toConfirm = (popConfirm: BAIPopconfirmConfig): NameActionConfirm => ({
  // Typed `string` in ui-common, but both questions render them only as children.
  title: popConfirm.title as string,
  description: popConfirm.description as string | undefined,
  actionLabel: popConfirm.okText,
  actionVariant: popConfirm.okButtonProps?.danger ? 'destructive' : 'primary',
  isActionDisabled: popConfirm.okButtonProps?.disabled,
  cancelLabel: popConfirm.cancelText,
  onCancel: popConfirm.onCancel,
});

const toNameAction = (action: BAINameActionCellAction): NameAction => ({
  key: action.key,
  label: action.title,
  icon: action.icon,
  tone: action.type === 'danger' ? 'danger' : 'info',
  isDisabled: !!action.disabled,
  disabledMessage: disabledReason(action.disabled),
  isLoading: action.loading,
  isMenuOnly: action.showInMenu === 'always',
  'data-testid': `bai-name-action-${action.key}`,
  ...(action.popConfirm
    ? {
        confirm: toConfirm(action.popConfirm),
        clickAction: action.popConfirm.onConfirm,
      }
    : { onClick: action.onClick, clickAction: action.action }),
});

const hoverColors = {
  '--name-action-cell-info-hover': 'var(--color-info-bg)',
  '--name-action-cell-danger-hover': 'var(--color-error-bg)',
} as React.CSSProperties;

const BAINameActionCell: React.FC<BAINameActionCellProps> = ({
  icon,
  title,
  to,
  onTitleClick,
  actions,
  showActions = 'hover',
  minVisibleActions,
  minTitleWidth,
  copyable,
  style,
  className,
}) => (
  <NameActionCell
    icon={icon}
    actions={actions?.map(toNameAction)}
    actionsVisibility={showActions}
    minVisibleActions={minVisibleActions}
    minNameWidth={minTitleWidth}
    className={className}
    // Operators' `custom.css` and the e2e specs select on this marker.
    actionsClassName="bai-name-action-cell-actions"
    style={{ ...hoverColors, ...style }}
  >
    <CellTitle
      title={title}
      to={to}
      onTitleClick={onTitleClick}
      copyable={copyable}
    />
  </NameActionCell>
);

export default BAINameActionCell;
