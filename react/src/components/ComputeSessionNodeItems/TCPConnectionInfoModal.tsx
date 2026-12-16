/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  BAIMetadataListItem,
  BAIMetadataList,
  BAIModal,
  BAIModalProps,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

interface TCPConnectionInfoModalProps extends BAIModalProps {
  appName: string;
  host: string;
  port: number;
}

const TCPConnectionInfoModal: React.FC<TCPConnectionInfoModalProps> = ({
  appName,
  host,
  port,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();

  return (
    <BAIModal
      title={t('session.appLauncher.TCPConnection')}
      footer={null}
      {...modalProps}
    >
      <BAIMetadataList
        columns="single"
        title={t('session.ConnectionInformation')}
      >
        <BAIMetadataListItem label={t('environment.AppName')}>
          {appName}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('session.Host')}>
          {host}
        </BAIMetadataListItem>
        <BAIMetadataListItem label={t('session.Port')}>
          {port}
        </BAIMetadataListItem>
      </BAIMetadataList>
    </BAIModal>
  );
};

export default TCPConnectionInfoModal;
