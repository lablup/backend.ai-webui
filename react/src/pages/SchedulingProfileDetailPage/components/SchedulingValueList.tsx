/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Token } from '@lablup/ui-common/Token';
import {
  BAIFlex,
  BAIMetadataList,
  BAIMetadataListItem,
  BAIText,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export interface SchedulingValue {
  key: string;
  label: string;
  value: ReactNode;
  description: string;
  /** The server stores the value and no code of it reads it yet. */
  isNotApplied?: boolean;
}

const SchedulingValueList: React.FC<{ items: Array<SchedulingValue> }> = ({
  items,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();

  return (
    <BAIMetadataList
      bordered
      size="middle"
      columns="single"
      label={md ? { position: 'start', width: 220 } : { position: 'top' }}
    >
      {_.map(items, (item) => (
        <BAIMetadataListItem key={item.key} label={item.label}>
          <BAIFlex
            direction="column"
            align="start"
            gap="xxs"
            data-testid={`scheduling-value-${item.key}`}
          >
            <BAIFlex gap="xs" wrap="wrap">
              {item.value}
              {item.isNotApplied ? (
                <Token
                  color="yellow"
                  label={t('schedulingProfile.NotAppliedYet')}
                />
              ) : null}
            </BAIFlex>
            <BAIText type="secondary">{item.description}</BAIText>
          </BAIFlex>
        </BAIMetadataListItem>
      ))}
    </BAIMetadataList>
  );
};

export default SchedulingValueList;
