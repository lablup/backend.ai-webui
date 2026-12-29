/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  isLoginSessionExpiredState,
  isRequestSessionExpiredState,
} from '../helper/loginSessionExpired';
import { useSuspenseTanQuery } from '../hooks/reactQueryAlias';
import { useBaiSignedRequestWithPromise } from '../hooks/useBaiSignedRequestWithPromise';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAIIntervalView,
  useBAIBreakpoint,
  useUpdatableState,
} from 'backend.ai-ui';
import { default as dayjs } from 'dayjs';
import { useAtom, useAtomValue, useStore } from 'jotai';
import { Clock, Repeat2Icon } from 'lucide-react';
import React, { useTransition } from 'react';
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
  const baiRequestWithPromise = useBaiSignedRequestWithPromise();
  const [isPending, startTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useUpdatableState('first');

  // ADR 0020 R3: `useBAIBreakpoint()`, not Astryx `useMediaQuery` (which
  // reports `false` on first render).
  const gridBreakpoint = useBAIBreakpoint();

  const [isLoginSessionExpired, setIsLoginSessionExpired] = useAtom(
    isLoginSessionExpiredState,
  );
  const isRequestSessionExpired = useAtomValue(isRequestSessionExpiredState);
  const store = useStore();

  const { data } = useSuspenseTanQuery<{
    expires: string;
  }>({
    queryKey: ['TimeContainerExpires', fetchKey],
    queryFn: async () => {
      try {
        return await baiRequestWithPromise({
          method: 'POST',
          url: `/server/extend-login-session`,
        });
      } catch (error) {
        // The notice covers an expired session; throwing would replace the screen.
        if (store.get(isRequestSessionExpiredState)) {
          return { expires: dayjs().toISOString() };
        }
        throw error;
      }
    },
    staleTime: 1000,
  });

  if (isLoginSessionExpired && !isRequestSessionExpired) {
    const error = new Error('Login session expired');
    error.name = 'AuthorizationError';
    throw error;
  }

  const getRemainingText = () => {
    const diff = dayjs(data?.expires).diff(dayjs(), 'seconds');
    const duration = dayjs.duration(Math.max(0, diff), 'seconds');
    const days = Math.floor(duration.asDays());
    const isExpired = duration.asMilliseconds() <= 0;
    setIsLoginSessionExpired(isExpired);
    return gridBreakpoint.xl
      ? `${days ? `${days} d ` : ''}${duration.format('HH:mm:ss')}`
      : days
        ? `${days} d`
        : duration.format('HH:mm:ss');
  };
  const extend = () => startTransition(() => updateFetchKey());

  if (isCompact) {
    return (
      <BAIIntervalView
        callback={getRemainingText}
        delay={isLoginSessionExpired ? null : 100}
        render={(text) => (
          <Button
            data-testid={props['data-testid']}
            variant="primary"
            size="sm"
            icon={<Repeat2Icon size="1em" />}
            label={t('general.ExtendLoginSession')}
            tooltip={t('general.ExtendLoginSession')}
            isLoading={isPending}
            isDisabled={isLoginSessionExpired}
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
        delay={isLoginSessionExpired ? null : 100}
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
        isLoading={isPending}
        onClick={extend}
        icon={<Repeat2Icon size="1em" />}
        isDisabled={isLoginSessionExpired}
      />
    </BAIFlex>
  );
};

export default LoginSessionExtendButton;
