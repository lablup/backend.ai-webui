/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { nodeToAccessibleLabel } from '../helper/astryxLabel';
import { useBAIi18n } from '../hooks/useBAIi18n';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import React from 'react';
import type { ReactNode } from 'react';

/** antd `Button` `type`, kept verbatim for the call sites. */
export type BAIButtonType = 'primary' | 'default' | 'text' | 'link' | 'dashed';
/** antd `SizeType`, kept verbatim for the call sites. */
export type BAIButtonSize = 'small' | 'middle' | 'large';

export interface BAIButtonProps extends Omit<
  React.HTMLAttributes<HTMLButtonElement>,
  'title' | 'color' | 'children'
> {
  /**
   * antd rendered this as the native `title` tooltip; Astryx has a real
   * `tooltip` prop, which is where it now goes.
   */
  title?: string;
  type?: BAIButtonType;
  size?: BAIButtonSize;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  danger?: boolean;
  /** antd full-width button. */
  block?: boolean;
  /**
   * antd v6's emphasis axis (`filled | outlined | solid | dashed | text |
   * link`). One live call site (`VFolderSelect`) uses `variant="text"`; it is
   * folded into the same variant resolution as `type`.
   */
  variant?: 'filled' | 'outlined' | 'solid' | 'dashed' | 'text' | 'link';
  /**
   * antd v6's colour axis (`default | primary | danger | blue | purple | …`),
   * which pairs with `variant`. Astryx `Button` has a closed 4-value `variant`
   * enum and no colour slot (P5), so only `danger` carries meaning here — it
   * is folded into the same resolution as the `danger` boolean; everything
   * else is accepted and ignored rather than silently mapped to a hue Astryx
   * does not have. Two live call sites pass `color="default"`.
   */
  color?: string;
  /**
   * Async click handler. Renders a spinner while the returned promise is
   * pending and ignores re-clicks until it settles.
   */
  action?: () => Promise<void>;
  children?: ReactNode;
  /** `data-testid` and friends — Astryx spreads them onto the root element. */
  [key: `data-${string}`]: string | undefined;
}

const SIZE_MAP: Record<BAIButtonSize, 'sm' | 'md' | 'lg'> = {
  small: 'sm',
  middle: 'md',
  large: 'lg',
};

const BAIButton: React.FC<BAIButtonProps> = ({
  action,
  type,
  size,
  icon,
  loading,
  disabled,
  danger,
  block,
  color: antdColor,
  variant: antdVariant,
  children,
  onClick,
  title,
  style,
  ...restProps
}) => {
  const emphasis = type ?? antdVariant;
  const variant =
    danger || antdColor === 'danger'
      ? 'destructive'
      : emphasis === 'primary' || emphasis === 'solid'
        ? 'primary'
        : emphasis === 'text' || emphasis === 'link'
          ? 'ghost'
          : 'secondary';

  const { t } = useBAIi18n();
  // antd allowed an icon-only button with NO accessible name at all; Astryx
  // requires one (P8). Prefer whatever name the call site already wrote
  // (`aria-label`, then `title`, which antd rendered as the native tooltip),
  // then the button's own text, and only then the generic placeholder.
  const isIconOnly = !!icon && (children === undefined || children === null);
  const label =
    nodeToAccessibleLabel(children) ||
    (restProps['aria-label'] ?? '') ||
    (typeof title === 'string' ? title : '') ||
    (isIconOnly ? t('general.button.Action') : '');

  const shared = {
    ...restProps,
    variant,
    size: size ? SIZE_MAP[size] : undefined,
    isLoading: loading,
    isDisabled: disabled,
    tooltip: typeof title === 'string' ? title : undefined,
    onClick,
    clickAction: action,
    style,
  } as const;

  // Icon-only row action -> the dedicated component (MAPPING §3.3).
  if (isIconOnly) {
    return <IconButton {...shared} icon={icon} label={label} />;
  }

  return (
    <Button
      {...shared}
      icon={icon}
      label={label}
      width={block ? '100%' : undefined}
    >
      {children}
    </Button>
  );
};

export default BAIButton;
