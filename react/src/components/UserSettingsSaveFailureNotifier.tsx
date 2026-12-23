/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { userSettingsSaveFailedState } from '../helper/userSettingsAppConfig';
import { useSuspendedBackendaiClient } from '../hooks';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useAtomValue } from 'jotai';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

const NOTIFICATION_KEY = 'userSettingsSaveFailed';

/**
 * Tells the user, once per sign-in, that account settings could not be
 * saved; a superadmin gets a link to the diagnostics page.
 */
const UserSettingsSaveFailureNotifier: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { upsertNotification, clearNotification } = useSetBAINotification();
  const hasFailed = useAtomValue(userSettingsSaveFailedState);

  const syncNotification = useEffectEvent(() => {
    // A new sign-in resets the state; the previous account's warning goes with it.
    if (!hasFailed) {
      clearNotification(NOTIFICATION_KEY);
      return;
    }
    upsertNotification({
      key: NOTIFICATION_KEY,
      type: 'warning',
      title: t('userSettings.SaveFailed'),
      description: t('userSettings.SaveFailedDesc'),
      ...(baiClient?.is_superadmin
        ? {
            to: '/admin/diagnostics',
            toText: t('diagnostics.ViewDiagnostics'),
          }
        : {}),
      open: true,
      duration: 0,
    });
  });

  useEffect(() => {
    syncNotification();
  }, [hasFailed]);

  return null;
};

export default UserSettingsSaveFailureNotifier;
