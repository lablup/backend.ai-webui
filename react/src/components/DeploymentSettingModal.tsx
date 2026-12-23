/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentSettingModalCreateMutation } from '../__generated__/DeploymentSettingModalCreateMutation.graphql';
import { DeploymentSettingModalModelUpdateMutation } from '../__generated__/DeploymentSettingModalModelUpdateMutation.graphql';
import { DeploymentSettingModalResourceGroupsQuery } from '../__generated__/DeploymentSettingModalResourceGroupsQuery.graphql';
import { DeploymentSettingModalUpdateMutation } from '../__generated__/DeploymentSettingModalUpdateMutation.graphql';
import { DeploymentSettingModal_deployment$key } from '../__generated__/DeploymentSettingModal_deployment.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import { DEPLOYMENT_NAME_MAX_LENGTH } from '../helper/deploymentName';
import { useWebUINavigate } from '../hooks';
import { useProjectPath } from '../hooks/useRouteScope';
import { ProjectContext } from '../types/projectContext';
import BAIFormItem from './BAIFormItem';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICheckboxInput,
  BAINumberInput,
  BAITagsInput,
  BAITextInput,
  BAIModal,
  BAIModalProps,
  BAIScopedResourceGroupSelect,
  BAISkeleton,
  buildUpdateInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

interface FormValues {
  name: string;
  tags: string[];
  openToPublic: boolean;
  replicaCount: number;
  resourceGroup: string;
}

/**
 * Explicit project prop contract (ADR-0001), expressed as a discriminated
 * union rather than a runtime check: the page decides the project context and
 * this modal never reads the ambient current project.
 *
 * - **Create** (`deploymentFrgmt` absent): a deployment is always created
 *   inside one project, and creation is offered only from the project-scoped
 *   user menu — so `project` is required and non-null. There is no in-modal
 *   selector and no "missing project" error path; the create mutation's
 *   `projectId` is exactly this project's id and the resource-group
 *   options are scoped to it.
 * - **Edit** (`deploymentFrgmt` present): the deployment already belongs to a
 *   project, so `project` is not accepted at all.
 */
type DeploymentSettingModalProjectProps =
  | {
      /** Edit-only call site: no project is accepted. */
      deploymentFrgmt: DeploymentSettingModal_deployment$key;
      project?: never;
    }
  | {
      /**
       * Project-scoped call site: may open in create mode (fragment absent)
       * or edit mode (fragment present), and therefore must supply a project.
       */
      deploymentFrgmt?: DeploymentSettingModal_deployment$key | null;
      project: ProjectContext;
    };

/** The first revision `createModelDeployment` takes with the deployment. */
export type DeploymentInitialRevisionInput =
  DeploymentSettingModalCreateMutation['variables']['input']['initialRevision'];

/**
 * The window of a model deployment create: the revision modal in its
 * first-revision mode, around the deployment's own settings.
 */
export interface DeploymentFirstRevisionModalProps {
  /** Props of the window itself, passed on to its modal. */
  modalProps: BAIModalProps;
  project: ProjectContext;
  /** UUID of the chosen resource group; unset until one is chosen. */
  resourceGroupId?: string;
  /** The deployment settings shown above the revision's inputs. */
  header: React.ReactNode;
  /** The deployment settings shown below the revision's inputs. */
  footer: React.ReactNode;
  confirmLoading: boolean;
  /** Why the server rejected the last create, if it did. */
  refusal?: unknown;
  /** Rejects when a deployment setting is invalid. */
  validateSettings: () => Promise<unknown>;
  /** Called with the revision input once the user confirms it. */
  onSubmit: (initialRevision: DeploymentInitialRevisionInput) => void;
  onCancel: () => void;
}

export type DeploymentSettingModalProps = BAIModalProps & {
  onRequestClose: (success: boolean) => void;
  /**
   * The window of a create, which collects `initialRevision` for
   * `createModelDeployment`. Without it a create cannot be submitted.
   */
  FirstRevisionModal?: React.ComponentType<DeploymentFirstRevisionModalProps>;
} & DeploymentSettingModalProjectProps;

// Bridge for `BAIFormItem name="openToPublic" valuePropName="checked"`: the
// form engine injects `checked` + `onChange`, Astryx CheckboxInput wants
// `value` + value-first `onChange`.
const PublicCheckbox: React.FC<{
  checked?: boolean;
  onChange?: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, disabled }) => {
  'use memo';
  return (
    <BAICheckboxInput
      value={checked ?? false}
      onChange={(next) => onChange?.(next)}
      disabled={disabled}
    >
      {label}
    </BAICheckboxInput>
  );
};

const DeploymentSettingModal: React.FC<DeploymentSettingModalProps> = ({
  deploymentFrgmt,
  project,
  onRequestClose,
  FirstRevisionModal,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const [form] = Form.useForm<FormValues>();
  // A create splits its settings around the first revision's inputs, so they
  // live in two forms: `form` above them and the footer form below.
  const footerFormRef = useRef<FormInstance<FormValues>>(null);
  const resourceGroupId = Form.useWatch('resourceGroup', form);
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const { message } = App.useApp();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  // Why the create failed, shown in the create window.
  const [refusal, setRefusal] = useState<unknown>(null);

  const deployment = useFragment(
    graphql`
      fragment DeploymentSettingModal_deployment on Deployment {
        id
        entityId
        name
        tags
        openToPublic
        replicaCount
        desiredReplicaCount
        managedBy
        resourceGroup {
          id
          name
        }
      }
    `,
    deploymentFrgmt ?? null,
  );

  const currentResourceGroup = deployment?.resourceGroup?.name ?? '';

  // A project with a single resource group gets it chosen on a create.
  const relayEnvironment = useRelayEnvironment();
  const createProjectId =
    baiModalProps.open && !deploymentFrgmt ? project?.id : undefined;
  useEffect(() => {
    if (!createProjectId) return;
    const subscription = fetchQuery<DeploymentSettingModalResourceGroupsQuery>(
      relayEnvironment,
      graphql`
        query DeploymentSettingModalResourceGroupsQuery($projectId: UUID!) {
          scopedResourceGroups(
            scope: { projectIds: [$projectId] }
            filter: { isActive: true }
            limit: 2
          ) {
            items {
              id
              entityId
            }
          }
        }
      `,
      { projectId: createProjectId },
    ).subscribe({
      next: (response) => {
        const items = response.scopedResourceGroups?.items ?? [];
        if (items.length === 1 && !form.getFieldValue('resourceGroup')) {
          form.setFieldValue('resourceGroup', items[0].entityId);
        }
      },
      // Without the answer the user picks the group.
      error: () => {},
    });
    return () => subscription.unsubscribe();
  }, [createProjectId, relayEnvironment, form]);

  const [commitCreate, isCreating] =
    useMutation<DeploymentSettingModalCreateMutation>(graphql`
      mutation DeploymentSettingModalCreateMutation(
        $input: CreateModelDeploymentInput!
      ) {
        createModelDeployment(input: $input) {
          id
          entityId
        }
      }
    `);

  const [commitUpdate, isUpdating] =
    useMutation<DeploymentSettingModalUpdateMutation>(graphql`
      mutation DeploymentSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateDeploymentInput!
      ) {
        updateDeployment(id: $id, input: $input) {
          id
          name
          tags
          openToPublic
          replicaCount
          desiredReplicaCount
          updatedAt
        }
      }
    `);

  // The server takes a model deployment's name through this mutation only.
  const [commitModelUpdate, isUpdatingModel] =
    useMutation<DeploymentSettingModalModelUpdateMutation>(graphql`
      mutation DeploymentSettingModalModelUpdateMutation(
        $id: UUID!
        $input: UpdateModelDeploymentInput!
      ) {
        updateModelDeployment(id: $id, input: $input) {
          id
          deployment {
            id
            name
            updatedAt
          }
        }
      }
    `);

  const initialValues: FormValues | undefined = deployment
    ? {
        name: deployment.name,
        tags: deployment.tags.flatMap((tag) =>
          tag
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        ),
        openToPublic: deployment.openToPublic,
        replicaCount: deployment.replicaCount,
        resourceGroup: deployment.resourceGroup?.id ?? '',
      }
    : undefined;

  const showFieldErrors = (err: unknown) => {
    const fieldErrors = getFormFieldErrors(err, {
      mapPath: (path) =>
        path[0] === 'resourceGroupId' ? ['resourceGroup'] : path,
    });
    form.setFields(fieldErrors);
    if (!deployment) footerFormRef.current?.setFields(fieldErrors);
  };

  const handleUpdate = (values: FormValues) => {
    if (!deployment) return;
    const { resourceGroup: _resourceGroup, ...editable } = values;
    const { resourceGroup: _initialResourceGroup, ...initialEditable } =
      initialValues ?? ({} as FormValues);
    const changes = buildUpdateInput(initialEditable, editable);
    const newName =
      deployment.managedBy === 'MODEL_DEPLOYMENT' ? changes.name : undefined;
    const input = newName === undefined ? changes : _.omit(changes, 'name');

    const updateRest = () =>
      commitUpdate({
        variables: { id: deployment.entityId, input },
        onCompleted: (_response, errors) => {
          if (errors && errors.length > 0) {
            if (newName !== undefined) {
              message.warning(t('deployment.OnlyNameSaved'));
            }
            message.error(
              errors.map((e) => e.message).join('\n') ||
                t('deployment.FailedToUpdateDeployment'),
            );
            return;
          }
          message.success(t('deployment.DeploymentUpdated'));
          onRequestClose(true);
        },
        onError: (err) => {
          if (newName !== undefined) {
            message.warning(t('deployment.OnlyNameSaved'));
          }
          showFieldErrors(err);
          message.error(
            getErrorMessage(err, t('deployment.FailedToUpdateDeployment')),
          );
        },
      });

    if (newName === undefined) {
      updateRest();
      return;
    }
    // The name goes first: when it is refused, nothing has been saved.
    commitModelUpdate({
      variables: { id: deployment.entityId, input: { name: newName } },
      onCompleted: (_response, errors) => {
        if (errors && errors.length > 0) {
          message.error(
            errors.map((e) => e.message).join('\n') ||
              t('deployment.FailedToUpdateDeployment'),
          );
          return;
        }
        if (!_.isEmpty(input)) {
          updateRest();
          return;
        }
        message.success(t('deployment.DeploymentUpdated'));
        onRequestClose(true);
      },
      onError: (err) => {
        showFieldErrors(err);
        message.error(
          getErrorMessage(err, t('deployment.FailedToUpdateDeployment')),
        );
      },
    });
  };

  const handleCreate = (
    values: FormValues,
    initialRevision: DeploymentInitialRevisionInput,
  ) => {
    // Edit mode passes no project, and the compiler reads the closure value
    // while rendering, so check it here before reading `id`.
    if (!project) return;
    setRefusal(null);
    commitCreate({
      variables: {
        input: {
          projectId: project.id,
          resourceGroupId: values.resourceGroup,
          name: values.name,
          tags: values.tags?.length ? values.tags : null,
          openToPublic: values.openToPublic,
          replicaCount: values.replicaCount,
          initialRevision,
        },
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          setRefusal(errors[0]);
          return;
        }
        const created = response?.createModelDeployment;
        if (!created) {
          setRefusal(new Error(t('deployment.FailedToCreateDeployment')));
          return;
        }
        message.success(t('deployment.DeploymentCreated'));
        onRequestClose(true);
        navigate(buildProjectPath(`deployments/${created.entityId}`));
      },
      onError: (err) => {
        // The window stays open with what was entered.
        setRefusal(err);
        showFieldErrors(err);
      },
    });
  };

  const handleOk = () => {
    form
      .validateFields()
      .then(handleUpdate)
      .catch(() => {});
  };

  const nameField = (
    <BAIFormItem
      name="name"
      label={t('deployment.DeploymentName')}
      tooltip={t('deployment.DeploymentNameTooltip')}
      rules={[
        { required: true, message: t('deployment.NameRequired') },
        {
          // An existing over-long name stays saveable, so other fields can
          // still be edited; only a new or changed name is capped.
          validator: (_rule: unknown, value?: string) =>
            !value ||
            value === deployment?.name ||
            [...value].length <= DEPLOYMENT_NAME_MAX_LENGTH
              ? Promise.resolve()
              : Promise.reject(
                  t('deployment.NameMaxLength', {
                    max: DEPLOYMENT_NAME_MAX_LENGTH,
                  }),
                ),
        },
      ]}
    >
      <BAITextInput
        aria-label={t('deployment.DeploymentName')}
        placeholder={t('deployment.NamePlaceholder')}
      />
    </BAIFormItem>
  );
  const settingsFields = (
    <>
      <BAIFormItem
        name="replicaCount"
        label={t('deployment.DesiredReplicas')}
        tooltip={t('deployment.DesiredReplicasTooltip')}
        rules={[
          {
            required: true,
            message: t('deployment.DesiredReplicasRequired'),
          },
        ]}
      >
        <BAINumberInput
          width="100%"
          aria-label={t('deployment.DesiredReplicas')}
          min={deployment ? 0 : 1}
        />
      </BAIFormItem>
      <BAIFormItem
        name="tags"
        label={t('deployment.Tags')}
        tooltip={t('deployment.TagsTooltip')}
      >
        {/* `tokenSeparators` is what the placeholder ("Enter tags,
                separated by commas") promises. */}
        <BAITagsInput
          aria-label={t('deployment.Tags')}
          placeholder={t('deployment.TagsPlaceholder')}
          tokenSeparators={[',', ' ']}
        />
      </BAIFormItem>
      {/* TODO(needs-backend): the manager currently rejects changes to
              openToPublic after a deployment is created, so the field is
              forced read-only in edit mode. Drop the `disabled` prop and the
              `extra` note once the backend supports updating this setting. */}
      <BAIFormItem
        name="openToPublic"
        valuePropName="checked"
        label={t('deployment.OpenToPublic')}
        tooltip={t('deployment.OpenToPublicTooltip')}
        // The constraint is field-level metadata, not an explanation of a
        // disabled control: it already holds while creating, when nothing
        // is disabled yet. So it sits in the same `extra` slot as Resource
        // Group's identical note above instead of CheckboxInput's
        // `disabledMessage`, which only surfaces on hover of an
        // already-disabled control and so never reached create mode.
        extra={t('deployment.OpenToPublicCannotBeChanged')}
      >
        <PublicCheckbox
          label={t('deployment.Public')}
          disabled={!!deployment}
        />
      </BAIFormItem>
    </>
  );
  const formStyle = { marginTop: token('--spacing-2') };
  const createInitialValues = {
    openToPublic: false,
    replicaCount: 1,
    tags: [],
  };

  if (!deployment && FirstRevisionModal && project) {
    return (
      <FirstRevisionModal
        modalProps={baiModalProps}
        project={project}
        resourceGroupId={resourceGroupId}
        confirmLoading={isCreating}
        refusal={refusal}
        header={
          <Form<FormValues> form={form} layout="vertical" style={formStyle}>
            {nameField}
            <BAIFormItem
              name="resourceGroup"
              label={t('modelStore.ResourceGroup')}
              tooltip={t('modelStore.ResourceGroupTooltip')}
              rules={[{ required: true }]}
              extra={t('deployment.ResourceGroupCannotBeChanged')}
            >
              <BAIScopedResourceGroupSelect
                label={t('modelStore.ResourceGroup')}
                isLabelHidden
                scope={{ projectIds: project ? [project.id] : [] }}
                filter={{ isActive: true }}
              />
            </BAIFormItem>
          </Form>
        }
        footer={
          <Form<FormValues>
            ref={footerFormRef}
            layout="vertical"
            initialValues={createInitialValues}
            style={formStyle}
          >
            {settingsFields}
          </Form>
        }
        validateSettings={() =>
          Promise.all([
            form.validateFields(),
            footerFormRef.current?.validateFields(),
          ])
        }
        onSubmit={(initialRevision) =>
          handleCreate(
            {
              ...form.getFieldsValue(),
              ...footerFormRef.current?.getFieldsValue(),
            },
            initialRevision,
          )
        }
        onCancel={() => {
          setRefusal(null);
          onRequestClose(false);
        }}
      />
    );
  }

  return (
    <BAIModal
      {...baiModalProps}
      title={
        deployment
          ? t('deployment.EditDeployment')
          : t('deployment.CreateDeployment')
      }
      onCancel={() => onRequestClose(false)}
      width={520}
      confirmLoading={isUpdating || isUpdatingModel}
      okText={deployment ? t('button.Save') : t('button.Create')}
      okButtonProps={{ disabled: !deployment }}
      onOk={handleOk}
    >
      <Suspense fallback={<BAISkeleton />}>
        <Form<FormValues>
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={initialValues ?? createInitialValues}
          style={formStyle}
        >
          {nameField}
          {deployment ? (
            <BAIFormItem
              label={t('modelStore.ResourceGroup')}
              tooltip={t('modelStore.ResourceGroupTooltip')}
              required
              // PILOT-DECISION: the extra note used antd
              // `Typography.Text type="warning"` — Astryx Text has no warning
              // TextColor, and BAIFormItem's `extra` slot already renders in
              // secondary color, so the warning tint is dropped and the plain
              // string is passed (defaults-first; a Banner would over-signal a
              // static informational note).
              extra={t('deployment.ResourceGroupCannotBeChanged')}
            >
              {currentResourceGroup ? (
                <Text>{currentResourceGroup}</Text>
              ) : (
                <Text color="secondary">—</Text>
              )}
            </BAIFormItem>
          ) : null}
          {settingsFields}
        </Form>
      </Suspense>
    </BAIModal>
  );
};

export default DeploymentSettingModal;
