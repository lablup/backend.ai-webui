/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerRegistryNamespaceModalCreateMutation } from '../__generated__/ContainerRegistryNamespaceModalCreateMutation.graphql';
import { ContainerRegistryNamespaceModalFragment$key } from '../__generated__/ContainerRegistryNamespaceModalFragment.graphql';
import { ContainerRegistryNamespaceModalLinkProjectsMutation } from '../__generated__/ContainerRegistryNamespaceModalLinkProjectsMutation.graphql';
import { ContainerRegistryNamespaceModalServersQuery } from '../__generated__/ContainerRegistryNamespaceModalServersQuery.graphql';
import { ContainerRegistryNamespaceModalUnlinkProjectsMutation } from '../__generated__/ContainerRegistryNamespaceModalUnlinkProjectsMutation.graphql';
import { ContainerRegistryNamespaceModalUpdateMutation } from '../__generated__/ContainerRegistryNamespaceModalUpdateMutation.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import { useCurrentScope } from '../hooks/useCurrentProject';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import BAIFormItem from './BAIFormItem';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminProjectSelect,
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
import React, { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

/** The servers the select lists are at most this many. */
const SERVER_LIMIT = 100;

type NamespaceFormInput = {
  registryId: string;
  namespace: string;
  /** The namespace settings as a JSON string; empty for `{}`. */
  settings?: string;
  allowedProjectIds?: string[];
};

export type ContainerRegistryNamespaceModalResult = {
  entityId: string;
  registryId: string;
  namespace: string;
};

interface ContainerRegistryNamespaceModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  onOk: (
    type: 'create' | 'modify',
    namespace?: ContainerRegistryNamespaceModalResult,
  ) => void;
  /** `saved` is given when a save stored the namespace but did not finish. */
  onCancel: (saved?: ContainerRegistryNamespaceModalResult) => void;
  /** The namespace to edit. Left out, the modal creates one. */
  namespaceFrgmt?: ContainerRegistryNamespaceModalFragment$key | null;
  /** Create mode only; ignored when `namespaceFrgmt` is given. */
  initialValues?: Partial<Pick<NamespaceFormInput, 'registryId' | 'namespace'>>;
}

const toSettingsText = (settings: unknown) =>
  _.isEmpty(settings) ? '' : JSON.stringify(settings, null, 2);

/**
 * Creates or edits a container registry namespace: its server, the scope in
 * the server, the settings of the server type and the projects allowed to use
 * it. A save is one request for the namespace and one for each change of the
 * allowed projects.
 */
const ContainerRegistryNamespaceModal: React.FC<
  ContainerRegistryNamespaceModalProps
> = ({
  namespaceFrgmt = null,
  onOk,
  onCancel,
  initialValues,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { domainId } = useCurrentScope();
  const loginConfig = useEffectiveLoginConfig();
  const formRef = useRef<FormInstance<NamespaceFormInput>>(null);
  const [isSaving, setIsSaving] = useState(false);
  // What the server holds after an unfinished save; a retry sends only the rest.
  const [saved, setSaved] = useState<{
    namespace: ContainerRegistryNamespaceModalResult;
    settings: unknown;
    projectIds: string[];
  } | null>(null);

  const namespace = useFragment(
    graphql`
      fragment ContainerRegistryNamespaceModalFragment on ContainerRegistryNamespace {
        entityId
        registryId
        namespace
        settings
        registry {
          registryName
        }
        projects(limit: 100) {
          items {
            projectId
            project {
              type
              state
            }
          }
        }
      }
    `,
    namespaceFrgmt,
  );

  const { adminContainerRegistries } =
    useLazyLoadQuery<ContainerRegistryNamespaceModalServersQuery>(
      graphql`
        query ContainerRegistryNamespaceModalServersQuery($limit: Int!) {
          adminContainerRegistries(
            orderBy: [{ registryName: ASC }]
            limit: $limit
          ) {
            items {
              entityId
              registryName
            }
          }
        }
      `,
      { limit: SERVER_LIMIT },
      { fetchPolicy: 'store-and-network' },
    );

  const projectTypes: Array<'GENERAL' | 'MODEL_STORE'> = _.includes(
    loginConfig.blockList,
    'model-store',
  )
    ? ['GENERAL']
    : ['GENERAL', 'MODEL_STORE'];
  // Only projects the select can list are edited here; the rest stay allowed untouched.
  const originalProjectIds = _.compact(
    _.map(namespace?.projects.items, (item) =>
      item.project &&
      item.project.state === 'READY' &&
      _.includes(projectTypes, item.project.type)
        ? item.projectId
        : null,
    ),
  );

  const commitCreate =
    useMutationWithPromise<ContainerRegistryNamespaceModalCreateMutation>(
      graphql`
        mutation ContainerRegistryNamespaceModalCreateMutation(
          $input: CreateContainerRegistryNamespaceInput!
        ) {
          adminCreateContainerRegistryNamespace(input: $input) {
            id
            entityId
            registryId
            namespace
          }
        }
      `,
    );

  const commitUpdate =
    useMutationWithPromise<ContainerRegistryNamespaceModalUpdateMutation>(
      graphql`
        mutation ContainerRegistryNamespaceModalUpdateMutation(
          $id: UUID!
          $input: UpdateContainerRegistryNamespaceInput!
        ) {
          updateContainerRegistryNamespace(id: $id, input: $input) {
            id
            entityId
            registryId
            namespace
            settings
          }
        }
      `,
    );

  const commitLinkProjects =
    useMutationWithPromise<ContainerRegistryNamespaceModalLinkProjectsMutation>(
      graphql`
        mutation ContainerRegistryNamespaceModalLinkProjectsMutation(
          $input: PartialBulkLinkProjectContainerRegistryInput!
        ) {
          partialBulkLinkProjectContainerRegistry(input: $input) {
            successes {
              id
              projectId
              namespaceId
            }
            failed {
              projectId
              message
            }
          }
        }
      `,
    );

  const commitUnlinkProjects =
    useMutationWithPromise<ContainerRegistryNamespaceModalUnlinkProjectsMutation>(
      graphql`
        mutation ContainerRegistryNamespaceModalUnlinkProjectsMutation(
          $input: PartialBulkUnlinkProjectContainerRegistryInput!
        ) {
          partialBulkUnlinkProjectContainerRegistry(input: $input) {
            successes {
              purgedId
              projectId
              namespaceId
            }
            failed {
              projectId
              message
            }
          }
        }
      `,
    );

  /**
   * Relates and unrelates the allowed projects, recording each one that
   * changed. A project that failed is reported and makes the result `false`.
   */
  const syncAllowedProjects = async (
    namespaceId: string,
    currentIds: string[],
    projectIds: string[],
  ) => {
    const toLink = _.difference(projectIds, currentIds);
    const toUnlink = _.difference(currentIds, projectIds);
    const failedMessages: string[] = [];
    if (!_.isEmpty(toLink)) {
      const { partialBulkLinkProjectContainerRegistry } =
        await commitLinkProjects({
          input: {
            items: _.map(toLink, (projectId) => ({ projectId, namespaceId })),
          },
        });
      const { successes, failed } = partialBulkLinkProjectContainerRegistry;
      setSaved(
        (prev) =>
          prev && {
            ...prev,
            projectIds: _.union(prev.projectIds, _.map(successes, 'projectId')),
          },
      );
      failedMessages.push(..._.map(failed, 'message'));
    }
    if (!_.isEmpty(toUnlink)) {
      const { partialBulkUnlinkProjectContainerRegistry } =
        await commitUnlinkProjects({
          input: {
            items: _.map(toUnlink, (projectId) => ({ projectId, namespaceId })),
          },
        });
      const { successes, failed } = partialBulkUnlinkProjectContainerRegistry;
      setSaved(
        (prev) =>
          prev && {
            ...prev,
            projectIds: _.without(
              prev.projectIds,
              ..._.map(successes, 'projectId'),
            ),
          },
      );
      failedMessages.push(..._.map(failed, 'message'));
    }
    _.forEach(_.uniq(failedMessages), (failedMessage) =>
      message.error(failedMessage),
    );
    return _.isEmpty(failedMessages);
  };

  const handleSave = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const settings = _.isEmpty(values.settings)
      ? {}
      : JSON.parse(values.settings ?? '{}');
    const projectIds = values.allowedProjectIds ?? [];
    const stored =
      saved ??
      (namespace
        ? {
            namespace,
            settings: namespace.settings,
            projectIds: originalProjectIds,
          }
        : null);
    setIsSaving(true);
    try {
      let target: ContainerRegistryNamespaceModalResult;
      if (stored) {
        const input = buildUpdateInput(
          {
            namespace: stored.namespace.namespace,
            settings: stored.settings,
          },
          { namespace: values.namespace, settings },
        );
        target = _.isEmpty(input)
          ? stored.namespace
          : (await commitUpdate({ id: stored.namespace.entityId, input }))
              .updateContainerRegistryNamespace;
      } else {
        // Only allowed projects may use a namespace, so it is not public.
        target = (
          await commitCreate({
            input: {
              registryId: values.registryId,
              namespace: values.namespace,
              settings,
              isGlobal: false,
            },
          })
        ).adminCreateContainerRegistryNamespace;
      }
      const currentIds = stored?.projectIds ?? [];
      setSaved({ namespace: target, settings, projectIds: currentIds });
      if (await syncAllowedProjects(target.entityId, currentIds, projectIds)) {
        onOk(namespace ? 'modify' : 'create', target);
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
        namespace ? t('registry.ModifyNamespace') : t('registry.AddNamespace')
      }
      okText={namespace ? t('button.Save') : t('button.Add')}
      confirmLoading={isSaving}
      onOk={handleSave}
      {...modalProps}
      onCancel={() => onCancel(saved?.namespace)}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={
          namespace
            ? {
                registryId: namespace.registryId,
                namespace: namespace.namespace,
                settings: toSettingsText(namespace.settings),
                allowedProjectIds: originalProjectIds,
              }
            : initialValues
        }
        preserve={false}
      >
        <BAIFormItem
          name="registryId"
          label={t('registry.Server')}
          required
          rules={[
            {
              required: true,
              message: t('registry.PleaseSelectOption'),
            },
          ]}
        >
          <BAISelect
            // The server of a namespace cannot change once it is created.
            disabled={!!namespace || !!saved}
            aria-label={t('registry.Server')}
            options={_.map(adminContainerRegistries.items, (server) => ({
              value: server.entityId,
              label: server.registryName,
            }))}
          />
        </BAIFormItem>
        <BAIFormItem
          name="namespace"
          label={t('environment.Namespace')}
          rules={[
            {
              type: 'string',
              max: 255,
              message: t('maxLength.255chars'),
            },
          ]}
        >
          <BAITextInput aria-label={t('environment.Namespace')} hasClear />
        </BAIFormItem>
        <Suspense
          fallback={
            <BAIFormItem
              label={t('registry.AllowedProjects')}
              tooltip={t('registry.AllowedProjectsTooltip')}
            >
              <BAISelect mode="multiple" loading disabled />
            </BAIFormItem>
          }
        >
          <BAIFormItem
            name="allowedProjectIds"
            label={t('registry.AllowedProjects')}
            tooltip={t('registry.AllowedProjectsTooltip')}
          >
            <BAIAdminProjectSelect
              label={t('registry.AllowedProjects')}
              isLabelHidden
              multiple
              allowClear
              // Same scope as `originalProjectIds`, so the trigger and the list count alike.
              filter={{
                domainId: { equals: domainId },
                type: { in: projectTypes },
              }}
            />
          </BAIFormItem>
        </Suspense>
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
                        if (!_.isPlainObject(JSON.parse(value))) {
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
    </BAIModal>
  );
};

export default ContainerRegistryNamespaceModal;
