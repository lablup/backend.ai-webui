/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProgressBar } from '@lablup/ui-common/ProgressBar';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAIFlexProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { ReactNode } from 'react';

interface BAIPanelItemProps extends Omit<BAIFlexProps, 'title'> {
  title: ReactNode | string;
  value: ReactNode | string | number;
  unit?: string;
  percent?: number;
  color?: string;
  /** Accessible name for the progress bar; defaults to a string `title`. */
  progressLabel?: string;
}

const BAIPanelItem: React.FC<BAIPanelItemProps> = ({
  title,
  value,
  unit,
  percent,
  color,
  progressLabel,
  ...props
}) => {
  const { token } = useTheme();
  return (
    <BAIFlex
      {...props}
      direction="column"
      style={{
        minWidth: 80,
        ...props.style,
      }}
      justify="between"
      align="start"
      wrap="wrap"
    >
      {_.isString(title) ? (
        <Text
          style={{
            fontSize: token('--font-size-lg'),
            textAlign: 'left',
          }}
        >
          {title}
        </Text>
      ) : (
        title
      )}
      <BAIFlex>
        {_.isString(value) || _.isNumber(value) ? (
          <Text
            style={{
              fontSize: token('--font-size-4xl'),
              color: color ?? token('--primary-5'),
            }}
          >
            {value}
          </Text>
        ) : (
          value
        )}
        {unit && <Text>{unit}</Text>}
      </BAIFlex>
      {_.isNumber(percent) && (
        <ProgressBar
          label={progressLabel ?? (_.isString(title) ? title : '')}
          isLabelHidden
          value={percent}
        />
      )}
    </BAIFlex>
  );
};

export default BAIPanelItem;
