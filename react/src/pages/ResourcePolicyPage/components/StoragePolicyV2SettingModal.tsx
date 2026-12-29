/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  CreateStoragePolicyInput,
  StoragePolicyV2SettingModalCreateMutation,
  StorageVolumePermission,
} from '../../../__generated__/StoragePolicyV2SettingModalCreateMutation.graphql';
import { StoragePolicyV2SettingModalFragment$key } from '../../../__generated__/StoragePolicyV2SettingModalFragment.graphql';
import {
  StoragePolicyV2SettingModalModifyMutation,
  UpdateStoragePolicyInput,
} from '../../../__generated__/StoragePolicyV2SettingModalModifyMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, FormInstance } from '../../../form-engine';
import { PERMISSION_DISPLAY_MAP } from '../../../helper/storageHostPermission';
import FormItemWithUnlimited from './FormItemWithUnlimited';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAINumberInput,
  BAISelect,
  BAITextInput,
  buildUpdateInput,
  SIGNED_32BIT_MAX_INT,
  GBToBytes,
  bytesToGB,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// The kebab key of each permission names its label in `PERMISSION_DISPLAY_MAP`.
const PERMISSION_LABEL_KEYS: Record<
  Exclude<StorageVolumePermission, '%future added value'>,
  string
> = {
  CREATE: PERMISSION_DISPLAY_MAP['create-vfolder'].labelKey,
  MODIFY: PERMISSION_DISPLAY_MAP['modify-vfolder'].labelKey,
  DELETE: PERMISSION_DISPLAY_MAP['delete-vfolder'].labelKey,
  MOUNT_IN_SESSION: PERMISSION_DISPLAY_MAP['mount-in-session'].labelKey,
  UPLOAD_FILE: PERMISSION_DISPLAY_MAP['upload-file'].labelKey,
  DOWNLOAD_FILE: PERMISSION_DISPLAY_MAP['download-file'].labelKey,
  INVITE_OTHERS: PERMISSION_DISPLAY_MAP['invite-others'].labelKey,
  SET_USER_PERM:
    PERMISSION_DISPLAY_MAP['set-user-specific-permission'].labelKey,
};

const ALL_PERMISSIONS = _.keys(PERMISSION_LABEL_KEYS) as Array<
  keyof typeof PERMISSION_LABEL_KEYS
>;

interface StoragePolicyV2SettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  storagePolicyFrgmt: StoragePolicyV2SettingModalFragment$key | null;
  onOk: () => void;
  onCancel: () => void;
}

const StoragePolicyV2SettingModal: React.FC<
  StoragePolicyV2SettingModalProps
> = ({ storagePolicyFrgmt = null, onOk, onCancel, ...baiModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const { message } = App.useApp();

  const formRef = useRef<FormInstance>(null);

  const storagePolicy = useFragment(
    graphql`
      fragment StoragePolicyV2SettingModalFragment on StoragePolicy {
        id
        entityId
        name
        maxVfolderCount
        maxQuotaScopeSize
        permissions
      }
    `,
    storagePolicyFrgmt,
  );

  const [commitCreateStoragePolicy, isInFlightCommitCreateStoragePolicy] =
    useMutation<StoragePolicyV2SettingModalCreateMutation>(graphql`
      mutation StoragePolicyV2SettingModalCreateMutation(
        $input: CreateStoragePolicyInput!
      ) {
        adminCreateStoragePolicy(input: $input) {
          id
        }
      }
    `);

  const [commitModifyStoragePolicy, isInFlightCommitModifyStoragePolicy] =
    useMutation<StoragePolicyV2SettingModalModifyMutation>(graphql`
      mutation StoragePolicyV2SettingModalModifyMutation(
        $id: UUID!
        $input: UpdateStoragePolicyInput!
      ) {
        updateStoragePolicy(id: $id, input: $input) {
          id
          name
          createdAt
          maxVfolderCount
          maxQuotaScopeSize
          permissions
        }
      }
    `);

  // `null` is no limit; the form shows the size in GB.
  const initialValues = {
    name: storagePolicy?.name,
    max_vfolder_count: storagePolicy?.maxVfolderCount ?? null,
    max_quota_scope_size: _.isNil(storagePolicy?.maxQuotaScopeSize)
      ? null
      : Number(bytesToGB(storagePolicy.maxQuotaScopeSize)),
    permissions: storagePolicy
      ? [...storagePolicy.permissions]
      : ALL_PERMISSIONS,
  };

  const handleOk = () => {
    return formRef?.current
      ?.validateFields()
      .then((values) => {
        const commonInput = {
          maxVfolderCount: values?.max_vfolder_count ?? null,
          maxQuotaScopeSize: _.isNil(values?.max_quota_scope_size)
            ? null
            : GBToBytes(values.max_quota_scope_size),
          permissions: (values?.permissions ?? []) as StorageVolumePermission[],
        };
        if (!storagePolicy) {
          const input: CreateStoragePolicyInput = {
            name: values?.name,
            ...commonInput,
          };
          commitCreateStoragePolicy({
            variables: { input },
            onCompleted(res, errors) {
              if (!res?.adminCreateStoragePolicy || errors) {
                message.error(
                  errors?.[0]?.message ||
                    t('resourcePolicy.CannotCreateStoragePolicy'),
                );
                onCancel();
              } else {
                message.success(t('resourcePolicy.StoragePolicyCreated'));
                onOk();
              }
            },
            onError(error) {
              message.error(
                getErrorMessage(
                  error,
                  t('resourcePolicy.CannotCreateStoragePolicy'),
                ),
              );
            },
          });
        } else {
          // Only the fields the form changed go to the server.
          const changed = buildUpdateInput(initialValues, values);
          const input: UpdateStoragePolicyInput = _.pickBy(
            {
              maxVfolderCount: commonInput.maxVfolderCount,
              maxQuotaScopeSize: commonInput.maxQuotaScopeSize,
              permissions: commonInput.permissions,
            },
            (__, key) =>
              _.has(
                changed,
                {
                  maxVfolderCount: 'max_vfolder_count',
                  maxQuotaScopeSize: 'max_quota_scope_size',
                  permissions: 'permissions',
                }[key] ?? key,
              ),
          );
          if (_.isEmpty(input)) {
            onCancel();
            return;
          }
          commitModifyStoragePolicy({
            variables: { id: storagePolicy.entityId, input },
            onCompleted(_res, errors) {
              if (errors) {
                message.error(
                  errors?.[0]?.message ||
                    t('resourcePolicy.CannotUpdateStoragePolicy'),
                );
                onCancel();
              } else {
                message.success(t('resourcePolicy.StoragePolicyUpdated'));
                onOk();
              }
            },
            onError(error) {
              message.error(
                getErrorMessage(
                  error,
                  t('resourcePolicy.CannotUpdateStoragePolicy'),
                ),
              );
            },
          });
        }
      })
      .catch(() => {});
  };

  return (
    <BAIModal
      title={
        storagePolicy === null
          ? t('resourcePolicy.CreateStoragePolicy')
          : t('resourcePolicy.UpdateStoragePolicy')
      }
      okText={storagePolicy === null ? t('button.Create') : t('button.Save')}
      onOk={handleOk}
      onCancel={() => onCancel()}
      confirmLoading={
        isInFlightCommitCreateStoragePolicy ||
        isInFlightCommitModifyStoragePolicy
      }
      {...baiModalProps}
    >
      <Banner
        role="alert"
        title={t('storageHost.BeCarefulToSetUserResourcePolicy')}
        status="warning"
        style={{ marginBottom: token('--spacing-5') }}
      />
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={initialValues}
        preserve={false}
      >
        <BAIFormItem
          label={t('resourcePolicy.Name')}
          name="name"
          required
          rules={[
            {
              required: true,
              message: t('data.explorer.ValueRequired'),
            },
            {
              max: 256,
            },
          ]}
        >
          <BAITextInput
            aria-label={t('resourcePolicy.Name')}
            disabled={!!storagePolicy}
          />
        </BAIFormItem>
        <BAIFlex
          direction="column"
          align="stretch"
          gap={'md'}
          style={{ marginBottom: token('--spacing-5') }}
        >
          <FormItemWithUnlimited
            name={'max_vfolder_count'}
            unlimitedValue={null}
            label={t('resourcePolicy.MaxFolderCount')}
            style={{ width: '100%', margin: 0 }}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('resourcePolicy.MaxFolderCount')}
              min={0}
              max={SIGNED_32BIT_MAX_INT}
            />
          </FormItemWithUnlimited>
          <FormItemWithUnlimited
            name={'max_quota_scope_size'}
            unlimitedValue={null}
            label={t('storageHost.MaxFolderSize')}
            style={{ width: '100%', margin: 0 }}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('storageHost.MaxFolderSize')}
              min={0}
              // Maximum safe integer divided by 10^9 to prevent overflow when converting GB to bytes
              max={Math.floor(Number.MAX_SAFE_INTEGER / Math.pow(10, 9))}
              units="GB"
            />
          </FormItemWithUnlimited>
        </BAIFlex>
        <BAIFormItem
          name="permissions"
          label={t('resourcePolicy.StoragePermissions')}
        >
          <BAISelect
            mode="multiple"
            showSearch={false}
            aria-label={t('resourcePolicy.StoragePermissions')}
            options={_.map(PERMISSION_LABEL_KEYS, (labelKey, value) => ({
              label: t(labelKey),
              value,
            }))}
          />
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default StoragePolicyV2SettingModal;
