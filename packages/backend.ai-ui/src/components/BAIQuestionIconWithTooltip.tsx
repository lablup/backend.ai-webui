/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import {
  splitAntdPlacement,
  type AntdPlacement,
} from '../helper/astryxPlacement';
import BAIIconWithTooltip from './BAIIconWithTooltip';
import { CircleHelp } from 'lucide-react';
import React from 'react';
import type { CSSProperties, ReactNode } from 'react';

export interface BAIQuestionIconWithTooltipProps {
  /** antd's name for the tooltip body. */
  title?: ReactNode;
  placement?: AntdPlacement;
  /** Controlled visibility (antd v5 name). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Delay before showing, in seconds (antd) — converted to Astryx's ms. */
  mouseEnterDelay?: number;
  style?: CSSProperties;
  className?: string;
  iconProps?: React.ComponentProps<typeof CircleHelp>;
  /** See BAIIconWithTooltip — `false` for triggers nested in interactive elements. */
  focusable?: boolean;
}

const BAIQuestionIconWithTooltip = ({
  title,
  placement,
  open,
  onOpenChange,
  mouseEnterDelay,
  style,
  className,
  iconProps,
  focusable,
}: BAIQuestionIconWithTooltipProps) => {
  const { placement: astryxPlacement, alignment } =
    splitAntdPlacement(placement);
  return (
    <BAIIconWithTooltip
      icon={<CircleHelp {...iconProps} size="1em" />}
      content={title}
      placement={astryxPlacement}
      alignment={alignment}
      isOpen={open}
      onOpenChange={onOpenChange}
      delay={mouseEnterDelay === undefined ? undefined : mouseEnterDelay * 1000}
      style={style}
      className={className}
      focusable={focusable}
    />
  );
};

export default BAIQuestionIconWithTooltip;
