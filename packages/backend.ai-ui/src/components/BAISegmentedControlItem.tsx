/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Astryx types `SegmentedControlItem.label` as `string` but renders it straight
 through as children; it only reaches an attribute via `isLabelHidden`, so a
 hidden label must stay a string and a ReactNode label is never hidden.
*/
import BAIFlex from './BAIFlex';
import BAIQuestionIconWithTooltip from './BAIQuestionIconWithTooltip';
import type { SegmentedControlItemProps } from '@lablup/ui-common/SegmentedControl';
import { SegmentedControlItem } from '@lablup/ui-common/SegmentedControl';
import React, { useId } from 'react';

type ItemBaseProps = Omit<SegmentedControlItemProps, 'label' | 'isLabelHidden'>;

export type BAISegmentedControlItemProps =
  | (ItemBaseProps & {
      /** Widened from Astryx's `string` — see the file header. */
      label: React.ReactNode;
      isLabelHidden?: false;
      /**
       * Help text: a hover tooltip on a question icon after the label, and the
       * segment's accessible description. It never joins the segment's name.
       */
      help?: React.ReactNode;
    })
  | (ItemBaseProps & {
      /** The accessible name of an icon-only segment. */
      label: string;
      isLabelHidden: true;
      help?: never;
    });

const BAISegmentedControlItem: React.FC<BAISegmentedControlItemProps> = ({
  label,
  isLabelHidden,
  help,
  'aria-describedby': describedBy,
  ...itemProps
}) => {
  'use memo';
  const helpId = useId();
  const hasHelp = help !== undefined && help !== null && help !== false;
  const content = hasHelp ? (
    <BAIFlex gap="xxs" align="center">
      {label}
      {/* Not focusable: the trigger sits inside the segment's own button. */}
      <BAIQuestionIconWithTooltip title={help} focusable={false} />
      {/* `hidden` keeps it out of the name; aria-describedby still reads it. */}
      <span id={helpId} hidden>
        {help}
      </span>
    </BAIFlex>
  ) : (
    label
  );
  return (
    <SegmentedControlItem
      {...itemProps}
      aria-describedby={
        hasHelp ? [describedBy, helpId].filter(Boolean).join(' ') : describedBy
      }
      label={content as unknown as string}
      isLabelHidden={isLabelHidden}
    />
  );
};

export default BAISegmentedControlItem;
