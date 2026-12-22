/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SSHKeyListCreateMutation } from '../__generated__/SSHKeyListCreateMutation.graphql';
import type { SSHKeyListPurgeMutation } from '../__generated__/SSHKeyListPurgeMutation.graphql';
import type { SSHKeyListQuery } from '../__generated__/SSHKeyListQuery.graphql';
import type { SSHKeyListSetDefaultMutation } from '../__generated__/SSHKeyListSetDefaultMutation.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import BAIFormItem from './BAIFormItem';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIPopconfirm,
  BAITable,
  BAITextArea,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type SSHKeyRow = {
  readonly id: string;
  readonly fieldId: string;
  readonly publicKey: string;
  readonly isDefault: boolean;
  readonly createdAt: string;
};

interface SSHKeyListProps {
  fetchKey: number;
  isRefetching: boolean;
  onChanged: () => void;
}

const SSHKeyList: React.FC<SSHKeyListProps> = ({
  fetchKey,
  isRefetching,
  onChanged,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<{ publicKey: string }>>(null);

  const { mySshKeys } = useLazyLoadQuery<SSHKeyListQuery>(
    graphql`
      query SSHKeyListQuery {
        mySshKeys(orderBy: [{ createdAt: ASC }], limit: 100) {
          items {
            id
            fieldId
            publicKey
            isDefault
            createdAt
          }
        }
      }
    `,
    {},
    { fetchKey, fetchPolicy: 'network-only' },
  );

  const commitCreate = useMutationWithPromise<SSHKeyListCreateMutation>(graphql`
    mutation SSHKeyListCreateMutation($input: CreateMySSHKeyInput!) {
      createMySshKey(input: $input) {
        id
        publicKey
        isDefault
      }
    }
  `);
  const commitSetDefault = useMutationWithPromise<SSHKeyListSetDefaultMutation>(
    graphql`
      mutation SSHKeyListSetDefaultMutation(
        $id: UUID!
        $input: UpdateSSHKeyInput!
      ) {
        updateSshKey(id: $id, input: $input) {
          id
          isDefault
        }
      }
    `,
  );
  const commitPurge = useMutationWithPromise<SSHKeyListPurgeMutation>(graphql`
    mutation SSHKeyListPurgeMutation($id: UUID!) {
      purgeSshKey(id: $id) {
        id
      }
    }
  `);

  const [isMutating, setIsMutating] = useState(false);
  const run = async (task: () => Promise<unknown>, successKey: string) => {
    setIsMutating(true);
    try {
      await task();
      message.success(t(successKey));
      onChanged();
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAITable<SSHKeyRow>
        size="small"
        rowKey="id"
        pagination={false}
        loading={isMutating || isRefetching}
        dataSource={[...mySshKeys.items]}
        locale={{ emptyText: t('userSettings.NoExistingSSHKeypair') }}
        columns={[
          {
            key: 'publicKey',
            title: t('userSettings.PublicKey'),
            dataIndex: 'publicKey',
            render: (value: string) => (
              <span title={value}>{_.truncate(value, { length: 48 })}</span>
            ),
          },
          {
            key: 'isDefault',
            title: t('userSettings.DefaultSSHKey'),
            dataIndex: 'isDefault',
            render: (isDefault: boolean) =>
              isDefault ? (
                <Text type="supporting">{t('userSettings.DefaultSSHKey')}</Text>
              ) : null,
          },
          {
            key: 'controls',
            title: t('general.Control'),
            render: (_value: unknown, record: SSHKeyRow) => (
              <BAIFlex gap="xs">
                <Button
                  variant="secondary"
                  label={t('userSettings.SetDefaultSSHKey')}
                  isDisabled={record.isDefault}
                  onClick={() =>
                    run(
                      () =>
                        commitSetDefault({
                          id: record.fieldId,
                          input: { isDefault: true },
                        }),
                      'userSettings.SSHKeyDefaultChanged',
                    )
                  }
                />
                <BAIPopconfirm
                  title={t('dialog.title.LetsDouble-Check')}
                  isDanger
                  onConfirm={() =>
                    run(
                      () => commitPurge({ id: record.fieldId }),
                      'userSettings.SSHKeyDeleted',
                    )
                  }
                >
                  <Button variant="destructive" label={t('button.Delete')} />
                </BAIPopconfirm>
              </BAIFlex>
            ),
          },
        ]}
      />
      <Form ref={formRef} preserve={false} layout="vertical">
        <BAIFormItem
          name="publicKey"
          label={t('userSettings.PublicKey')}
          rules={[{ required: true, message: t('settings.InputRequired') }]}
        >
          <BAITextArea
            aria-label={t('userSettings.PublicKey')}
            placeholder={t('userSettings.PublicKey')}
            rows={4}
          />
        </BAIFormItem>
        <Button
          variant="primary"
          label={t('button.Add')}
          isDisabled={isMutating}
          onClick={() => {
            formRef.current
              ?.validateFields()
              .then((values) =>
                run(
                  () =>
                    commitCreate({ input: { publicKey: values.publicKey } }),
                  'userSettings.SSHKeypairEnterManuallyFinished',
                ).then(() => formRef.current?.resetFields()),
              )
              .catch(() => {});
          }}
        />
      </Form>
    </BAIFlex>
  );
};

export default SSHKeyList;
