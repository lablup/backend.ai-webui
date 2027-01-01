/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedAppTemplateConfig } from '../../hooks/useAppTemplate';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { BAIFlex, BAIModal, BAIModalProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface AppLauncherModalProps extends Omit<BAIModalProps, 'children'> {
  /** Names of the HTTP apps of the session. */
  appNames: ReadonlyArray<string>;
  isLaunching: (app: string) => boolean;
  onLaunch: (app: string) => void;
}

const AppLauncherModal: React.FC<AppLauncherModalProps> = ({
  appNames,
  isLaunching,
  onLaunch,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { appTemplate } = useSuspendedAppTemplateConfig();
  const templates = _.flatten(Object.values(appTemplate));

  return (
    <BAIModal
      title={t('session.appLauncher.App')}
      footer={null}
      {...modalProps}
    >
      {appNames.length === 0 ? (
        <EmptyState title={t('session.appLauncher.NoApps')} />
      ) : (
        <BAIFlex gap="sm" wrap="wrap" align="stretch">
          {appNames.map((app) => {
            const template = _.find(templates, { name: app });
            return (
              <Button
                key={app}
                variant="secondary"
                label={template?.title ?? app}
                icon={
                  <img
                    width="18"
                    height="18"
                    alt=""
                    src={template?.src ?? './resources/icons/default_app.svg'}
                  />
                }
                isDisabled={isLaunching(app)}
                onClick={() => onLaunch(app)}
              />
            );
          })}
        </BAIFlex>
      )}
    </BAIModal>
  );
};

export default AppLauncherModal;
