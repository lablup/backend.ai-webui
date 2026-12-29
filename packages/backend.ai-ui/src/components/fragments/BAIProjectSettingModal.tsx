import { BAIProjectSettingModalCreateMutation } from '../../__generated__/BAIProjectSettingModalCreateMutation.graphql';
import { BAIProjectSettingModalDefaultRegistryMutation } from '../../__generated__/BAIProjectSettingModalDefaultRegistryMutation.graphql';
import { BAIProjectSettingModalFragment$key } from '../../__generated__/BAIProjectSettingModalFragment.graphql';
import { BAIProjectSettingModalLinkMutation } from '../../__generated__/BAIProjectSettingModalLinkMutation.graphql';
import { BAIProjectSettingModalQuery } from '../../__generated__/BAIProjectSettingModalQuery.graphql';
import { BAIProjectSettingModalUnlinkMutation } from '../../__generated__/BAIProjectSettingModalUnlinkMutation.graphql';
import { BAIProjectSettingModalUpdateMutation } from '../../__generated__/BAIProjectSettingModalUpdateMutation.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import { buildUpdateInput } from '../../helper';
import { useErrorMessageResolver, useMutationWithPromise } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIFlex from '../BAIFlex';
import BAIModal, { BAIModalProps } from '../BAIModal';
import BAIResourceNumberWithIcon from '../BAIResourceNumberWithIcon';
import BAISelect from '../BAISelect';
import BAITextArea from '../BAITextArea';
import BAITextInput from '../BAITextInput';
import useConnectedBAIClient from '../provider/BAIClientProvider/hooks/useConnectedBAIClient';
import BAIDomainSelectV2 from './BAIDomainSelectV2';
import BAIProjectResourcePolicySelect from './BAIProjectResourcePolicySelect';
import BAIResourceGroupSelect from './BAIResourceGroupSelect';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// `adminStoragePolicies` and `adminResourcePolicies` return 10 rows when no
// bound is given; one bounded page lists the policies of a system.
const POLICY_LIMIT = 100;

export interface BAIProjectSettingModalProps extends Omit<
  BAIModalProps,
  'title' | 'loading'
> {
  projectFragment: BAIProjectSettingModalFragment$key | null;
}

interface FormValues {
  domainId?: string;
  name: string;
  description?: string;
  resourcePolicyId?: string;
  storagePolicyId?: string;
  resourceGroupIds?: string[];
  defaultNamespaceId?: string;
}

export type BAIProjectSettingModalFragmentKey =
  BAIProjectSettingModalFragment$key;

const BAIProjectSettingModal = ({
  projectFragment,
  ...modalProps
}: BAIProjectSettingModalProps) => {
  'use memo';
  const { t } = useBAIi18n();
  const deferredOpen = useDeferredValue(modalProps.open);
  const [form] = Form.useForm<FormValues>();
  const resourcePolicyId = Form.useWatch('resourcePolicyId', form);
  const { message } = App.useApp();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  const baiClient = useConnectedBAIClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const project = useFragment<BAIProjectSettingModalFragment$key>(
    graphql`
      fragment BAIProjectSettingModalFragment on Project {
        id
        entityId
        name
        description
        resourcePolicy {
          entityId
        }
        storagePolicy {
          entityId
        }
        resourceGroups(limit: 100) {
          items {
            entityId
          }
        }
        containerRegistries(limit: 100) {
          items {
            namespaceId
            isDefault
            namespace {
              namespace
              registry {
                registryName
              }
            }
          }
        }
      }
    `,
    projectFragment,
  );

  const { adminStoragePolicies, adminResourcePolicies } =
    useLazyLoadQuery<BAIProjectSettingModalQuery>(
      graphql`
        query BAIProjectSettingModalQuery($limit: Int!) {
          adminStoragePolicies(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              entityId
              name
            }
          }
          adminResourcePolicies(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              entityId
              totalResourceSlots {
                slotName
                quantity
              }
            }
          }
        }
      `,
      { limit: POLICY_LIMIT },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
      },
    );

  const mutateCreateProject =
    useMutationWithPromise<BAIProjectSettingModalCreateMutation>(graphql`
      mutation BAIProjectSettingModalCreateMutation(
        $input: CreateProjectInput!
      ) {
        createProject(input: $input) {
          id
          entityId
        }
      }
    `);

  const mutateUpdateProject =
    useMutationWithPromise<BAIProjectSettingModalUpdateMutation>(graphql`
      mutation BAIProjectSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateProjectInput!
      ) {
        updateProject(id: $id, input: $input) {
          id
          name
          description
          resourcePolicyId
          storagePolicyId
        }
      }
    `);

  const mutateLinkResourceGroups =
    useMutationWithPromise<BAIProjectSettingModalLinkMutation>(graphql`
      mutation BAIProjectSettingModalLinkMutation(
        $input: PartialBulkLinkProjectResourceGroupInput!
      ) {
        partialBulkLinkProjectResourceGroup(input: $input) {
          failed {
            resourceGroupId
            message
          }
        }
      }
    `);

  const mutateUnlinkResourceGroups =
    useMutationWithPromise<BAIProjectSettingModalUnlinkMutation>(graphql`
      mutation BAIProjectSettingModalUnlinkMutation(
        $input: PartialBulkUnlinkProjectResourceGroupInput!
      ) {
        partialBulkUnlinkProjectResourceGroup(input: $input) {
          failed {
            resourceGroupId
            message
          }
        }
      }
    `);

  const mutateDefaultRegistry =
    useMutationWithPromise<BAIProjectSettingModalDefaultRegistryMutation>(
      graphql`
        mutation BAIProjectSettingModalDefaultRegistryMutation(
          $input: UpdateProjectContainerRegistryInput!
        ) {
          updateProjectContainerRegistry(input: $input) {
            id
            isDefault
          }
        }
      `,
    );

  const initialDefaultNamespaceId = _.find(
    project?.containerRegistries?.items,
    'isDefault',
  )?.namespaceId;

  const initialResourceGroupIds = _.map(
    project?.resourceGroups?.items,
    'entityId',
  );
  const initialValues: Partial<FormValues> = {
    name: project?.name,
    description: project?.description ?? undefined,
    resourcePolicyId: project?.resourcePolicy?.entityId,
    storagePolicyId: project?.storagePolicy?.entityId,
    resourceGroupIds: initialResourceGroupIds,
    defaultNamespaceId: initialDefaultNamespaceId,
  };

  const selectedPolicyLimits = _.filter(
    _.find(adminResourcePolicies?.items, { entityId: resourcePolicyId })
      ?.totalResourceSlots,
    (limit) => !_.isNil(limit.quantity),
  );

  // Link and unlink answer each pair in `failed` instead of rejecting.
  const syncResourceGroups = async (
    projectId: string,
    previousIds: string[],
    nextIds: string[],
  ) => {
    const toPairs = (ids: string[]) =>
      _.map(ids, (resourceGroupId) => ({ projectId, resourceGroupId }));
    const removed = _.difference(previousIds, nextIds);
    const added = _.difference(nextIds, previousIds);
    const failedMessages: string[] = [];
    if (!_.isEmpty(removed)) {
      const response = await mutateUnlinkResourceGroups({
        input: { items: toPairs(removed) },
      });
      failedMessages.push(
        ..._.map(
          response.partialBulkUnlinkProjectResourceGroup.failed,
          'message',
        ),
      );
    }
    if (!_.isEmpty(added)) {
      const response = await mutateLinkResourceGroups({
        input: { items: toPairs(added) },
      });
      failedMessages.push(
        ..._.map(
          response.partialBulkLinkProjectResourceGroup.failed,
          'message',
        ),
      );
    }
    return failedMessages;
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const resourceGroupIds = values.resourceGroupIds ?? [];
    setIsSubmitting(true);
    try {
      if (!projectFragment) {
        const created = await mutateCreateProject({
          input: {
            domainId: values.domainId ?? baiClient._config.domainId,
            name: values.name,
            description: values.description || null,
            resourcePolicyId: values.resourcePolicyId ?? null,
            storagePolicyId: values.storagePolicyId ?? null,
          },
        });
        const failedMessages = await syncResourceGroups(
          created.createProject.entityId,
          [],
          resourceGroupIds,
        );
        if (!_.isEmpty(failedMessages)) {
          message.error(
            _.uniq(failedMessages).join('\n') ||
              t('comp:BAIProjectSettingModal.FailedToCreateProject'),
          );
        } else {
          message.success(t('comp:BAIProjectSettingModal.ProjectCreated'));
        }
        modalProps.onOk?.(e);
      } else if (project) {
        const input = buildUpdateInput(
          _.omit(initialValues, [
            'domainId',
            'resourceGroupIds',
            'defaultNamespaceId',
          ]),
          _.omit(values, [
            'domainId',
            'resourceGroupIds',
            'defaultNamespaceId',
          ]),
        );
        if (!_.isEmpty(input)) {
          await mutateUpdateProject({ id: project.entityId, input });
        }
        const failedMessages = await syncResourceGroups(
          project.entityId,
          initialResourceGroupIds,
          resourceGroupIds,
        );
        // Picking a namespace makes it the default and clears the earlier
        // one; clearing the field clears the default.
        const nextDefaultId = values.defaultNamespaceId ?? undefined;
        if (nextDefaultId !== initialDefaultNamespaceId) {
          await mutateDefaultRegistry({
            input: {
              projectId: project.entityId,
              namespaceId: (nextDefaultId ??
                initialDefaultNamespaceId) as string,
              isDefault: !!nextDefaultId,
            },
          });
        }
        if (!_.isEmpty(failedMessages)) {
          message.error(
            _.uniq(failedMessages).join('\n') ||
              t('comp:BAIProjectSettingModal.FailedToUpdateProject'),
          );
        } else {
          message.success(t('comp:BAIProjectSettingModal.ProjectUpdated'));
        }
        modalProps.onOk?.(e);
      }
    } catch (error) {
      const fieldErrors = getFormFieldErrors(error);
      if (!_.isEmpty(fieldErrors)) {
        form.setFields(fieldErrors);
      }
      message.error(
        getErrorMessage(
          error,
          projectFragment
            ? t('comp:BAIProjectSettingModal.FailedToUpdateProject')
            : t('comp:BAIProjectSettingModal.FailedToCreateProject'),
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BAIModal
      title={
        !projectFragment
          ? t('comp:BAIProjectSettingModal.CreateProject')
          : t('comp:BAIProjectSettingModal.UpdateProject')
      }
      loading={deferredOpen !== modalProps.open}
      {...modalProps}
      onOk={(e) => handleSubmit(e)}
      okButtonProps={{
        ...modalProps.okButtonProps,
        loading: isSubmitting,
      }}
    >
      <Form
        form={form}
        preserve={false}
        layout="vertical"
        requiredMark="optional"
        initialValues={{
          ...initialValues,
          domainId: baiClient._config.domainId,
        }}
      >
        {!projectFragment && (
          <Form.Item
            label={t('comp:BAIProjectSettingModal.Domain')}
            name="domainId"
            rules={[{ required: true }]}
          >
            <BAIDomainSelectV2 />
          </Form.Item>
        )}
        <Form.Item
          label={t('comp:BAIProjectSettingModal.Name')}
          name="name"
          rules={[
            { required: true },
            {
              pattern: new RegExp(
                '^[\\p{L}\\p{N}]+(?:[-_.][\\p{L}\\p{N}]+)*$',
                'u',
              ),
              message: t('general.validation.LetterNumber-_dot'),
            },
          ]}
        >
          <BAITextInput aria-label={t('comp:BAIProjectSettingModal.Name')} />
        </Form.Item>
        <Form.Item
          label={t('comp:BAIProjectSettingModal.Description')}
          name="description"
        >
          <BAITextArea
            aria-label={t('comp:BAIProjectSettingModal.Description')}
            rows={1}
          />
        </Form.Item>
        <Form.Item
          label={t('comp:BAIProjectSettingModal.ProjectResourcePolicy')}
          name="resourcePolicyId"
        >
          <BAIProjectResourcePolicySelect allowClear />
        </Form.Item>
        {!_.isEmpty(selectedPolicyLimits) && (
          <Form.Item label={t('comp:BAIProjectTable.TotalResourceSlots')}>
            <BAIFlex gap="sm" wrap="wrap">
              {_.map(selectedPolicyLimits, (limit) => (
                <BAIResourceNumberWithIcon
                  key={limit.slotName}
                  type={limit.slotName}
                  value={_.toString(limit.quantity)}
                />
              ))}
            </BAIFlex>
          </Form.Item>
        )}
        <Form.Item
          label={t('comp:BAIProjectSettingModal.StoragePolicy')}
          name="storagePolicyId"
        >
          <BAISelect
            allowClear
            showSearch
            options={_.map(adminStoragePolicies?.items, (policy) => ({
              label: policy.name,
              value: policy.entityId,
            }))}
          />
        </Form.Item>
        {projectFragment && !_.isEmpty(project?.containerRegistries?.items) && (
          <Form.Item
            label={t(
              'comp:BAIProjectSettingModal.ContainerRegistryForImageCommit',
            )}
            name="defaultNamespaceId"
          >
            <BAISelect
              allowClear
              showSearch
              options={_.map(project?.containerRegistries?.items, (item) => ({
                label: _.join(
                  _.compact([
                    item.namespace?.registry?.registryName,
                    item.namespace?.namespace,
                  ]),
                  ' / ',
                ),
                value: item.namespaceId,
              }))}
            />
          </Form.Item>
        )}
        <Form.Item
          label={t('comp:BAIProjectSettingModal.AllowedResourceGroups')}
          name="resourceGroupIds"
        >
          <BAIResourceGroupSelect mode="multiple" allowClear />
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default BAIProjectSettingModal;
