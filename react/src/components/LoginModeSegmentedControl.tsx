/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAISegmentedControl, BAISegmentedControlItem } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

type ConnectionMode = 'SESSION' | 'API';

interface LoginModeSegmentedControlProps {
  connectionMode: ConnectionMode;
  onConnectionModeChange: (mode: ConnectionMode) => void;
  signinModeDisabled: boolean | { reason: string };
}

const LoginModeSegmentedControl: React.FC<LoginModeSegmentedControlProps> = ({
  connectionMode,
  onConnectionModeChange,
  signinModeDisabled,
}) => {
  'use memo';
  const { t } = useTranslation();
  // `disabledMessage` is the whole control's, not a segment's: Astryx has no
  // per-item reason, and a disabled control swallows the hover an external
  // Tooltip would need.
  return (
    <BAISegmentedControl
      value={connectionMode}
      onChange={(value) => onConnectionModeChange(value as ConnectionMode)}
      layout="fill"
      aria-label={t('login.Login', { postProcess: [] })}
      disabled={!!signinModeDisabled}
      disabledMessage={
        typeof signinModeDisabled === 'object'
          ? signinModeDisabled.reason
          : undefined
      }
    >
      <BAISegmentedControlItem value="SESSION" label={t('login.SessionMode')} />
      <BAISegmentedControlItem value="API" label={t('login.APIMode')} />
    </BAISegmentedControl>
  );
};

export default LoginModeSegmentedControl;
