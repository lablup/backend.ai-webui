/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RoleFormModalCreateMutation } from '../../../__generated__/RoleFormModalCreateMutation.graphql';
import { RoleFormModalFragment$key } from '../../../__generated__/RoleFormModalFragment.graphql';
import { RoleFormModalPermissionMatrixQuery } from '../../../__generated__/RoleFormModalPermissionMatrixQuery.graphql';
import { RoleFormModalResourceGroupQuery } from '../../../__generated__/RoleFormModalResourceGroupQuery.graphql';
import { RoleFormModalUpdateMutation } from '../../../__generated__/RoleFormModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import { Form } from '../../../form-engine';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import { useCurrentDomain } from '../../../hooks';
import {
  BAIAdminContainerRegistrySelect,
  BAIAdminKeypairResourcePolicySelect,
  BAIAdminModelServiceSelect,
  BAIAdminProjectSelect,
  BAIAdminResourceGroupSelect,
  BAIAdminSessionSelect,
  BAIScopedVFolderSelect,
  BAIFlex,
  BAIKeypairSelect,
  BAIModal,
  BAIModalProps,
  BAIProjectResourcePolicySelect,
  BAISelect,
  BAIStorageHostSelect,
  BAIUnmountAfterClose,
  BAIAdminUserV2Select,
  useBAILogger,
  BAICheckboxInput,
  BAITextArea,
  BAITextInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

// Scope types with a scope-id picker, in the uppercase spelling of the retired
// `RBACElementType` enum; managers >= 26.9.0 report them lowercase.
const RBAC_ELEMENT_TYPES: ReadonlyArray<string> = [
  // Scope ID select implemented
  'DOMAIN',
  'PROJECT',
  'USER',
  'VFOLDER',
  'RESOURCE_GROUP',
  'SESSION',
  'MODEL_DEPLOYMENT',
  'CONTAINER_REGISTRY',
  'STORAGE_HOST',
  'KEYPAIR',
  'KEYPAIR_RESOURCE_POLICY',
  'PROJECT_RESOURCE_POLICY',
  // TODO: Scope ID select to be implemented in separate stacks
  // 'IMAGE',
  // 'ARTIFACT',
  // 'ARTIFACT_REGISTRY',
  // 'ARTIFACT_REVISION',
  // 'RESOURCE_PRESET',
  // 'USER_RESOURCE_POLICY',
  // 'ROLE',
  // TODO: No management UI in WebUI yet
  // 'DEPLOYMENT',
  // 'NOTIFICATION_CHANNEL',
  // 'NETWORK',
  // 'SESSION_TEMPLATE',
  // 'APP_CONFIG',
  // 'AUDIT_LOG',
  // 'EVENT_LOG',
  // 'NOTIFICATION_RULE',
];

/**
 * PILOT-DECISION P3C-4: this used to `extend SelectProps` (antd) and spread the
 * whole antd prop bag into ten different selects. The Astryx siblings do not
 * take antd props, so the router now declares the narrow contract its two call
 * sites actually use — the rest is what `Form.Item` injects.
 */
interface ScopeIdSelectProps {
  scopeType?: string;
  /** Injected by `Form.Item`. */
  value?: string;
  onChange?: (value: string | Array<string> | undefined) => void;
  placeholder?: string;
  isDisabled?: boolean;
}

/** Every branch renders inside a `Form.Item` that prints its own label. */
type ScopeIdBranchProps = Omit<ScopeIdSelectProps, 'scopeType'> & {
  label: string;
  isLabelHidden?: boolean;
};

const ResourceGroupScopeIdSelect: React.FC<ScopeIdBranchProps> = (props) => {
  'use memo';
  const queryRef = useLazyLoadQuery<RoleFormModalResourceGroupQuery>(
    graphql`
      query RoleFormModalResourceGroupQuery {
        ...BAIAdminResourceGroupSelect_resourceGroupsFragment
      }
    `,
    {},
    { fetchPolicy: 'store-and-network' },
  );
  return <BAIAdminResourceGroupSelect queryRef={queryRef} {...props} />;
};

/** True for the DOMAIN scope, whose id is the signed-in domain and is never shown. */
const isDomainScopeType = (scopeType?: string) =>
  scopeType?.toUpperCase() === 'DOMAIN';

const ScopeIdSelect: React.FC<ScopeIdSelectProps> = ({
  scopeType: rawScopeType,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const scopeType = rawScopeType?.toUpperCase();
  const { id: domainId } = useCurrentDomain();
  // The surrounding `Form.Item` already prints "Scope ID", so the Astryx
  // field's own label is the accessible name only.
  const branchProps: ScopeIdBranchProps = {
    ...selectProps,
    label: t('rbac.ScopeId'),
    isLabelHidden: true,
  };
  const fallback = (
    <BAISelect
      showSearch={false}
      aria-label={t('rbac.ScopeId')}
      placeholder={selectProps.placeholder}
      loading
      disabled
      options={[]}
    />
  );
  if (scopeType === 'PROJECT') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminProjectSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'USER') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminUserV2Select valuePropName="id" {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'VFOLDER') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIScopedVFolderSelect
          {...branchProps}
          scope={{ domain: [{ value: domainId }] }}
        />
      </Suspense>
    );
  }
  if (scopeType === 'SESSION') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminSessionSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'MODEL_DEPLOYMENT') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminModelServiceSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'CONTAINER_REGISTRY') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminContainerRegistrySelect
          valuePropName="row_id"
          {...branchProps}
        />
      </Suspense>
    );
  }
  if (scopeType === 'STORAGE_HOST') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIStorageHostSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'KEYPAIR') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIKeypairSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'KEYPAIR_RESOURCE_POLICY') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminKeypairResourcePolicySelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'PROJECT_RESOURCE_POLICY') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIProjectResourcePolicySelect
          aria-label={branchProps.label}
          placeholder={branchProps.placeholder}
          value={branchProps.value}
          onChange={branchProps.onChange}
          disabled={branchProps.isDisabled}
        />
      </Suspense>
    );
  }
  if (scopeType === 'RESOURCE_GROUP') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <ResourceGroupScopeIdSelect {...branchProps} />
      </Suspense>
    );
  }
  // No scope type picked yet: an inert, empty field.
  return (
    <BAISelect
      showSearch={false}
      aria-label={t('rbac.ScopeId')}
      placeholder={selectProps.placeholder}
      value={selectProps.value}
      disabled
      options={[]}
    />
  );
};

interface RoleFormModalProps extends BAIModalProps {
  roleNodeFrgmt?: RoleFormModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

interface RoleFormModalContentProps extends RoleFormModalProps {
  rbacPermissionMatrix: RoleFormModalPermissionMatrixQuery['response']['rbacPermissionMatrix'];
}

const RoleFormModalContent: React.FC<RoleFormModalContentProps> = ({
  roleNodeFrgmt,
  onRequestClose,
  rbacPermissionMatrix,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();
  const [form] = Form.useForm();
  const scopeType = Form.useWatch('scopeType', form) as string | undefined;
  const currentDomain = useCurrentDomain();

  // The scope types the manager reports, in its own spelling, that have a
  // scope-id picker.
  const scopeTypeOptions = _.uniqBy(
    (rbacPermissionMatrix ?? []).filter((combination) =>
      RBAC_ELEMENT_TYPES.includes(combination.scopeType.toUpperCase()),
    ),
    (combination) => combination.scopeType.toUpperCase(),
  ).map((combination) => ({
    value: combination.scopeType,
    label: t(rbacTypeI18nKey(combination.scopeType), {
      defaultValue: combination.scopeType,
    }),
  }));

  const editingRole = useFragment(
    graphql`
      fragment RoleFormModalFragment on Role {
        id
        entityId
        name
        description
        autoAssign
      }
    `,
    roleNodeFrgmt ?? null,
  );

  const isEditMode = !!editingRole;

  const [commitCreateRole, isInFlightCreateRole] =
    useMutation<RoleFormModalCreateMutation>(graphql`
      mutation RoleFormModalCreateMutation($input: CreateRoleInput!) {
        adminCreateRole(input: $input) {
          id
          name
          description
          source
          status
          autoAssign
          createdAt
          updatedAt
        }
      }
    `);

  const [commitUpdateRole, isInFlightUpdateRole] =
    useMutation<RoleFormModalUpdateMutation>(graphql`
      mutation RoleFormModalUpdateMutation(
        $id: UUID!
        $input: UpdateRoleInput!
      ) {
        updateRole(id: $id, input: $input) {
          id
          name
          description
          autoAssign
          updatedAt
        }
      }
    `);

  const isDuplicateError = (errorMessage: string) => {
    return (
      errorMessage.includes('409') ||
      errorMessage.toLowerCase().includes('duplicate') ||
      errorMessage.toLowerCase().includes('already exists')
    );
  };

  const handleOk = () => {
    return form
      .validateFields()
      .then((values) => {
        if (isEditMode && editingRole) {
          const changedFields: {
            name?: string;
            description?: string | null;
            autoAssign?: boolean;
          } = {};
          if (values.name !== editingRole.name) {
            changedFields.name = values.name;
          }
          if (
            (values.description || null) !== (editingRole.description || null)
          ) {
            changedFields.description = values.description || null;
          }
          if (values.autoAssign !== editingRole.autoAssign) {
            changedFields.autoAssign = values.autoAssign;
          }

          if (Object.keys(changedFields).length === 0) {
            onRequestClose(false);
            return;
          }

          commitUpdateRole({
            variables: {
              id: editingRole.entityId,
              input: changedFields,
            },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                const errorMessage = errors[0]?.message || '';
                if (isDuplicateError(errorMessage)) {
                  form.setFields([
                    {
                      name: 'name',
                      errors: [t('rbac.DuplicateRoleName')],
                    },
                  ]);
                  return;
                }
                logger.error(errors[0]);
                message.error(errorMessage || t('general.ErrorOccurred'));
                return;
              }
              message.success(t('rbac.RoleUpdated'));
              onRequestClose(true);
            },
            onError: (error) => {
              const errorMessage = getErrorMessage(
                error,
                t('general.ErrorOccurred'),
              );
              if (isDuplicateError(errorMessage)) {
                form.setFields([
                  { name: 'name', errors: [t('rbac.DuplicateRoleName')] },
                ]);
              } else {
                logger.error(error);
                message.error(errorMessage);
              }
            },
          });
        } else {
          const scopeId = isDomainScopeType(values.scopeType)
            ? currentDomain.id
            : values.scopeId;
          commitCreateRole({
            variables: {
              input: {
                name: values.name,
                description: values.description || null,
                autoAssign: values.autoAssign,
                scope: { scopeType: values.scopeType, scopeId },
              },
            },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                const errorMessage = errors[0]?.message || '';
                if (isDuplicateError(errorMessage)) {
                  form.setFields([
                    {
                      name: 'name',
                      errors: [t('rbac.DuplicateRoleName')],
                    },
                  ]);
                  return;
                }
                logger.error(errors[0]);
                message.error(errorMessage || t('general.ErrorOccurred'));
                return;
              }
              message.success(t('rbac.RoleCreated'));
              onRequestClose(true);
            },
            onError: (error) => {
              const errorMessage = getErrorMessage(
                error,
                t('general.ErrorOccurred'),
              );
              if (isDuplicateError(errorMessage)) {
                form.setFields([
                  { name: 'name', errors: [t('rbac.DuplicateRoleName')] },
                ]);
              } else {
                logger.error(error);
                message.error(errorMessage);
              }
            },
          });
        }
      })
      .catch((err) => logger.error('Validation Failed:', err));
  };

  return (
    <BAIModal
      title={isEditMode ? t('rbac.EditRole') : t('rbac.CreateRole')}
      onOk={handleOk}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isInFlightCreateRole || isInFlightUpdateRole}
      maskClosable={false}
      {...baiModalProps}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        preserve={false}
        initialValues={{
          name: editingRole?.name ?? '',
          description: editingRole?.description ?? '',
          autoAssign: editingRole?.autoAssign ?? false,
        }}
      >
        <Form.Item
          name="name"
          label={t('rbac.RoleName')}
          rules={[
            {
              required: true,
              message: t('general.ValueRequired', {
                name: t('rbac.RoleName'),
              }),
            },
          ]}
        >
          <BAITextInput aria-label={t('rbac.RoleName')} hasAutoFocus />
        </Form.Item>
        <Form.Item name="description" label={t('rbac.RoleDescription')}>
          <BAITextArea aria-label={t('rbac.RoleDescription')} rows={1} />
        </Form.Item>
        <Form.Item
          name="autoAssign"
          label={t('rbac.AutoAssign')}
          valuePropName="checked"
          tooltip={t('rbac.AutoAssignDescription')}
        >
          <BAICheckboxInput>{t('general.Enable')}</BAICheckboxInput>
        </Form.Item>
        {!isEditMode && (
          <BAIFlex direction="row" gap="xs" align="start">
            <Form.Item
              name="scopeType"
              label={t('rbac.ScopeType')}
              style={{ flex: 1 }}
              rules={[
                {
                  required: true,
                  message: t('general.ValueRequired', {
                    name: t('rbac.ScopeType'),
                  }),
                },
              ]}
            >
              <BAISelect
                showSearch
                placeholder={t('rbac.ScopeType')}
                options={scopeTypeOptions}
                onChange={() => form.setFieldsValue({ scopeId: undefined })}
              />
            </Form.Item>
            {!isDomainScopeType(scopeType) && (
              <Form.Item
                name="scopeId"
                label={t('rbac.ScopeId')}
                style={{ flex: 1 }}
                rules={[
                  {
                    required: true,
                    message: t('general.ValueRequired', {
                      name: t('rbac.ScopeId'),
                    }),
                  },
                ]}
              >
                <ScopeIdSelect
                  scopeType={scopeType}
                  placeholder={t('rbac.ScopeId')}
                />
              </Form.Item>
            )}
          </BAIFlex>
        )}
      </Form>
    </BAIModal>
  );
};

// The query stays mounted with the caller so opening never waits; the form unmounts after each close.
const RoleFormModal: React.FC<RoleFormModalProps> = (props) => {
  'use memo';
  const { rbacPermissionMatrix } =
    useLazyLoadQuery<RoleFormModalPermissionMatrixQuery>(
      graphql`
        query RoleFormModalPermissionMatrixQuery {
          rbacPermissionMatrix {
            scopeType
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network' },
    );

  return (
    <BAIUnmountAfterClose>
      <RoleFormModalContent
        {...props}
        rbacPermissionMatrix={rbacPermissionMatrix}
      />
    </BAIUnmountAfterClose>
  );
};

export default RoleFormModal;
