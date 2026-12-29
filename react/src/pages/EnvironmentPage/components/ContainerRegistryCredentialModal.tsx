/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerRegistryCredentialModalCreateMutation } from '../../../__generated__/ContainerRegistryCredentialModalCreateMutation.graphql';
import { ContainerRegistryCredentialModalFragment$key } from '../../../__generated__/ContainerRegistryCredentialModalFragment.graphql';
import { ContainerRegistryCredentialModalLinkMutation } from '../../../__generated__/ContainerRegistryCredentialModalLinkMutation.graphql';
import { ContainerRegistryCredentialModalQuery } from '../../../__generated__/ContainerRegistryCredentialModalQuery.graphql';
import { ContainerRegistryCredentialModalUpdateMutation } from '../../../__generated__/ContainerRegistryCredentialModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import {
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAITextInput,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

type CredentialFormInput = {
  name: string;
  type: string;
  settings?: Record<string, string | undefined>;
  secret?: Record<string, string | undefined>;
};

/** The properties of the JSON Schema of a credential kind, in declaration order. */
type SchemaProperties = {
  properties?: Record<string, { title?: string; description?: string }>;
  required?: string[];
};

export type ContainerRegistryCredentialModalResult = {
  entityId: string;
  name: string;
};

interface ContainerRegistryCredentialModalProps extends Omit<
  BAIModalProps,
  'onOk'
> {
  /** The container registry server the credential serves. */
  registryId: string;
  onOk: (
    type: 'create' | 'modify',
    credential?: ContainerRegistryCredentialModalResult,
  ) => void;
  /** The credential to edit. Left out, the modal creates one for the server. */
  credentialFrgmt?: ContainerRegistryCredentialModalFragment$key | null;
}

const propertiesOf = (schema: unknown) => {
  const { properties = {}, required = [] } = (schema ?? {}) as SchemaProperties;
  return _.map(_.keys(properties), (key) => ({
    key,
    label: properties[key]?.title ?? key,
    required: _.includes(required, key),
  }));
};

/**
 * Creates or edits the credential of a container registry server. The fields
 * come from the schemas of the credential kind: the public ones are `settings`
 * and the secret ones are `secret`, which the server never returns. On edit a
 * secret field left empty keeps its stored value.
 */
const ContainerRegistryCredentialModal: React.FC<
  ContainerRegistryCredentialModalProps
> = ({ registryId, credentialFrgmt = null, onOk, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<CredentialFormInput>>(null);
  const [isSaving, setIsSaving] = useState(false);

  const credential = useFragment(
    graphql`
      fragment ContainerRegistryCredentialModalFragment on Credential {
        entityId
        name
        type
        settings
        secretFields
      }
    `,
    credentialFrgmt,
  );

  const { containerRegistry, containerRegistryTypes, credentialTypes } =
    useLazyLoadQuery<ContainerRegistryCredentialModalQuery>(
      graphql`
        query ContainerRegistryCredentialModalQuery($registryId: UUID!) {
          containerRegistry(id: $registryId) {
            entityId
            registryName
            type
          }
          containerRegistryTypes {
            name
            credentialTypes
          }
          credentialTypes {
            name
            settingsSchema
            secretSchema
          }
        }
      `,
      { registryId },
      { fetchPolicy: 'store-and-network' },
    );
  // The credential kinds the type of the server takes.
  const allowedTypes =
    _.find(containerRegistryTypes, { name: containerRegistry?.type })
      ?.credentialTypes ?? [];

  const commitCreate =
    useMutationWithPromise<ContainerRegistryCredentialModalCreateMutation>(
      graphql`
        mutation ContainerRegistryCredentialModalCreateMutation(
          $input: CreateCredentialInput!
        ) {
          createCredential(input: $input) {
            id
            entityId
            name
          }
        }
      `,
    );

  const commitLink =
    useMutationWithPromise<ContainerRegistryCredentialModalLinkMutation>(
      graphql`
        mutation ContainerRegistryCredentialModalLinkMutation(
          $input: CredentialContainerRegistryPairInput!
        ) {
          linkCredentialContainerRegistry(input: $input) {
            id
            credentialId
            containerRegistryId
          }
        }
      `,
    );

  const commitUpdate =
    useMutationWithPromise<ContainerRegistryCredentialModalUpdateMutation>(
      graphql`
        mutation ContainerRegistryCredentialModalUpdateMutation(
          $id: UUID!
          $input: UpdateCredentialInput!
        ) {
          updateCredential(id: $id, input: $input) {
            id
            entityId
            name
            settings
            secretFields
          }
        }
      `,
    );

  const handleSave = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const settings = _.omitBy(values.settings, _.isEmpty);
    // An empty secret field is not sent: a new credential has no value for it
    // and an edited one keeps the stored value.
    const secret = _.omitBy(values.secret, _.isEmpty);
    setIsSaving(true);
    try {
      if (credential) {
        const updated = (
          await commitUpdate({
            id: credential.entityId,
            input: {
              name: values.name,
              settings,
              ...(_.isEmpty(secret) ? {} : { secret }),
            },
          })
        ).updateCredential;
        onOk('modify', updated);
      } else {
        const created = (
          await commitCreate({
            input: { name: values.name, type: values.type, settings, secret },
          })
        ).createCredential;
        await commitLink({
          input: {
            credentialId: created.entityId,
            containerRegistryId: registryId,
          },
        });
        onOk('create', created);
      }
    } catch (error) {
      message.error(getErrorMessage(error, t('dialog.ErrorOccurred')));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BAIModal
      title={
        credential
          ? t('registry.ModifyCredential')
          : t('registry.AddCredential')
      }
      okText={credential ? t('button.Save') : t('button.Add')}
      confirmLoading={isSaving}
      onOk={handleSave}
      {...modalProps}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={
          credential
            ? {
                name: credential.name,
                type: credential.type,
                settings: credential.settings as Record<string, string>,
              }
            : { type: _.first(allowedTypes) }
        }
        preserve={false}
      >
        <BAIFormItem label={t('registry.Server')}>
          <BAITextInput
            aria-label={t('registry.Server')}
            value={containerRegistry?.registryName ?? ''}
            disabled
          />
        </BAIFormItem>
        <BAIFormItem
          name="name"
          label={t('registry.CredentialName')}
          required
          rules={[
            { required: true },
            { type: 'string', max: 255, message: t('maxLength.255chars') },
          ]}
        >
          <BAITextInput aria-label={t('registry.CredentialName')} />
        </BAIFormItem>
        <BAIFormItem
          name="type"
          label={t('registry.CredentialType')}
          required
          rules={[
            { required: true, message: t('registry.PleaseSelectOption') },
          ]}
        >
          <BAISelect
            showSearch={false}
            // The kind of a credential cannot change once it is created.
            disabled={!!credential}
            aria-label={t('registry.CredentialType')}
            options={_.map(allowedTypes, (name) => ({
              value: name,
              label: name,
            }))}
          />
        </BAIFormItem>
        <BAIFormItem
          shouldUpdate={(prev, next) => prev.type !== next.type}
          noStyle
        >
          {(form) => {
            const type = (
              form as FormInstance<CredentialFormInput>
            ).getFieldValue('type');
            const kind = _.find(credentialTypes, { name: type });
            return (
              <>
                {_.map(propertiesOf(kind?.settingsSchema), (field) => (
                  <BAIFormItem
                    key={`settings.${field.key}`}
                    name={['settings', field.key]}
                    label={field.label}
                    required={field.required}
                    rules={[{ required: field.required }]}
                  >
                    <BAITextInput aria-label={field.label} />
                  </BAIFormItem>
                ))}
                {_.map(propertiesOf(kind?.secretSchema), (field) => {
                  const isStored = _.includes(
                    credential?.secretFields,
                    field.key,
                  );
                  return (
                    <BAIFormItem
                      key={`secret.${field.key}`}
                      name={['secret', field.key]}
                      label={field.label}
                      required={field.required && !isStored}
                      rules={[{ required: field.required && !isStored }]}
                    >
                      <BAITextInput
                        aria-label={field.label}
                        type="password"
                        placeholder={isStored ? '********' : undefined}
                      />
                    </BAIFormItem>
                  );
                })}
              </>
            );
          }}
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default ContainerRegistryCredentialModal;
