/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminModelCardSettingModalCreateMutation } from '../../../__generated__/AdminModelCardSettingModalCreateMutation.graphql';
import type { AdminModelCardSettingModalFragment$key } from '../../../__generated__/AdminModelCardSettingModalFragment.graphql';
import type { AdminModelCardSettingModalUpdateMutation } from '../../../__generated__/AdminModelCardSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import FolderCreateModal from '../../../components/FolderCreateModal';
import FolderLink from '../../../components/FolderLink';
import VFolderNodeIdenticonV2 from '../../../components/VFolderNodeIdenticonV2';
import { Form, type FormInstance } from '../../../form-engine';
import { toProjectContext } from '../../../types/projectContext';
import { Banner } from '@lablup/ui-common/Banner';
import {
  BAIButton,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAIProjectVfolderSelect,
  type BAIProjectVfolderSelectRef,
  convertToUUID,
  useBAILogger,
  BAISelect,
  BAITagsInput,
  BAITextArea,
  BAITextInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { PlusIcon } from 'lucide-react';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

type FormInputType = {
  name: string;
  vfolderId: string;
  author?: string;
  title?: string;
  modelVersion?: string;
  description?: string;
  task?: string;
  category?: string;
  architecture?: string;
  framework?: string[];
  label?: string[];
  license?: string;
  readme?: string;
  accessLevel: string;
};

interface AdminModelCardSettingModalProps extends BAIModalProps {
  modelCardFrgmt?: AdminModelCardSettingModalFragment$key | null | undefined;
  modelStoreProject?: {
    id: string | null | undefined;
    name: string | null | undefined;
  } | null;
  onRequestClose?: (success: boolean) => void;
}

const AdminModelCardSettingModal: React.FC<AdminModelCardSettingModalProps> = ({
  modelCardFrgmt,
  modelStoreProject,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();
  const formRef = useRef<FormInstance<FormInputType>>(null);
  const vfolderSelectRef = useRef<BAIProjectVfolderSelectRef>(null);
  const [isOpenCreateFolderModal, setIsOpenCreateFolderModal] = useState(false);

  const modelCard = useFragment(
    graphql`
      fragment AdminModelCardSettingModalFragment on ModelCardV2 {
        id
        entityId
        name
        vfolderId
        vfolder {
          metadata {
            name
          }
          ...VFolderNodeIdenticonV2Fragment
        }
        projectId
        readme
        accessLevel
        metadata {
          author
          title
          modelVersion
          description
          task
          category
          architecture
          framework
          label
          license
        }
      }
    `,
    modelCardFrgmt,
  );

  const isEditMode = !!modelCard;

  // `name` is nullable, so gate on the same condition `toProjectContext`
  // applies — otherwise the form stays enabled while the context is null.
  const modelStoreProjectContext = toProjectContext(modelStoreProject ?? {});
  const isModelStoreProjectResolved = modelStoreProjectContext !== null;

  const [commitCreateModelCard, isCreateInFlight] =
    useMutation<AdminModelCardSettingModalCreateMutation>(graphql`
      mutation AdminModelCardSettingModalCreateMutation(
        $input: CreateModelCardV2Input!
      ) {
        adminCreateModelCardV2(input: $input) {
          modelCard {
            id
          }
        }
      }
    `);

  const [commitUpdateModelCard, isUpdateInFlight] =
    useMutation<AdminModelCardSettingModalUpdateMutation>(graphql`
      mutation AdminModelCardSettingModalUpdateMutation(
        $input: UpdateModelCardV2Input!
      ) {
        updateModelCardV2(input: $input) {
          modelCard {
            id
            name
            accessLevel
            metadata {
              author
              title
              modelVersion
              description
              task
              category
              architecture
              framework
              label
              license
            }
            readme
            updatedAt
          }
        }
      }
    `);

  const initialValues: Partial<FormInputType> = modelCard
    ? {
        name: modelCard.name,
        vfolderId: modelCard.vfolderId,
        author: modelCard.metadata?.author || undefined,
        title: modelCard.metadata?.title || undefined,
        modelVersion: modelCard.metadata?.modelVersion || undefined,
        description: modelCard.metadata?.description || undefined,
        task: modelCard.metadata?.task || undefined,
        category: modelCard.metadata?.category || undefined,
        architecture: modelCard.metadata?.architecture || undefined,
        framework:
          modelCard.metadata?.framework?.length > 0
            ? [...modelCard.metadata.framework]
            : undefined,
        label:
          modelCard.metadata?.label?.length > 0
            ? [...modelCard.metadata.label]
            : undefined,
        license: modelCard.metadata?.license || undefined,
        readme: modelCard.readme || undefined,
        accessLevel: modelCard.accessLevel,
      }
    : {
        accessLevel: 'INTERNAL',
      };

  const buildMetadataInput = (values: FormInputType) => ({
    name: values.name,
    author: values.author || null,
    title: values.title || null,
    modelVersion: values.modelVersion || null,
    description: values.description || null,
    task: values.task || null,
    category: values.category || null,
    architecture: values.architecture || null,
    framework:
      values.framework && values.framework.length > 0 ? values.framework : [],
    label: values.label && values.label.length > 0 ? values.label : [],
    license: values.license || null,
    readme: values.readme || null,
    accessLevel: values.accessLevel as 'PUBLIC' | 'INTERNAL',
  });

  const handleMutationError = (error: Error) => {
    logger.error(error);
    const reason = getErrorMessage(error, t('general.ErrorOccurred'));
    if (reason.includes('unique')) {
      message.error(t('adminModelCard.UniqueConstraintViolation'));
    } else {
      message.error(reason);
    }
  };

  const handleOk = () => {
    formRef.current
      ?.validateFields()
      .then((values: FormInputType) => {
        const metadataInput = buildMetadataInput(values);

        if (isEditMode) {
          commitUpdateModelCard({
            variables: {
              input: {
                id: modelCard.entityId,
                ...metadataInput,
              },
            },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                logger.error(errors[0]);
                message.error(errors[0]?.message || t('general.ErrorOccurred'));
                return;
              }
              message.success(t('adminModelCard.ModelCardUpdated'));
              onRequestClose?.(true);
            },
            onError: handleMutationError,
          });
        } else {
          // Model cards are created ONLY in the resolved model-store project
          // (ADR-0001 / FR-3410 — the silent ambient-project fallback was
          // deleted). When the model-store project cannot be resolved, the
          // form is replaced by the ProjectNotFound alert and the OK button
          // is disabled, so this guard only narrows the type.
          if (!modelStoreProjectContext) {
            return;
          }
          commitCreateModelCard({
            variables: {
              input: {
                // `BAIProjectVfolderSelect` emits the folder's local id;
                // `vfolderId` is a `UUID!`.
                vfolderId: convertToUUID(values.vfolderId),
                // The model card must be created in the MODEL_STORE project —
                // the same project that backs the VFolder selector above.
                // TODO: model cards in the model-store project are slated to
                // become global cards. Once a query that can look up cards across
                // projects of multiple scopes is added, this will need to change.
                modelStoreProjectId: modelStoreProjectContext.id,
                ...metadataInput,
              },
            },
            onCompleted: (_data, errors) => {
              if (errors && errors.length > 0) {
                logger.error(errors[0]);
                message.error(errors[0]?.message || t('general.ErrorOccurred'));
                return;
              }
              message.success(t('adminModelCard.ModelCardCreated'));
              onRequestClose?.(true);
            },
            onError: handleMutationError,
          });
        }
      })
      .catch(() => undefined);
  };

  return (
    <>
      <BAIModal
        {...modalProps}
        title={
          isEditMode
            ? t('adminModelCard.EditModelCard')
            : t('adminModelCard.CreateModelCard')
        }
        onCancel={() => {
          onRequestClose?.(false);
        }}
        okText={isEditMode ? t('button.Save') : t('button.Create')}
        onOk={handleOk}
        okButtonProps={{
          ...modalProps.okButtonProps,
          loading: isCreateInFlight || isUpdateInFlight,
          disabled:
            !isModelStoreProjectResolved || modalProps.okButtonProps?.disabled,
        }}
      >
        {!modelStoreProjectContext ? (
          <Banner
            role="alert"
            status="error"
            title={t('modelStore.ProjectNotFound')}
            description={t('modelStore.ProjectNotFoundDescription')}
          />
        ) : (
          <Form ref={formRef} layout="vertical" initialValues={initialValues}>
            <BAIFormItem
              name="name"
              label={t('adminModelCard.Name')}
              tooltip={t('adminModelCard.NameTooltip')}
              rules={[
                {
                  required: true,
                  message: t('adminModelCard.NameRequired'),
                },
              ]}
            >
              <BAITextInput aria-label={t('adminModelCard.Name')} />
            </BAIFormItem>

            {isEditMode ? (
              <BAIFormItem label={t('adminModelCard.ModelStorageFolder')}>
                <BAIFlex gap="xs" align="center">
                  {modelCard.vfolder && (
                    <VFolderNodeIdenticonV2
                      vfolderNodeIdenticonFrgmt={modelCard.vfolder}
                    />
                  )}
                  <FolderLink
                    folderId={modelCard.vfolderId}
                    folderName={
                      modelCard.vfolder?.metadata?.name ?? modelCard.vfolderId
                    }
                  />
                </BAIFlex>
              </BAIFormItem>
            ) : (
              <BAIFormItem
                label={t('adminModelCard.ModelStorageFolder')}
                required
              >
                <BAIFlex gap="xs" align="center">
                  <Suspense
                    fallback={
                      <BAITextInput
                        value=""
                        aria-label={t('adminModelCard.ModelStorageFolder')}
                        disabled
                        controlStyle={{ flex: 1 }}
                      />
                    }
                  >
                    <BAIFormItem
                      name="vfolderId"
                      noStyle
                      rules={[
                        {
                          required: true,
                          message: t('adminModelCard.VFolderRequired'),
                        },
                      ]}
                    >
                      <BAIProjectVfolderSelect
                        ref={vfolderSelectRef}
                        label={t('adminModelCard.ModelStorageFolder')}
                        isLabelHidden
                        excludeDeleted
                        projectId={modelStoreProjectContext.id}
                      />
                    </BAIFormItem>
                  </Suspense>
                  {/* The folder-creation modal below targets the model-store
                      project explicitly (ADR-0001), so no ambient project
                      switch is needed before opening it. */}
                  <BAIButton
                    icon={<PlusIcon />}
                    onClick={() => setIsOpenCreateFolderModal(true)}
                  />
                </BAIFlex>
              </BAIFormItem>
            )}

            <BAIFormItem
              name="author"
              label={t('adminModelCard.Author')}
              tooltip={t('adminModelCard.AuthorTooltip')}
            >
              <BAITextInput aria-label={t('adminModelCard.Author')} />
            </BAIFormItem>

            <BAIFormItem
              name="title"
              label={t('adminModelCard.Title')}
              tooltip={t('adminModelCard.TitleTooltip')}
            >
              <BAITextInput aria-label={t('adminModelCard.Title')} />
            </BAIFormItem>

            <BAIFormItem
              name="modelVersion"
              label={t('adminModelCard.ModelVersion')}
              tooltip={t('adminModelCard.ModelVersionTooltip')}
            >
              <BAITextInput aria-label={t('adminModelCard.ModelVersion')} />
            </BAIFormItem>

            <BAIFormItem
              name="description"
              label={t('adminModelCard.Description')}
              tooltip={t('adminModelCard.DescriptionTooltip')}
            >
              <BAITextArea
                aria-label={t('adminModelCard.Description')}
                rows={3}
              />
            </BAIFormItem>

            <BAIFormItem
              name="task"
              label={t('adminModelCard.Task')}
              tooltip={t('adminModelCard.TaskTooltip')}
            >
              <BAITextInput
                aria-label={t('adminModelCard.Task')}
                placeholder={t('adminModelCard.TaskPlaceholder')}
              />
            </BAIFormItem>

            <BAIFormItem
              name="category"
              label={t('adminModelCard.Category')}
              tooltip={t('adminModelCard.CategoryTooltip')}
            >
              <BAITextInput
                aria-label={t('adminModelCard.Category')}
                placeholder={t('adminModelCard.CategoryPlaceholder')}
              />
            </BAIFormItem>

            <BAIFormItem
              name="architecture"
              label={t('adminModelCard.Architecture')}
              tooltip={t('adminModelCard.ArchitectureTooltip')}
            >
              <BAITextInput aria-label={t('adminModelCard.Architecture')} />
            </BAIFormItem>

            <BAIFormItem
              name="framework"
              label={t('adminModelCard.Framework')}
              tooltip={t('adminModelCard.FrameworkTooltip')}
            >
              <BAITagsInput
                tokenSeparators={[',', ' ']}
                aria-label={t('adminModelCard.Framework')}
                placeholder={t('adminModelCard.AddFramework')}
              />
            </BAIFormItem>

            <BAIFormItem
              name="label"
              label={t('adminModelCard.Label')}
              tooltip={t('adminModelCard.LabelTooltip')}
            >
              <BAITagsInput
                tokenSeparators={[',', ' ']}
                aria-label={t('adminModelCard.Label')}
                placeholder={t('adminModelCard.AddLabel')}
              />
            </BAIFormItem>

            <BAIFormItem
              name="license"
              label={t('adminModelCard.License')}
              tooltip={t('adminModelCard.LicenseTooltip')}
            >
              <BAITextInput aria-label={t('adminModelCard.License')} />
            </BAIFormItem>

            <BAIFormItem
              name="readme"
              label={t('adminModelCard.Readme')}
              tooltip={t('adminModelCard.ReadmeTooltip')}
            >
              <BAITextArea aria-label={t('adminModelCard.Readme')} rows={6} />
            </BAIFormItem>

            <BAIFormItem
              name="accessLevel"
              label={t('adminModelCard.AccessLevel')}
              tooltip={t('adminModelCard.AccessLevelTooltip')}
              rules={[
                {
                  required: true,
                  message: t('adminModelCard.AccessLevelRequired'),
                },
              ]}
            >
              <BAISelect
                showSearch={false}
                aria-label={t('adminModelCard.AccessLevel')}
                options={[
                  {
                    value: 'INTERNAL',
                    label: t('adminModelCard.Private'),
                  },
                  {
                    value: 'PUBLIC',
                    label: t('adminModelCard.Public'),
                  },
                ]}
              />
            </BAIFormItem>
          </Form>
        )}
      </BAIModal>
      {/* Model folders are created in the model-store project, never the
          ambient one. */}
      <FolderCreateModal
        open={isOpenCreateFolderModal}
        autoMountScopeType="PROJECT"
        project={modelStoreProjectContext}
        showProjectSelect
        projectSelectTooltip={t('data.folders.TargetProjectFixedToModelStore')}
        initialValidate={true}
        folderType="model_project"
        onRequestClose={(result) => {
          setIsOpenCreateFolderModal(false);
          if (result) {
            formRef.current?.setFieldsValue({
              vfolderId: result.entityId,
            });
            vfolderSelectRef.current?.refetch();
          }
        }}
      />
    </>
  );
};

export default AdminModelCardSettingModal;
