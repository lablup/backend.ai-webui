/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { loginMethodPickerKind } from '../helper/loginMethod';
import type { LoginOption } from 'backend.ai-client';
import {
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface LoginMethodPickerProps {
  methods: ReadonlyArray<LoginOption>;
  value: string;
  onChange: (slug: string) => void;
  /** Locked while a second factor or a step is in progress. */
  disabled?: boolean;
}

/** Tabs for two or three credential methods, a select for more, nothing for one. */
const LoginMethodPicker: React.FC<LoginMethodPickerProps> = ({
  methods,
  value,
  onChange,
  disabled,
}) => {
  'use memo';
  const { t } = useTranslation();
  const kind = loginMethodPickerKind(methods.length);
  const ariaLabel = t('login.LoginMethod', { postProcess: [] });
  if (kind === 'none') return null;
  if (kind === 'select') {
    return (
      <BAISelect
        showSearch={false}
        aria-label={ariaLabel}
        value={value}
        onChange={(slug) => onChange(String(slug))}
        disabled={disabled}
        options={methods.map((method) => ({
          value: method.slug,
          label: method.name,
        }))}
      />
    );
  }
  return (
    <BAISegmentedControl
      value={value}
      onChange={(slug) => onChange(String(slug))}
      layout="fill"
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {methods.map((method) => (
        <BAISegmentedControlItem
          key={method.slug}
          value={method.slug}
          label={method.name}
        />
      ))}
    </BAISegmentedControl>
  );
};

export default LoginMethodPicker;
