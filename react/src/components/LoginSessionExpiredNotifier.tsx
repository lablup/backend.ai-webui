/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isRequestSessionExpiredState } from '../helper/loginSessionExpired';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useSetAtom } from 'jotai';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

/** Turns the client's expiry report into the state and one notice (ADR 0075). */
const LoginSessionExpiredNotifier = () => {
  'use memo';
  const { t } = useTranslation();
  const setIsRequestSessionExpired = useSetAtom(isRequestSessionExpiredState);
  const { upsertNotification } = useSetBAINotification();

  const handleSessionExpired = useEffectEvent(() => {
    setIsRequestSessionExpired(true);
    upsertNotification({
      key: 'login-session-expired',
      open: true,
      type: 'error',
      title: t('errorBoundary.ExpiredLoginSessionTitle'),
      duration: 0,
      isClosable: false,
      toText: t('errorBoundary.ExpiredLoginSessionReLogin'),
      onAction: () => {
        if (globalThis.isElectron) {
          globalThis.location.href = globalThis.electronInitialHref;
        } else {
          globalThis.location.reload();
        }
      },
    });
  });

  useEffect(() => {
    document.addEventListener(
      'backend-ai-login-session-expired',
      handleSessionExpired,
    );
    return () => {
      document.removeEventListener(
        'backend-ai-login-session-expired',
        handleSessionExpired,
      );
    };
  }, []);

  return null;
};

export default LoginSessionExpiredNotifier;
