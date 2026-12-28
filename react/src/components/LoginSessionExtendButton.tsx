/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useLoginSessionExpiration } from '../hooks/useLoginSessionExpiration';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIFlex, BAIIntervalView, useBAIBreakpoint } from 'backend.ai-ui';
import { default as dayjs } from 'dayjs';
import { Clock, Repeat2Icon } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface LoginSessionExtendButtonProps {
  'data-testid'?: string;
  /** Narrow header: the remaining time becomes the extend button's label. */
  isCompact?: boolean;
}

const LoginSessionExtendButton: React.FC<LoginSessionExtendButtonProps> = ({
  isCompact,
  ...props
}) => {
  const { t } = useTranslation();
  const { expiresAt, isExpired, isExtending, extend } =
    useLoginSessionExpiration();

  // ADR 0020 R3: `useBAIBreakpoint()`, not Astryx `useMediaQuery` (which
  // reports `false` on first render).
  const gridBreakpoint = useBAIBreakpoint();

  if (isExpired) {
    const error = new Error('Login session expired');
    error.name = 'AuthorizationError';
    throw error;
  }
  // The server cannot extend a session, so there is nothing to show.
  if (expiresAt === null) return null;

  const getRemainingText = () => {
    const diff = dayjs(expiresAt).diff(dayjs(), 'seconds');
    const duration = dayjs.duration(Math.max(0, diff), 'seconds');
    const days = Math.floor(duration.asDays());
    return gridBreakpoint.xl
      ? `${days ? `${days} d ` : ''}${duration.format('HH:mm:ss')}`
      : days
        ? `${days} d`
        : duration.format('HH:mm:ss');
  };

  if (isCompact) {
    return (
      <BAIIntervalView
        callback={getRemainingText}
        triggerKey={String(expiresAt)}
        delay={100}
        render={(text) => (
          <Button
            data-testid={props['data-testid']}
            variant="primary"
            size="sm"
            icon={<Repeat2Icon size="1em" />}
            label={t('general.ExtendLoginSession')}
            tooltip={t('general.ExtendLoginSession')}
            isLoading={isExtending}
            onClick={extend}
          >
            {text}
          </Button>
        )}
      />
    );
  }

  return (
    <BAIFlex direction="row" gap="xs">
      <BAIIntervalView
        callback={getRemainingText}
        triggerKey={String(expiresAt)}
        delay={100}
        render={(text) => {
          return (
            <Tooltip content={t('general.RemainingLoginSessionTime')}>
              <BAIFlex gap={'xxs'}>
                <Clock size="1em" />
                {text}
              </BAIFlex>
            </Tooltip>
          );
        }}
      />
      {/* PILOT-DECISION: antd `Tooltip` + icon-only `Button type="primary"`
          → Astryx `IconButton variant="primary"` with its own `tooltip`
          (MAPPING §3.3 / §4). The `ConfigProvider` `colorPrimaryHover`
          "hack to change the primary hover color for header" is DROPPED —
          Astryx has no per-instance colour escape hatch (P5/P11), and a
          wrapper that existed only to re-theme antd has nowhere to land.
          Astryx also forbids wrapping a disabled control in a Tooltip
          (P18), which `IconButton`'s own `tooltip` prop sidesteps. */}
      <IconButton
        variant="primary"
        tooltip={t('general.ExtendLoginSession')}
        label={t('general.ExtendLoginSession')}
        isLoading={isExtending}
        onClick={extend}
        icon={<Repeat2Icon size="1em" />}
      />
    </BAIFlex>
  );
};

export default LoginSessionExtendButton;
