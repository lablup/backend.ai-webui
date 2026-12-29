/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageGroupAssignmentModalOptionsQuery } from '../../../__generated__/StorageGroupAssignmentModalOptionsQuery.graphql';
import { App } from '../../../app-shim';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIModal,
  BAISelect,
  BAISkeleton,
  type BAIModalProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** One domain or project whose assignment for the storage group is edited. */
export interface StorageGroupAssignmentTarget {
  id: string;
  name: string;
  policyId?: string | null;
  profileId?: string | null;
}

interface Props extends Omit<
  BAIModalProps,
  'onOk' | 'okText' | 'cancelText' | 'onCancel'
> {
  /**
   * One target prefills its current policy and profile; many targets start
   * empty and overwrite every target.
   */
  targets: StorageGroupAssignmentTarget[];
  onRequestClose: () => void;
  onSave: (
    policyId: string | null,
    profileId: string | null,
  ) => Promise<{ ok: boolean; msg?: string | null }>;
}

const AssignmentFields: React.FC<{
  policyId: string | null;
  profileId: string | null;
  onChangePolicy: (value: string | null) => void;
  onChangeProfile: (value: string | null) => void;
}> = ({ policyId, profileId, onChangePolicy, onChangeProfile }) => {
  'use memo';
  const { t } = useTranslation();
  const { adminStoragePolicies, adminStorageProfiles } =
    useLazyLoadQuery<StorageGroupAssignmentModalOptionsQuery>(
      graphql`
        query StorageGroupAssignmentModalOptionsQuery {
          adminStoragePolicies(limit: 100, orderBy: [{ name: ASC }]) {
            items {
              entityId
              name
            }
          }
          adminStorageProfiles(limit: 100, orderBy: [{ name: ASC }]) {
            items {
              entityId
              name
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network' },
    );

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap="xxs">
        <Text type="label">{t('storageHost.StoragePolicy')}</Text>
        <BAISelect
          label={t('storageHost.StoragePolicy')}
          isLabelHidden
          showSearch
          allowClear
          value={policyId ?? undefined}
          onChange={(value) => onChangePolicy(value ?? null)}
          options={_.map(adminStoragePolicies?.items, (policy) => ({
            value: policy.entityId,
            label: policy.name,
          }))}
        />
      </BAIFlex>
      <BAIFlex direction="column" align="stretch" gap="xxs">
        <Text type="label">{t('storageHost.StorageProfile')}</Text>
        <BAISelect
          label={t('storageHost.StorageProfile')}
          isLabelHidden
          showSearch
          allowClear
          value={profileId ?? undefined}
          onChange={(value) => onChangeProfile(value ?? null)}
          options={_.map(adminStorageProfiles?.items, (profile) => ({
            value: profile.entityId,
            label: profile.name,
          }))}
        />
      </BAIFlex>
    </>
  );
};

const StorageGroupAssignmentModal: React.FC<Props> = ({
  targets,
  onRequestClose,
  onSave,
  open,
  title,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message, modal } = App.useApp();

  const initial = () => ({
    policyId: targets.length === 1 ? (targets[0].policyId ?? null) : null,
    profileId: targets.length === 1 ? (targets[0].profileId ?? null) : null,
  });
  const [policyId, setPolicyId] = useState<string | null>(initial().policyId);
  const [profileId, setProfileId] = useState<string | null>(
    initial().profileId,
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Tracks `open` so a new `targets` identity does not reset the form while open.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setPolicyId(initial().policyId);
      setProfileId(initial().profileId);
    }
  }

  const handleOk = async (): Promise<void> => {
    if (!policyId && !profileId) {
      const confirmed = await new Promise<boolean>((resolve) => {
        modal.confirm({
          title: t('storageHost.permission.ConfirmUnassign'),
          okText: t('storageHost.permission.Update'),
          okButtonProps: { danger: true },
          onOk: () => resolve(true),
          onCancel: () => resolve(false),
        });
      });
      if (!confirmed) return;
    }
    setIsSaving(true);
    try {
      const result = await onSave(policyId, profileId).catch((err: Error) => ({
        ok: false,
        msg: getErrorMessage(err, t('storageHost.permission.SaveFailed')),
      }));
      if (result.ok) {
        message.success(result.msg || t('storageHost.permission.SaveSuccess'));
        onRequestClose();
      } else {
        message.error(result.msg || t('storageHost.permission.SaveFailed'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BAIModal
      {...baiModalProps}
      title={
        title ??
        `${t('storageHost.permission.EditAssignmentAction')} (${targets[0]?.name ?? ''})`
      }
      open={open}
      okText={t('storageHost.permission.Update')}
      confirmLoading={isSaving}
      onOk={handleOk}
      onCancel={onRequestClose}
      width={400}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <Suspense fallback={<BAISkeleton />}>
          <AssignmentFields
            policyId={policyId}
            profileId={profileId}
            onChangePolicy={setPolicyId}
            onChangeProfile={setProfileId}
          />
        </Suspense>
      </BAIFlex>
    </BAIModal>
  );
};

export default StorageGroupAssignmentModal;
