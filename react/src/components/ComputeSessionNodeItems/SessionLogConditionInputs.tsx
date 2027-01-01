/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionLogConditions } from './useSessionLogs';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIDateTimeRangeInput,
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITextInput,
} from 'backend.ai-ui';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface SessionLogConditionInputsProps {
  value: SessionLogConditions;
  onChange: (value: SessionLogConditions) => void;
  /**
   * Of `useSessionLogs`: a stored output takes the text condition only. While it
   * is `null` every input works; the hook judges before it sends a condition.
   */
  isStored: boolean | null;
}

/** The conditions the server filters a session log by. */
const SessionLogConditionInputs: React.FC<SessionLogConditionInputsProps> = ({
  value,
  onChange,
  isStored,
}) => {
  'use memo';
  const { t } = useTranslation();
  // Applied on Enter, and when the field is emptied.
  const [text, setText] = useState(value.contains);
  const isTextOnly = isStored === true;

  return (
    <BAIFlex direction="column" align="start" gap="xxs">
      <BAIFlex gap="sm" wrap="wrap">
        <BAIDateTimeRangeInput
          aria-label={t('kernel.LogPeriod')}
          showTime
          isDisabled={isTextOnly}
          value={isStored ? null : value.period}
          onChange={(period) => onChange({ ...value, period })}
        />
        <BAISegmentedControl
          aria-label={t('kernel.LogStream')}
          disabled={isTextOnly}
          value={(!isStored && value.stream) || 'ALL'}
          onChange={(stream) =>
            onChange({
              ...value,
              stream:
                stream === 'STDOUT' || stream === 'STDERR' ? stream : null,
            })
          }
        >
          <BAISegmentedControlItem
            value="ALL"
            label={t('kernel.AllLogStreams')}
          />
          <BAISegmentedControlItem value="STDOUT" label="stdout" />
          <BAISegmentedControlItem value="STDERR" label="stderr" />
        </BAISegmentedControl>
        <BAITextInput
          aria-label={t('kernel.LogContainsText')}
          placeholder={t('kernel.LogContainsTextPlaceholder')}
          width={260}
          hasClear
          value={text}
          onChange={(next) => {
            setText(next);
            if (!next && value.contains) onChange({ ...value, contains: '' });
          }}
          onEnter={() => onChange({ ...value, contains: text })}
        />
      </BAIFlex>
      <Text color="secondary" size="sm">
        {t('kernel.LogFilterOnServerHint')}
        {isStored ? ` ${t('kernel.StoredLogTextFilterOnly')}` : null}
      </Text>
    </BAIFlex>
  );
};

export default SessionLogConditionInputs;
