/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerRegistryServerModalCreateMutation } from '../__generated__/ContainerRegistryServerModalCreateMutation.graphql';
import { ContainerRegistryServerModalFragment$key } from '../__generated__/ContainerRegistryServerModalFragment.graphql';
import { ContainerRegistryServerModalTypesQuery } from '../__generated__/ContainerRegistryServerModalTypesQuery.graphql';
import { ContainerRegistryServerModalUpdateMutation } from '../__generated__/ContainerRegistryServerModalUpdateMutation.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import BAIFormItem from './BAIFormItem';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICheckboxInput,
  BAICodeEditor,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAITextInput,
  buildUpdateInput,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

type ServerFormInput = {
  registryName: string;
  url: string;
  type: string;
  sslVerify: boolean;
  /** The server settings as a JSON string; empty for `{}`. */
  settings?: string;
};

export type ContainerRegistryServerModalResult = {
  entityId: string;
  registryName: string;
  url: string;
  type: string;
};

interface ContainerRegistryServerModalProps extends Omit<
  BAIModalProps,
  'onOk'
> {
  onOk: (
    type: 'create' | 'modify',
    server?: ContainerRegistryServerModalResult,
  ) => void;
  /** The server to edit. Left out, the modal creates one. */
  serverFrgmt?: ContainerRegistryServerModalFragment$key | null;
  /** Create mode only; ignored when `serverFrgmt` is given. */
  initialValues?: Partial<
    Pick<ServerFormInput, 'registryName' | 'url' | 'type'>
  >;
}

const toSettingsText = (settings: unknown) =>
  _.isEmpty(settings) ? '' : JSON.stringify(settings, null, 2);

/**
 * Creates or edits a container registry server: its name, URL, SSL check and
 * the settings of its type. A change of the URL, the SSL check or the settings
 * applies to every namespace of the server, which the edit form says.
 */
const ContainerRegistryServerModal: React.FC<
  ContainerRegistryServerModalProps
> = ({ serverFrgmt = null, onOk, initialValues, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<ServerFormInput>>(null);
  const [isSaving, setIsSaving] = useState(false);

  const server = useFragment(
    graphql`
      fragment ContainerRegistryServerModalFragment on ContainerRegistry {
        entityId
        registryName
        url
        type
        sslVerify
        settings
        namespaces(orderBy: [{ namespace: ASC }], limit: 1) {
          totalCount
        }
      }
    `,
    serverFrgmt,
  );

  const { containerRegistryTypes } =
    useLazyLoadQuery<ContainerRegistryServerModalTypesQuery>(
      graphql`
        query ContainerRegistryServerModalTypesQuery {
          containerRegistryTypes {
            name
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    );

  const commitCreate =
    useMutationWithPromise<ContainerRegistryServerModalCreateMutation>(graphql`
      mutation ContainerRegistryServerModalCreateMutation(
        $input: CreateContainerRegistryInput!
      ) {
        adminCreateContainerRegistry(input: $input) {
          id
          entityId
          registryName
          url
          type
        }
      }
    `);

  const commitUpdate =
    useMutationWithPromise<ContainerRegistryServerModalUpdateMutation>(graphql`
      mutation ContainerRegistryServerModalUpdateMutation(
        $id: UUID!
        $input: UpdateContainerRegistryInput!
      ) {
        updateContainerRegistry(id: $id, input: $input) {
          id
          entityId
          registryName
          url
          type
          sslVerify
          settings
        }
      }
    `);

  const handleSave = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const settings = _.isEmpty(values.settings)
      ? {}
      : JSON.parse(values.settings ?? '{}');
    setIsSaving(true);
    try {
      if (server) {
        const input = buildUpdateInput(
          {
            registryName: server.registryName,
            url: server.url,
            sslVerify: server.sslVerify,
            settings: server.settings,
          },
          {
            registryName: values.registryName,
            url: values.url,
            sslVerify: values.sslVerify,
            settings,
          },
        );
        const result = _.isEmpty(input)
          ? undefined
          : (await commitUpdate({ id: server.entityId, input }))
              .updateContainerRegistry;
        onOk('modify', result ?? server);
      } else {
        const result = (
          await commitCreate({
            input: {
              registryName: values.registryName,
              url: values.url,
              type: values.type,
              sslVerify: values.sslVerify,
              settings,
            },
          })
        ).adminCreateContainerRegistry;
        onOk('create', result);
      }
    } catch (error) {
      message.error(getErrorMessage(error, t('dialog.ErrorOccurred')));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BAIModal
      title={server ? t('registry.ModifyServer') : t('registry.AddServer')}
      okText={server ? t('button.Save') : t('button.Add')}
      confirmLoading={isSaving}
      onOk={handleSave}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        {server ? (
          <Banner
            role="status"
            status="info"
            title={t('registry.ServerAppliesToNamespaces', {
              count: server.namespaces.totalCount,
            })}
          />
        ) : null}
        <Form
          ref={formRef}
          layout="vertical"
          initialValues={
            server
              ? {
                  registryName: server.registryName,
                  url: server.url,
                  type: server.type,
                  sslVerify: server.sslVerify,
                  settings: toSettingsText(server.settings),
                }
              : { sslVerify: true, ...initialValues }
          }
          preserve={false}
        >
          <BAIFormItem
            label={t('registry.RegistryName')}
            name="registryName"
            required
            rules={[
              {
                required: true,
                message: t('registry.DescRegistryNameIsEmpty'),
                pattern: new RegExp('^.+$'),
              },
              {
                type: 'string',
                max: 255,
                message: t('maxLength.255chars'),
              },
            ]}
          >
            <BAITextInput aria-label={t('registry.RegistryName')} />
          </BAIFormItem>
          <BAIFormItem
            name="url"
            label={t('registry.RegistryURL')}
            required
            rules={[
              {
                required: true,
              },
              {
                validator: (_rule, value) => {
                  if (value) {
                    if (
                      !value.startsWith('http://') &&
                      !value.startsWith('https://')
                    )
                      return Promise.reject(t('registry.DescURLStartString'));
                    try {
                      new URL(value);
                    } catch {
                      return Promise.reject(t('registry.DescURLFormat'));
                    }
                  }
                  return Promise.resolve();
                },
              },
              {
                type: 'string',
                max: 512,
                message: t('maxLength.512chars'),
              },
            ]}
          >
            <BAITextInput aria-label={t('registry.RegistryURL')} />
          </BAIFormItem>
          <BAIFormItem
            name="type"
            label={t('registry.RegistryType')}
            required
            rules={[
              {
                required: true,
                message: t('registry.PleaseSelectOption'),
              },
            ]}
          >
            <BAISelect
              showSearch={false}
              // The type of a server cannot change once it is created.
              disabled={!!server}
              aria-label={t('registry.RegistryType')}
              options={_.map(containerRegistryTypes, ({ name }) => ({
                value: name,
                label: name,
              }))}
            />
          </BAIFormItem>
          <BAIFormItem name="sslVerify" label={t('registry.SSLVerify')}>
            <BAICheckboxInput>
              {t('registry.SSLVerifyDescription')}
            </BAICheckboxInput>
          </BAIFormItem>
          <BAIFormItem label={t('registry.ExtraInformation')}>
            <BAIFlex
              style={{
                border: `1px solid ${token('--color-border-emphasized')}`,
                borderRadius: token('--radius-inner'),
                overflow: 'hidden',
              }}
            >
              <BAIFormItem
                name="settings"
                noStyle
                rules={[
                  {
                    validator: (_rule, value) => {
                      if (value) {
                        try {
                          const parsed = JSON.parse(value);
                          if (!_.isPlainObject(parsed)) {
                            return Promise.reject(
                              t('registry.DescExtraJsonFormat'),
                            );
                          }
                        } catch {
                          return Promise.reject(
                            t('registry.DescExtraJsonFormat'),
                          );
                        }
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <BAICodeEditor
                  label={t('registry.ExtraInformation')}
                  editable
                  language="json"
                  style={{ width: '100%' }}
                />
              </BAIFormItem>
            </BAIFlex>
          </BAIFormItem>
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default ContainerRegistryServerModal;
