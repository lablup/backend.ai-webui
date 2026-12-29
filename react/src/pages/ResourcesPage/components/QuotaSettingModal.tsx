/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { QuotaSettingModalPoliciesQuery } from '../../../__generated__/QuotaSettingModalPoliciesQuery.graphql';
import { QuotaSettingModalProjectMutation } from '../../../__generated__/QuotaSettingModalProjectMutation.graphql';
import { QuotaSettingModalUserMutation } from '../../../__generated__/QuotaSettingModalUserMutation.graphql';
import { message } from '../../../app-shim';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAISkeleton,
  BAIText,
  useBAILogger,
  formatNumber,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

interface Props extends Omit<BAIModalProps, 'onOk' | 'onCancel'> {
  scopeType: 'user' | 'project';
  /** `entityId` of the user or project whose storage policy changes. */
  scopeEntityId?: string;
  scopeName?: string;
  currentPolicyId?: string;
  onRequestClose: () => void;
  onUpdated?: () => void;
}

const PolicySelect: React.FC<{
  value?: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const { adminStoragePolicies } =
    useLazyLoadQuery<QuotaSettingModalPoliciesQuery>(
      graphql`
        query QuotaSettingModalPoliciesQuery {
          adminStoragePolicies(limit: 100, orderBy: [{ name: ASC }]) {
            items {
              entityId
              name
              maxQuotaScopeSize
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network' },
    );

  return (
    <BAISelect
      label={t('storageHost.StoragePolicy')}
      isLabelHidden
      showSearch
      value={value}
      onChange={onChange}
      options={_.map(adminStoragePolicies?.items, (policy) => ({
        value: policy.entityId,
        label: policy.name,
        description: `${t('storageHost.MaxQuotaScopeSize')}: ${
          policy.maxQuotaScopeSize == null
            ? '-'
            : `${formatNumber(policy.maxQuotaScopeSize / 10 ** 9)} GB`
        }`,
      }))}
    />
  );
};

const QuotaSettingModal: React.FC<Props> = ({
  scopeType,
  scopeEntityId,
  scopeName,
  currentPolicyId,
  onRequestClose,
  onUpdated,
  ...baiModalProps
}) => {
  'use memo';
  const { logger } = useBAILogger();
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const [pickedPolicyId, setPickedPolicyId] = useState<string | undefined>(
    currentPolicyId,
  );

  const [commitUser, isInFlightUser] =
    useMutation<QuotaSettingModalUserMutation>(graphql`
      mutation QuotaSettingModalUserMutation($id: UUID!, $policyId: UUID!) {
        updateUser(id: $id, input: { storagePolicyId: $policyId }) {
          id
          storagePolicy {
            entityId
            name
            maxQuotaScopeSize
            maxVfolderCount
          }
        }
      }
    `);
  const [commitProject, isInFlightProject] =
    useMutation<QuotaSettingModalProjectMutation>(graphql`
      mutation QuotaSettingModalProjectMutation($id: UUID!, $policyId: UUID!) {
        updateProject(id: $id, input: { storagePolicyId: $policyId }) {
          id
          storagePolicy {
            entityId
            name
            maxQuotaScopeSize
            maxVfolderCount
          }
        }
      }
    `);

  const _onOk = () => {
    if (!scopeEntityId || !pickedPolicyId) return;
    const handlers = {
      onCompleted: () => {
        onUpdated?.();
        onRequestClose();
      },
      onError: (error: Error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
    };
    const variables = { id: scopeEntityId, policyId: pickedPolicyId };
    if (scopeType === 'project') {
      commitProject({ variables, ...handlers });
    } else {
      commitUser({ variables, ...handlers });
    }
  };

  return (
    <BAIModal
      {...baiModalProps}
      onOk={_onOk}
      okButtonProps={{
        disabled: !pickedPolicyId || pickedPolicyId === currentPolicyId,
      }}
      confirmLoading={isInFlightUser || isInFlightProject}
      onCancel={onRequestClose}
      title={t('storageHost.quotaSettings.QuotaSettings')}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIText>{scopeName}</BAIText>
        <Suspense fallback={<BAISkeleton />}>
          <PolicySelect value={pickedPolicyId} onChange={setPickedPolicyId} />
        </Suspense>
      </BAIFlex>
    </BAIModal>
  );
};

export default QuotaSettingModal;
