/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RoleFormModalCreateMutation } from '../../../__generated__/RoleFormModalCreateMutation.graphql';
import { RoleFormModalFragment$key } from '../../../__generated__/RoleFormModalFragment.graphql';
import { RoleFormModalScopeTypesQuery } from '../../../__generated__/RoleFormModalScopeTypesQuery.graphql';
import { RoleFormModalUpdateMutation } from '../../../__generated__/RoleFormModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import { Form } from '../../../form-engine';
import { reasonMessage } from '../../../helper/mutationError';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import {
  BAIAdminProjectSelect,
  BAIAdminUserV2Select,
  BAIDomainSelectV2,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  buildUpdateInput,
  useBAILogger,
  useErrorMessageResolver,
  BAICheckboxInput,
  BAITextArea,
  BAITextInput,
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

/** The scope types that own a role, and the `RoleOwnerScope` key of each. */
const ROLE_OWNER_SCOPE_KEYS = {
  domain: 'domainId',
  project: 'projectId',
  user: 'userId',
} as const;

type RoleOwnerScopeType = keyof typeof ROLE_OWNER_SCOPE_KEYS;

const isRoleOwnerScopeType = (
  scopeType: string | undefined,
): scopeType is RoleOwnerScopeType =>
  !!scopeType && _.has(ROLE_OWNER_SCOPE_KEYS, scopeType);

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

/** Picks the UUID of the domain, the project or the user that owns a role. */
export const ScopeIdSelect: React.FC<ScopeIdSelectProps> = ({
  scopeType,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();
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
  if (scopeType === 'domain') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIDomainSelectV2
          aria-label={branchProps.label}
          placeholder={branchProps.placeholder}
          value={branchProps.value}
          onChange={branchProps.onChange}
          disabled={branchProps.isDisabled}
        />
      </Suspense>
    );
  }
  if (scopeType === 'project') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminProjectSelect {...branchProps} />
      </Suspense>
    );
  }
  if (scopeType === 'user') {
    return (
      // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
      <Suspense fallback={fallback}>
        <BAIAdminUserV2Select valuePropName="id" {...branchProps} />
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

const RoleFormModal: React.FC<RoleFormModalProps> = ({
  roleNodeFrgmt,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  const [form] = Form.useForm();
  const scopeType = Form.useWatch('scopeType', form) as string | undefined;

  const { permissionMatrix } = useLazyLoadQuery<RoleFormModalScopeTypesQuery>(
    graphql`
      query RoleFormModalScopeTypesQuery {
        permissionMatrix {
          items {
            scopeType
          }
        }
      }
    `,
    {},
    { fetchPolicy: 'store-and-network' },
  );

  // The scope types of the permission matrix that own a role.
  const scopeTypeOptions = _.uniq(
    permissionMatrix.items.map(({ scopeType: type }) => type.toLowerCase()),
  )
    .filter(isRoleOwnerScopeType)
    .map((type) => ({
      value: type,
      label: t(rbacTypeI18nKey(type), { defaultValue: type }),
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
        createRole(input: $input) {
          id
          entityId
          name
          description
          source
          state
          autoAssign
          scopeType
          scopeId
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

  // The input path of a failed rule is the form field, except the scope.
  const showMutationError = (error: unknown) => {
    const fieldErrors = getFormFieldErrors(error, {
      mapPath: (path) => (path[0] === 'scope' ? ['scopeId'] : path.slice(0, 1)),
    });
    if (fieldErrors.length > 0) {
      form.setFields(fieldErrors);
      return;
    }
    logger.error(error);
    message.error(
      Array.isArray(error)
        ? reasonMessage(error)
        : getErrorMessage(error, t('general.ErrorOccurred')),
    );
  };

  const handleOk = () => {
    return form
      .validateFields()
      .then((values) => {
        if (isEditMode && editingRole) {
          const input = buildUpdateInput(
            {
              name: editingRole.name,
              description: editingRole.description ?? null,
              autoAssign: editingRole.autoAssign,
            },
            {
              name: values.name as string,
              description: (values.description || null) as string | null,
              autoAssign: values.autoAssign as boolean,
            },
          );

          if (_.isEmpty(input)) {
            onRequestClose(false);
            return;
          }

          commitUpdateRole({
            variables: { id: editingRole.entityId, input },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                showMutationError(errors);
                return;
              }
              message.success(t('rbac.RoleUpdated'));
              onRequestClose(true);
            },
            onError: showMutationError,
          });
        } else {
          const ownerScopeType: unknown = values.scopeType;
          if (!isRoleOwnerScopeType(ownerScopeType as string | undefined)) {
            return;
          }
          commitCreateRole({
            variables: {
              input: {
                name: values.name,
                description: values.description || null,
                autoAssign: values.autoAssign,
                scope: {
                  [ROLE_OWNER_SCOPE_KEYS[ownerScopeType as RoleOwnerScopeType]]:
                    values.scopeId,
                },
              },
            },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                showMutationError(errors);
                return;
              }
              message.success(t('rbac.RoleCreated'));
              onRequestClose(true);
            },
            onError: showMutationError,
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
          </BAIFlex>
        )}
      </Form>
    </BAIModal>
  );
};

export default RoleFormModal;
