/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import './BAICompactGroup.css';
import { HStack, type HStackProps } from '@lablup/ui-common/HStack';
import React from 'react';

export interface BAICompactGroupProps extends Omit<
  HStackProps,
  'gap' | 'wrap'
> {
  /**
   * antd `Space.Compact` had no equivalent; the group fills its container by
   * default because every call site so far is a full-width form row. Pass a
   * `SizeValue` (or `undefined`) to size it to its content instead.
   */
  width?: HStackProps['width'];
}

const BAICompactGroup: React.FC<BAICompactGroupProps> = ({
  className,
  width = '100%',
  children,
  ...stackProps
}) => {
  'use memo';
  return (
    <HStack
      {...stackProps}
      // `gap` and `wrap` are fixed, not defaulted: a gap would undo the weld,
      // and a wrapped run would put a squared inner corner at the end of a
      // line where it reads as a rendering bug.
      gap={0}
      wrap="nowrap"
      width={width}
      className={['bai-compact-group', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </HStack>
  );
};

BAICompactGroup.displayName = 'BAICompactGroup';

export default BAICompactGroup;
