/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { userSettingsSaveFailedState } from '../helper/accountUserSettingsSync';
import { useSuspendedBackendaiClient } from '../hooks';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useAtomValue } from 'jotai';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

const NOTIFICATION_KEY = 'userSettingsSaveFailed';

/**
 * Tells the user, once per page session, that account settings could not be
 * saved; a superadmin gets a link to the diagnostics page.
 */
const UserSettingsSaveFailureNotifier: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { upsertNotification } = useSetBAINotification();
  const hasFailed = useAtomValue(userSettingsSaveFailedState);

  const notify = useEffectEvent(() => {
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
    if (hasFailed) notify();
  }, [hasFailed]);

  return null;
};

export default UserSettingsSaveFailureNotifier;
