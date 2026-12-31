/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import AppAddressShareForm from './AppAddressShareForm';
import AppAddressShareList from './AppAddressShareList';
import {
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAISkeleton,
  BAIText,
  useFetchKey,
} from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

interface AppAddressShareModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'footer' | 'onCancel'
> {
  ingressId: string;
  /** The app, for a reader. */
  appLabel: string;
  /** The project the app is in; `undefined` when it cannot be read. */
  projectId?: string;
  canReadShares: boolean;
  canWithdrawShares: boolean;
  onRequestClose: () => void;
}

const AppAddressShareModal: React.FC<AppAddressShareModalProps> = ({
  ingressId,
  appLabel,
  projectId,
  canReadShares,
  canWithdrawShares,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.ShareApp')}
      maskClosable={false}
      footer={
        <BAIButton onClick={onRequestClose}>{t('button.Close')}</BAIButton>
      }
      onCancel={onRequestClose}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIFlex direction="column" align="start" gap="xxs">
          <BAIText strong>{t('appAddress.App')}</BAIText>
          <BAIText>{appLabel}</BAIText>
          <BAIText type="secondary" size="sm">
            {t('appAddress.ShareScope')}
          </BAIText>
        </BAIFlex>
        {/* A failed user search stays here: the list stays usable. */}
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            <AppAddressShareForm
              ingressId={ingressId}
              projectId={projectId}
              onShared={updateFetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
        {/* A refused read answers `data: null`, so it is not asked for. */}
        {canReadShares ? (
          // A failed read stays here: the invite fields stay usable.
          <BAIErrorBoundary resetKeys={[fetchKey]}>
            <Suspense fallback={<BAISkeleton />}>
              <AppAddressShareList
                ingressId={ingressId}
                canWithdraw={canWithdrawShares}
                fetchKey={fetchKey}
                onChanged={updateFetchKey}
              />
            </Suspense>
          </BAIErrorBoundary>
        ) : (
          <BAIAlert
            type="warning"
            showIcon
            title={t('appAddress.ShareListDenied')}
          />
        )}
      </BAIFlex>
    </BAIModal>
  );
};

export default AppAddressShareModal;
