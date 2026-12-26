/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppConfigReadIssue } from '../helper/appConfigMigrations';
import { useCurrentDomainValue, useSuspendedBackendaiClient } from '../hooks';
import { readableAppConfigState } from '../hooks/useAppConfig';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useBAILogger } from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Tells the user, once per page load, which saved settings this WebUI could not
 * convert (defaults show) or will not overwrite (a newer WebUI saved them).
 */
const AppConfigReadIssueNotifier: React.FC = () => {
  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const baiClient = useSuspendedBackendaiClient();
  const domainName = useCurrentDomainValue();
  const { upsertNotification, clearNotification } = useSetBAINotification();
  const { issues } = useAtomValue(readableAppConfigState);

  // Only a superadmin has the pages that save the domain and public documents.
  const shownIssues = issues.filter(
    ({ configName, path }) =>
      configName === 'userConfig' ||
      (!!baiClient?.is_superadmin &&
        (configName === 'domainConfig' || path[0] === domainName)),
  );
  const namesOf = (status: AppConfigReadIssue['status']) =>
    shownIssues
      .filter((issue) => issue.status === status)
      .map(({ configName, path }) => [configName, ...path].join('.'))
      .join(', ');
  const failedNames = namesOf('failed');
  const newerNames = namesOf('newer');

  const syncFailed = useEffectEvent(() => {
    if (!failedNames) {
      clearNotification('appConfigConversionFailed');
      return;
    }
    shownIssues.forEach(({ status, configName, path, error }) => {
      if (status === 'failed') {
        logger.error(
          `App config ${[configName, ...path].join('.')} could not be converted`,
          error,
        );
      }
    });
    upsertNotification({
      key: 'appConfigConversionFailed',
      type: 'warning',
      title: t('appConfig.ConversionFailed'),
      description: t('appConfig.ConversionFailedDesc', { names: failedNames }),
      open: true,
      duration: 0,
    });
  });
  useEffect(() => {
    syncFailed();
  }, [failedNames]);

  const syncNewer = useEffectEvent(() => {
    if (!newerNames) {
      clearNotification('appConfigSavedByNewerVersion');
      return;
    }
    upsertNotification({
      key: 'appConfigSavedByNewerVersion',
      type: 'warning',
      title: t('appConfig.SavedByNewerVersion'),
      description: t('appConfig.SavedByNewerVersionDesc', {
        names: newerNames,
      }),
      open: true,
      duration: 0,
    });
  });
  useEffect(() => {
    syncNewer();
  }, [newerNames]);

  return null;
};

export default AppConfigReadIssueNotifier;
