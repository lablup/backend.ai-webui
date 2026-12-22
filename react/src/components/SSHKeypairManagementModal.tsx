/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import SSHKeyList from './SSHKeyList';
import { BAIModal, BAIModalProps, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';

interface SSHKeypairManagementModalProps extends BAIModalProps {
  onRequestClose: (success?: boolean) => void;
}

const SSHKeypairManagementModal: React.FC<SSHKeypairManagementModalProps> = ({
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, setFetchKey] = useState(0);
  const [changed, setChanged] = useState(false);
  const [isRefetching, startRefetchTransition] = useTransition();

  return (
    <BAIModal
      title={t('userSettings.SSHKeypairManagement')}
      footer={null}
      onCancel={() => onRequestClose(changed)}
      {...modalProps}
    >
      {modalProps.open ? (
        <Suspense fallback={<BAISkeleton />}>
          <SSHKeyList
            fetchKey={fetchKey}
            isRefetching={isRefetching}
            onChanged={() => {
              setChanged(true);
              startRefetchTransition(() => {
                setFetchKey((key) => key + 1);
              });
            }}
          />
        </Suspense>
      ) : null}
    </BAIModal>
  );
};

export default SSHKeypairManagementModal;
