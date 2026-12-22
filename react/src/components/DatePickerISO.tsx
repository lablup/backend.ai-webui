/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import type { ISODateTimeString } from '@lablup/ui-common/DateTimeInput';
import { BAIDateTimeInput, useControllableValue } from 'backend.ai-ui';
import dayjs, { Dayjs } from 'dayjs';
import * as _ from 'lodash-es';
import React from 'react';

export interface DatePickerISOProps {
  /** ISO string in, ISO string out — the reason this wrapper exists. */
  value?: string | undefined | null;
  onChange?: (value: string | undefined) => void;
  /** Emit `dayjs().format()` (local + offset) instead of a UTC ISO string. */
  localFormat?: boolean;
  /** Accessible name (`aria-label`); inside a `Form.Item` the item's label names it. */
  label?: string;
  disabled?: boolean;
  placeholder?: string;
  /** No-op — `DateTimeInput` always shows the time portion. See the header. */
  showTime?: boolean;
  /** antd's predicate: return `true` to DISABLE that date. */
  disabledDate?: (date: Dayjs) => boolean;
  'data-testid'?: string;
}

const DatePickerISO: React.FC<DatePickerISOProps> = ({
  value,
  onChange,
  localFormat,
  label,
  disabled,
  placeholder,
  showTime: _showTime,
  disabledDate,
  ...rest
}) => {
  'use memo';
  const [, setControllableValue] = useControllableValue({
    value,
    onChange,
  });

  return (
    <BAIDateTimeInput
      // `DateTimeInput` wants `YYYY-MM-DDTHH:MM[:SS]`, which is what dayjs
      // emits without the offset suffix; the offset/UTC choice belongs to the
      // OUTBOUND conversion below, not to what the control displays.
      value={
        value
          ? (dayjs(value).format('YYYY-MM-DDTHH:mm') as ISODateTimeString)
          : undefined
      }
      onChange={(next) => {
        if (_.isNil(next) || next === '') {
          setControllableValue(undefined);
          return;
        }
        const parsed = dayjs(next);
        setControllableValue(
          localFormat ? parsed.format() : parsed.tz().toISOString(),
        );
      }}
      aria-label={label}
      disabled={disabled}
      placeholder={placeholder}
      hourFormat="24h"
      hasClear
      width="100%"
      dateConstraints={
        disabledDate ? [(date: Date) => !disabledDate(dayjs(date))] : undefined
      }
      {...rest}
    />
  );
};

DatePickerISO.displayName = 'DatePickerISO';
export default DatePickerISO;
