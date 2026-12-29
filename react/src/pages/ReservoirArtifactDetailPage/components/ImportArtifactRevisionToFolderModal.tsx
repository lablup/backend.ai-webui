/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ImportArtifactRevisionToFolderModalArtifactRevisionFragment$key } from '../../../__generated__/ImportArtifactRevisionToFolderModalArtifactRevisionFragment.graphql';
import { ImportArtifactRevisionToFolderModalModelStoreProjectsFragment$key } from '../../../__generated__/ImportArtifactRevisionToFolderModalModelStoreProjectsFragment.graphql';
import { ImportArtifactRevisionToFolderModalMutation } from '../../../__generated__/ImportArtifactRevisionToFolderModalMutation.graphql';
import { App } from '../../../app-shim';
import FolderCreateModal from '../../../components/FolderCreateModal';
import { Form, FormInstance } from '../../../form-engine';
import { toProjectContext } from '../../../types/projectContext';
import { Banner } from '@lablup/ui-common/Banner';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAIScopedVFolderSelect,
  BAIScopedVFolderSelectRef,
  notDeletedVFolderFilter,
  useBAILogger,
  useToggle,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

export interface ImportArtifactRevisionToFolderModalProps extends Omit<
  BAIModalProps,
  'onOk'
> {
  selectedArtifactRevisionFrgmt: ImportArtifactRevisionToFolderModalArtifactRevisionFragment$key;
  /**
   * Every model-store project the page resolved (ADR-0001, FR-3415 —
   * derive-from-resource tier). An artifact import always lands in the model
   * store, never in the ambient current project, so the destination is picked
   * from this list. Previously the modal read the ambient project and offered
   * a "Change Project" confirmation that WROTE the global selection; both are
   * gone. When several model-store projects exist the in-modal selector is
   * how the user chooses between them.
   */
  modelStoreProjectsFrgmt?: ImportArtifactRevisionToFolderModalModelStoreProjectsFragment$key;
  onOk?: (
    e: React.MouseEvent<HTMLElement>,
    tasks: {
      /** Relay `id` of the revision. */
      revisionId: string;
      version: string;
      artifact: {
        id: string;
        name: string;
      };
    }[],
    vfolderId: string,
  ) => void;
}

type ImportArtifactRevisionToFolderModalInput = {
  vfolderId: string;
};

const ImportArtifactRevisionToFolderModal = ({
  selectedArtifactRevisionFrgmt,
  modelStoreProjectsFrgmt,
  onOk,
  ...modalProps
}: ImportArtifactRevisionToFolderModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const { message } = App.useApp();

  const formRef =
    useRef<FormInstance<ImportArtifactRevisionToFolderModalInput>>(null);
  const vfolderSelectRef = useRef<BAIScopedVFolderSelectRef>(null);
  const [isOpenCreateModal, { toggle: toggleIsOpenCreateModal }] =
    useToggle(false);

  const { logger } = useBAILogger();

  const selectedArtifactRevisions = useFragment(
    graphql`
      fragment ImportArtifactRevisionToFolderModalArtifactRevisionFragment on ArtifactRevision
      @relay(plural: true) {
        id @required(action: THROW)
        fieldId
        version
      }
    `,
    selectedArtifactRevisionFrgmt,
  );

  const modelStoreProjects = useFragment(
    graphql`
      fragment ImportArtifactRevisionToFolderModalModelStoreProjectsFragment on Project
      @relay(plural: true) {
        entityId
        name
      }
    `,
    modelStoreProjectsFrgmt,
  );

  const modelStoreProjectOptions = _.map(modelStoreProjects, (project) => ({
    label: project.name,
    value: project.entityId,
  }));

  // ADR-0001: the destination project comes exclusively from the model-store
  // projects the page passed in. `undefined` falls back to the first one, so a
  // single-model-store deployment (the common case) needs no interaction while
  // the choice stays visible on screen.
  const [pickedProjectId, setPickedProjectId] = useState<string | undefined>();
  const destinationProject =
    _.find(
      modelStoreProjects,
      (project) => project.entityId === pickedProjectId,
    ) ?? modelStoreProjects?.[0];

  const [importRevisions, isInflightImportArtifacts] =
    useMutation<ImportArtifactRevisionToFolderModalMutation>(graphql`
      mutation ImportArtifactRevisionToFolderModalMutation(
        $input: PartialBulkImportArtifactRevisionInput!
      ) {
        partialBulkImportArtifactRevision(input: $input) {
          successes {
            id
            fieldId
            version
            ...BAIArtifactStatusBadgeFragment
            artifact {
              id
              entityId
              name
            }
          }
          failed {
            id
            message
          }
        }
      }
    `);

  return (
    <>
      <BAIModal
        title={t('importArtifactRevisionToFolderModal.ImportToFolder')}
        okText={t('importArtifactRevisionToFolderModal.Import')}
        centered
        {...modalProps}
        okButtonProps={{
          loading: isInflightImportArtifacts,
          disabled:
            isInflightImportArtifacts || _.isEmpty(selectedArtifactRevisions),
        }}
        onOk={(e) => {
          formRef.current
            ?.validateFields()
            .then((values) => {
              if (_.isEmpty(selectedArtifactRevisions)) {
                message.error(
                  t('importArtifactRevisionToFolderModal.NoArtifactsSelected'),
                );
                return;
              }

              importRevisions({
                variables: {
                  input: {
                    items: selectedArtifactRevisions.map((revision) => ({
                      id: revision.fieldId,
                      input: {
                        targetVfolderId: values.vfolderId || null,
                        force: true,
                      },
                    })),
                  },
                },
                onCompleted: (res, errors) => {
                  if (errors && errors.length > 0) {
                    errors.forEach((err) =>
                      message.error(
                        err.message ??
                          t(
                            'importArtifactRevisionToFolderModal.FailedToImport',
                          ),
                      ),
                    );
                    return;
                  }
                  const { successes, failed } =
                    res.partialBulkImportArtifactRevision;
                  failed.forEach((failure) =>
                    message.error(
                      `${
                        selectedArtifactRevisions.find(
                          (revision) => revision.fieldId === failure.id,
                        )?.version ?? failure.id
                      }: ${failure.message}`,
                    ),
                  );
                  if (successes.length === 0) {
                    if (failed.length === 0) {
                      message.error(
                        t('importArtifactRevisionToFolderModal.FailedToImport'),
                      );
                    }
                    return;
                  }
                  message.success(
                    t(
                      'importArtifactRevisionToFolderModal.SuccessfullyImported',
                    ),
                  );
                  const tasks = successes.map((revision) => ({
                    revisionId: revision.id,
                    version: revision.version,
                    artifact: {
                      id: revision.artifact?.entityId ?? '',
                      name: revision.artifact?.name ?? '',
                    },
                  }));
                  onOk?.(e, tasks, values.vfolderId);
                },
                onError: (error) => {
                  message.error(
                    getErrorMessage(
                      error,
                      t('importArtifactRevisionToFolderModal.FailedToImport'),
                    ),
                  );
                },
              });
            })
            .catch((error) => {
              logger.error(
                'ImportArtifactRevisionToFolderModal: Form validation failed',
                {
                  error,
                },
              );
            });
        }}
      >
        <Form
          ref={formRef}
          layout="vertical"
          preserve={false}
          validateTrigger={['onChange', 'onBlur']}
        >
          <BAIFlex direction="column" align="stretch">
            {/* antd `Alert` → `Banner` (MAPPING §4): `type` → `status`,
                `showIcon` dropped (Banner always renders its status icon). */}
            <Banner
              role="alert"
              status="warning"
              title={t('importArtifactRevisionToFolderModal.OverwriteWarning')}
              style={{ marginBottom: token('--spacing-5') }}
            />
            {/* The destination project is chosen here, in the modal — the
                admin surface below must never mutate the global selection. */}
            <Form.Item
              label={t('importArtifactRevisionToFolderModal.ModelStoreProject')}
            >
              <BAISelect
                data-testid="import-artifact-model-store-project-select"
                value={destinationProject?.entityId ?? undefined}
                options={modelStoreProjectOptions}
                disabled={_.isEmpty(modelStoreProjectOptions)}
                status={
                  _.isEmpty(modelStoreProjectOptions) ? 'error' : undefined
                }
                tooltip={
                  _.isEmpty(modelStoreProjectOptions)
                    ? t(
                        'importArtifactRevisionToFolderModal.FailedToRetrieveModelStoreProject',
                      )
                    : undefined
                }
                popupMatchSelectWidth={false}
                onChange={(value) => {
                  setPickedProjectId(value as string);
                  // The folder list is scoped to the destination project;
                  // clear a selection made under the previous one.
                  formRef.current?.setFieldsValue({ vfolderId: undefined });
                }}
              />
            </Form.Item>
            <Form.Item
              label={t(
                'importArtifactRevisionToFolderModal.FolderMountForModelStore',
              )}
              name="vfolderId"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <BAIFlex gap="xs" align="center">
                <Form.Item name="vfolderId" noStyle>
                  <BAIScopedVFolderSelect
                    ref={vfolderSelectRef}
                    label={t(
                      'importArtifactRevisionToFolderModal.FolderMountForModelStore',
                    )}
                    isLabelHidden
                    filter={notDeletedVFolderFilter}
                    // Model-store project folders only; without a destination
                    // there is no scope to read, so the picker stays disabled.
                    // TODO(needs-backend): #11103 VFolderFilter has no ownership
                    // condition, so folders shared into the project also list.
                    isDisabled={!destinationProject?.entityId}
                    scope={{
                      projectIds: destinationProject
                        ? [destinationProject.entityId]
                        : [],
                    }}
                  />
                </Form.Item>
                <Tooltip
                  content={t(
                    'importArtifactRevisionToFolderModal.FailedToRetrieveModelStoreProject',
                  )}
                  isEnabled={!destinationProject?.entityId}
                >
                  <BAIButton
                    icon={<PlusIcon />}
                    data-testid="import-artifact-create-folder-button"
                    disabled={!destinationProject?.entityId}
                    onClick={() => {
                      toggleIsOpenCreateModal();
                    }}
                  />
                </Tooltip>
              </BAIFlex>
            </Form.Item>
          </BAIFlex>
        </Form>
      </BAIModal>
      <FolderCreateModal
        open={isOpenCreateModal}
        // ADR-0001: the new folder lands in the model-store project the user
        // picked above — the same project the folder list is filtered by.
        project={toProjectContext({
          id: destinationProject?.entityId,
          name: destinationProject?.name,
        })}
        initialValidate={true}
        folderType="model_project"
        onRequestClose={(result) => {
          toggleIsOpenCreateModal();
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

export default ImportArtifactRevisionToFolderModal;
