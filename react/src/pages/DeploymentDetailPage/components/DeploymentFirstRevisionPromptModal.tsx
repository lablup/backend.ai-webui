/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Text } from '@lablup/ui-common/Text';
import { BAIFlex, BAIModal, type BAIModalProps } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentFirstRevisionPromptModalProps extends Omit<
  BAIModalProps,
  'title' | 'okText' | 'cancelText' | 'onOk' | 'children'
> {
  deploymentName: string;
  onAddRevision: () => void;
}

/** Shown once right after a deployment is created, while it has no revision. */
const DeploymentFirstRevisionPromptModal: React.FC<
  DeploymentFirstRevisionPromptModalProps
> = ({ deploymentName, onAddRevision, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIModal
      width={520}
      {...modalProps}
      title={t('deployment.FirstRevisionPromptTitle')}
      okText={t('deployment.AddRevision')}
      cancelText={t('button.Later')}
      onOk={onAddRevision}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <Text>
          {t('deployment.FirstRevisionPromptCreated', { name: deploymentName })}
        </Text>
        <Text>{t('deployment.FirstRevisionPromptWhatIsRevision')}</Text>
        <Text color="secondary">
          {t('deployment.FirstRevisionPromptAddLater')}
        </Text>
      </BAIFlex>
    </BAIModal>
  );
};

export default DeploymentFirstRevisionPromptModal;
