/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  FolderCreateModalAutoMountMutation,
  FolderCreateModalAutoMountMutation$data,
} from '../__generated__/FolderCreateModalAutoMountMutation.graphql';
import { FolderCreateModalAutoMountPermissionQuery } from '../__generated__/FolderCreateModalAutoMountPermissionQuery.graphql';
import { FolderCreateModalPermissionQuery } from '../__generated__/FolderCreateModalPermissionQuery.graphql';
import {
  FolderCreateModalProjectMutation,
  FolderCreateModalProjectMutation$data,
} from '../__generated__/FolderCreateModalProjectMutation.graphql';
// `Form.Item` IS `BAIFormItem` — the visual shell plus the engine binding.
import { Form, FormInstance, type Rule } from '../form-engine';
import { buildPath } from '../helper/pathBuilder';
import { useSuspendedBackendaiClient } from '../hooks';
import { useAccessibleProjects } from '../hooks/useAccessibleProjects';
import { useMyAppConfig } from '../hooks/useAppConfig';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { ProjectContext, ProjectContextOrNull } from '../types/projectContext';
import BAIFormItem from './BAIFormItem';
import ProjectSelectForAdminPage from './ProjectSelectForAdminPage';
// Keeps its antd-shaped contract until the ComplexSelector-based rebuild lands.
import StorageSelect from './StorageSelect';
import type { VFolderAutoMountScopeType } from './VFolderAutoMountSettingModal';
import './collapsible-section.css';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { Divider } from '@lablup/ui-common/Divider';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIModal,
  BAIQuestionIconWithTooltip,
  BAISelect,
  type BAIModalProps,
  useBAILogger,
  useErrorMessageResolver,
  useMutationWithPromise,
  BAICheckboxInput,
  BAIText,
  BAIRadioList,
  BAIRadioListItem,
  BAISwitch,
  BAITextInput,
  useIsRefreshFailed,
  BAIRefreshFailureNotice,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SKIP_PROJECT_FOLDER_CONFIRM_KEY = 'skip_project_folder_confirm';
const FOLDER_NAME_MAX_LENGTH = 64;
const MODAL_WIDTH = 650;

interface FolderCreateFormItemsType {
  name: string;
  host: string | undefined;
  group: string | undefined;
  usage_mode: 'general' | 'model';
  cloneable: boolean;
  auto_mount_enabled?: boolean;
  auto_mount_destination?: string;
  auto_mount_subpath?: string;
  auto_mount_permission?: 'READ_ONLY' | 'READ_WRITE' | 'RW_DELETE';
}

type FolderCreationResponse = NonNullable<
  FolderCreateModalProjectMutation$data['createVFolderInProject']
>['vfolder'];

type FolderAutoMountCreationResponse = NonNullable<
  FolderCreateModalAutoMountMutation$data['createVfolderAutoMount']
>['vfolderAutoMount'];

interface FolderCreateModalProps extends Omit<
  BAIModalProps,
  'isOpen' | 'onOpenChange'
> {
  /** App-level contract, kept: 9 consumers outside this area use it. */
  open?: boolean;
  onRequestClose: (
    response?: FolderCreationResponse,
    autoMountResponse?: FolderAutoMountCreationResponse,
  ) => void;
  /**
   * Explicit project prop contract (ADR-0001). The page decides the project
   * context; this modal never reads the ambient current project.
   *
   * Every folder is created as a project folder of this project.
   *
   * - Non-null: the folder is created in exactly this project; the selector
   *   is hidden unless `showProjectSelect` is set, and is never editable.
   * - `null` ("no ambient project context", e.g. super-admin pages): a
   *   required in-modal project selector is rendered and the mutation
   *   targets the project chosen there.
   */
  project: ProjectContextOrNull;
  /** With a non-null `project`, show it in a disabled project selector. */
  showProjectSelect?: boolean;
  /** Help text on the project selector's label; ignored while it is hidden. */
  projectSelectTooltip?: React.ReactNode;
  /** Targets the user may pick instead of `project`, which stays the default. */
  projectOptions?: Array<ProjectContext & { label: string }>;
  initialValidate?: boolean;
  initialValues?: Partial<FolderCreateFormItemsType>;
  /**
   * `'model_project'` locks usage_mode='model' and cloneable=true. Used by the
   * Model Store admin flow.
   */
  folderType?: 'model_project';
  /**
   * Optional banner above the form for caller-specific constraints,
   * rendered as an Astryx `Banner status="warning"`.
   */
  alertMessage?: React.ReactNode;
  /** Scope the folder's auto-mount is set on; the caller decides (ADR 0044). */
  autoMountScopeType?: VFolderAutoMountScopeType;
  /** The `USER` scope's user when it is not the caller, with an email for the notice. */
  autoMountUser?: { id: string; email?: string | null };
}

const autoMountPermissionQuery = graphql`
  query FolderCreateModalAutoMountPermissionQuery(
    $scopeType: String!
    $scopeId: UUID!
  ) {
    myScopePermissions(
      input: {
        target: {
          scopeType: $scopeType
          scopeId: $scopeId
          entityType: "vfolder_auto_mount"
        }
      }
    ) {
      item {
        permissions
      }
    }
  }
`;

const createPermissionQuery = graphql`
  query FolderCreateModalPermissionQuery($projectId: UUID!) {
    myScopePermissions(
      input: {
        target: {
          scopeType: "project"
          scopeId: $projectId
          entityType: "vfolder"
        }
      }
    ) {
      item {
        permissions
      }
    }
  }
`;

const FolderCreateModal: React.FC<FolderCreateModalProps> = ({
  onRequestClose,
  project,
  showProjectSelect = false,
  projectSelectTooltip,
  projectOptions,
  initialValidate = false,
  initialValues: initialValuesFromProps = {},
  folderType,
  alertMessage,
  autoMountScopeType = 'PROJECT',
  autoMountUser,
  ...modalProps
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const { logger } = useBAILogger();
  const { getErrorMessage } = useErrorMessageResolver();

  const formRef = useRef<FormInstance>(null);
  const baiClient = useSuspendedBackendaiClient();
  // ADR-0001: the target project comes exclusively from the `project` prop;
  // when it is `null`, the in-modal selector's choice is tracked here so
  // model-store gating follows it, never the ambient project.
  const [selectedProject, setSelectedProject] = useState<ProjectContext | null>(
    null,
  );
  const [pickedProjectId, setPickedProjectId] = useState<string | null>(null);
  const pickedProject = _.find(projectOptions, { id: pickedProjectId ?? '' });
  const hasProjectOptions = (projectOptions?.length ?? 0) > 1;
  const effectiveProject = pickedProject ?? project ?? selectedProject;
  const isProjectSelectVisible = project === null || showProjectSelect;

  const { personalProject } = useAccessibleProjects();
  // A general project's folders are visible to its members; the model-store
  // admin flow is excluded.
  const isSharedProject = (projectId: string | undefined) =>
    !!projectId &&
    projectId !== personalProject?.id &&
    folderType !== 'model_project';
  const isSharedTarget = isSharedProject(effectiveProject?.id);
  // Super-admins are not governed by project roles, so the check is skipped.
  const needsCreatePermission = (projectId: string | undefined) =>
    isSharedProject(projectId) && !baiClient?.is_superadmin;
  const createPermission = useCreatePermissionAnswer();
  const targetCreatePermission = needsCreatePermission(effectiveProject?.id)
    ? createPermission.answerFor(effectiveProject?.id)
    : undefined;

  // The press of Create whose validation is running; the latest one wins.
  const createPressRef = useRef<object | null>(null);
  const [isCreatePressed, setIsCreatePressed] = useState(false);
  const isWaitingForPermission =
    isCreatePressed &&
    needsCreatePermission(effectiveProject?.id) &&
    targetCreatePermission === undefined;
  const isCreateCheckFailed = targetCreatePermission === 'refreshFailed';
  const dropCreatePress = () => {
    createPressRef.current = null;
    setIsCreatePressed(false);
  };

  const [skipSharedFolderConfirmValue, setSkipSharedFolderConfirm] =
    useMyAppConfig<boolean>('userConfig', SKIP_PROJECT_FOLDER_CONFIRM_KEY);
  const skipSharedFolderConfirm = !!skipSharedFolderConfirmValue;
  // The validated values the visibility confirmation is asking about.
  const [valuesToConfirm, setValuesToConfirm] =
    useState<FolderCreateFormItemsType | null>(null);
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const { upsertNotification } = useSetBAINotification();

  const INITIAL_FORM_VALUES: FolderCreateFormItemsType = {
    name: '',
    host: undefined,
    group: project?.id,
    usage_mode: 'general',
    cloneable: false,
    auto_mount_enabled: false,
    auto_mount_destination: '',
    auto_mount_subpath: '.',
    auto_mount_permission: 'READ_WRITE',
  };

  const isFolderTypeLocked = folderType === 'model_project';
  // A picked target decides the auto-mount scope; otherwise the caller does.
  const isPersonalTarget = pickedProject
    ? pickedProject.id === personalProject?.id
    : autoMountScopeType === 'USER';
  const autoMountTarget = effectiveProject
    ? isPersonalTarget
      ? { scopeType: 'user', scopeId: autoMountUser?.id ?? baiClient.user_uuid }
      : { scopeType: 'project', scopeId: effectiveProject.id }
    : null;
  const autoMountTargetKey = autoMountTarget
    ? `${autoMountTarget.scopeType}:${autoMountTarget.scopeId}`
    : null;
  const [autoMountPermission, setAutoMountPermission] = useState<{
    key: string;
    canCreate: boolean | undefined;
  } | null>(null);
  // `undefined` while the check for the current target is in flight.
  const canSetAutoMount: boolean | undefined =
    autoMountPermission && autoMountPermission.key === autoMountTargetKey
      ? autoMountPermission.canCreate
      : undefined;
  const isAutoMountCheckFailed =
    !!autoMountPermission &&
    autoMountPermission.key === autoMountTargetKey &&
    autoMountPermission.canCreate === undefined;
  // When folderType narrows the form, these preset values override any
  // user-passed initialValues for the affected fields.
  const folderTypePreset: Partial<FolderCreateFormItemsType> | undefined =
    folderType === 'model_project'
      ? {
          usage_mode: 'model',
          cloneable: true,
        }
      : undefined;

  const mergedInitialValues: FolderCreateFormItemsType = {
    ...INITIAL_FORM_VALUES,
    ...initialValuesFromProps,
    ...folderTypePreset,
    // Fixed mode: the `project` prop wins over any caller `initialValues.group`.
    ...(project ? { group: project.id } : {}),
  };

  // The form snapshots `initialValues`, so `group` follows a later target here.
  const fixedTargetId = project ? effectiveProject?.id : undefined;
  useEffect(() => {
    if (fixedTargetId) formRef.current?.setFieldValue('group', fixedTargetId);
  }, [fixedTargetId]);

  // A press belongs to the target and the opening it was made in.
  useEffect(() => {
    return () => {
      createPressRef.current = null;
      setValuesToConfirm(null);
    };
  }, [effectiveProject?.id, modalProps.open]);

  // Access is gated server-side by project-scoped CREATE permission.
  const commitCreateInProjectMutation =
    useMutationWithPromise<FolderCreateModalProjectMutation>(graphql`
      mutation FolderCreateModalProjectMutation(
        $projectId: UUID!
        $input: CreateVFolderInScopeInput!
      ) {
        createVFolderInProject(projectId: $projectId, input: $input) {
          vfolder {
            id
            entityId
            vfolderStatus: status
            host
            metadata {
              name
              usageMode
              quotaScopeId
              cloneable
            }
            accessControl {
              permission
              ownershipType
            }
            ownership {
              userId
              projectId
              creatorEmail
            }
            ...BAINodeNotificationItemFragment @alias(as: "notificationFrgmt")
          }
        }
      }
    `);

  const commitCreateAutoMountMutation =
    useMutationWithPromise<FolderCreateModalAutoMountMutation>(graphql`
      mutation FolderCreateModalAutoMountMutation(
        $input: CreateVFolderAutoMountInput!
      ) {
        createVfolderAutoMount(input: $input) {
          vfolderAutoMount {
            id
          }
        }
      }
    `);

  const handleOk = async (values: FolderCreateFormItemsType) => {
    setIsCreating(true);
    await createFolder(values).finally(() => setIsCreating(false));
  };

  const createFolder = async (values: FolderCreateFormItemsType) => {
    const folderName = values.name;

    const wantsAutoMountSetting =
      // After a failed check the manager decides; a refusal is reported.
      (canSetAutoMount === true || isAutoMountCheckFailed) &&
      !!values.auto_mount_enabled;
    let vfolderResults: FolderCreationResponse | undefined;
    try {
      // Every folder starts read-only for shared users (#10647); the default
      // mount permission is changed from the share modal.
      vfolderResults = await commitCreateInProjectMutation({
        projectId: effectiveProject?.id ?? values.group ?? '',
        input: {
          name: folderName,
          host: values.host ?? null,
          cloneable: !!values.cloneable,
          usageMode: values.usage_mode === 'model' ? 'MODEL' : 'GENERAL',
          permission: 'READ_ONLY',
        },
      }).then((res) => res?.createVFolderInProject?.vfolder);
    } catch (error) {
      const errorDetail = Array.isArray(error)
        ? _.map(error, 'message').join('\n')
        : error instanceof Error
          ? getErrorMessage(error)
          : undefined;
      upsertNotification({
        key: `folder-create-failure-${folderName}-${Date.now()}`,
        // Without this the stack falls back to 'info' and a failure paints as
        // a blue notice (FR-3700).
        type: 'error',
        icon: 'folder',
        message: `${t('general.Folder')}: ${folderName}`,
        description: t('data.folders.FolderCreationFailed'),
        extraDescription: errorDetail,
        open: true,
      });
      logger.error(error);
      return;
    }

    let autoMountError: string | undefined;
    let autoMountResults: FolderAutoMountCreationResponse | undefined;
    if (wantsAutoMountSetting && vfolderResults && autoMountTarget) {
      // The folder exists by now; a refused auto-mount is reported, not undone.
      await commitCreateAutoMountMutation({
        input: {
          scope: {
            scopeType:
              autoMountTarget.scopeType === 'user' ? 'USER' : 'PROJECT',
            scopeId: autoMountTarget.scopeId,
          },
          vfolderId: vfolderResults.entityId,
          mountDestination: (values.auto_mount_destination ?? '').trim(),
          subpath: values.auto_mount_subpath?.trim() || '.',
          mountPermission: values.auto_mount_permission ?? 'READ_WRITE',
        },
      })
        .then((res) => {
          autoMountResults = res?.createVfolderAutoMount?.vfolderAutoMount;
        })
        .catch((error) => {
          logger.error(error);
          autoMountError = getErrorMessage(error);
        });
    }

    if (vfolderResults) {
      // A refused auto-mount rides on the creation notice instead of a second one.
      upsertNotification({
        key: `folder-create-success-${vfolderResults.entityId}`,
        icon: 'folder',
        nodeFrgmt: vfolderResults.notificationFrgmt,
        ...(autoMountError !== undefined
          ? {
              type: 'warning' as const,
              description: t('autoMount.AutoMountFailedAfterCreation'),
              extraDescription: autoMountError,
            }
          : { description: t('data.folders.FolderCreated') }),
        open: true,
      });
    } else {
      upsertNotification({
        key: `folder-create-success-${folderName}-${Date.now()}`,
        icon: 'folder',
        message: `${t('general.Folder')}: ${folderName}`,
        description: t('data.folders.FolderCreated'),
        open: true,
      });
    }

    onRequestClose(vfolderResults, autoMountResults);
  };

  const handleCreatePress = async () => {
    const press = {};
    createPressRef.current = press;
    setIsCreatePressed(true);
    // The target item's rule waits for the permission; inline errors show otherwise.
    const values = await formRef.current
      ?.validateFields()
      .catch(() => undefined);
    if (createPressRef.current !== press) return;
    dropCreatePress();
    if (!values) return;
    if (isSharedTarget && !skipSharedFolderConfirm) {
      setValuesToConfirm(values);
      return;
    }
    await handleOk(values);
  };

  const targetProjectHelp = isWaitingForPermission ? (
    <span role="status">{t('data.folders.CheckingCreatePermission')}</span>
  ) : isCreateCheckFailed ? (
    // Hides the rule's text: the refresh failure notice already says it.
    ''
  ) : undefined;
  const createPermissionRule: Rule = {
    validator: async (_rule, projectId?: string) => {
      if (!projectId || !needsCreatePermission(projectId)) return;
      const canCreate = await createPermission.ask(projectId);
      if (canCreate === true) return;
      if (canCreate === 'refreshFailed') {
        throw new Error(t('data.explorer.CouldNotCheckPermission'));
      }
      throw new Error(
        canCreate === null
          ? t('data.folders.FailedToCheckCreatePermission', {
              createLabel: t('data.Create'),
            })
          : hasProjectOptions
            ? t('data.folders.NoPermissionToCreateFolderPickPersonal')
            : t('data.folders.NoPermissionToCreateFolderInProject'),
      );
    },
  };
  const sharedProjectBanner = (
    <SharedProjectBanner
      projectName={effectiveProject?.name}
      personalProjectName={personalProject?.name}
    />
  );
  const isProjectRadioVisible = hasProjectOptions && !isProjectSelectVisible;

  return (
    <>
      <BAIModal
        isOpen={modalProps.open}
        onOpenChange={(next) => {
          if (!next) onRequestClose();
        }}
        title={t('data.CreateANewStorageFolder')}
        maskClosable={false}
        unmountOnClose
        okText={t('data.Create')}
        okButtonProps={{
          // A failed refresh hides the answer; the notice above the form says why.
          disabled: isCreateCheckFailed,
          'data-testid': 'create-folder-button',
        }}
        confirmLoading={isCreating}
        // Returns no promise: OK would show it as saving during the validation.
        onOk={() => {
          void handleCreatePress();
        }}
        width={MODAL_WIDTH}
        {...modalProps}
        afterOpenChange={(nowOpen) => {
          if (!nowOpen) return;
          // The modal is destroyed on close, which clears the form; keep the
          // tracked in-modal project selection in sync with it.
          setSelectedProject(null);
          setPickedProjectId(null);
          dropCreatePress();
          if (initialValidate) {
            formRef.current?.validateFields().catch(() => {});
          }
        }}
      >
        {autoMountTarget && autoMountTargetKey ? (
          <Suspense fallback={null}>
            <AutoMountPermissionCheck
              scopeType={autoMountTarget.scopeType}
              scopeId={autoMountTarget.scopeId}
              onResolved={(canCreate) => {
                setAutoMountPermission({
                  key: autoMountTargetKey,
                  canCreate,
                });
                if (canCreate === false) {
                  formRef.current?.setFieldValue('auto_mount_enabled', false);
                }
              }}
            />
          </Suspense>
        ) : null}
        {effectiveProject && needsCreatePermission(effectiveProject.id) ? (
          // Keyed, so asking again never holds back the update that asks.
          <Suspense key={createPermission.fetchKey} fallback={null}>
            <FolderCreatePermissionCheck
              fetchKey={createPermission.fetchKey}
              projectId={effectiveProject.id}
              onResolved={(canCreate) => {
                createPermission.report(effectiveProject.id, canCreate);
                // A pressed run shows its own answer.
                if (createPressRef.current) return;
                if (_.isBoolean(canCreate)) {
                  formRef.current?.validateFields(['group']).catch(() => {});
                } else {
                  // An unknown answer must not leave an earlier error behind.
                  formRef.current?.setFields([{ name: 'group', errors: [] }]);
                }
              }}
            />
          </Suspense>
        ) : null}
        <VStack align="stretch" gap={5}>
          {isCreateCheckFailed || isAutoMountCheckFailed ? (
            <BAIRefreshFailureNotice
              title={t('data.explorer.CouldNotCheckPermission')}
            />
          ) : null}
          {isSharedTarget && isProjectSelectVisible
            ? sharedProjectBanner
            : null}
          {alertMessage ? (
            <Banner role="alert" status="warning" title={alertMessage} />
          ) : null}
          <Form
            ref={formRef}
            initialValues={mergedInitialValues}
            labelCol={{ span: 8 }}
            // Without this the engine default (`text-align: end`) bunches the
            // labels against the control column. Measurements: QA-FINDINGS Q-26.
            labelAlign="left"
            // An edit withdraws the waiting press: it was made for other values.
            onValuesChange={dropCreatePress}
          >
            {!isProjectRadioVisible && !isProjectSelectVisible && (
              <BAIFormItem
                name="group"
                hidden={!isSharedTarget}
                layout="vertical"
                rules={[createPermissionRule]}
                help={targetProjectHelp}
              >
                {sharedProjectBanner}
              </BAIFormItem>
            )}
            {isProjectRadioVisible && (
              <>
                <BAIFormItem
                  label={t('data.folders.TargetProject')}
                  layout="horizontal"
                  name="group"
                  required
                  rules={[createPermissionRule]}
                  help={targetProjectHelp}
                  extra={
                    targetCreatePermission === false || isWaitingForPermission
                      ? undefined
                      : isSharedTarget
                        ? t('data.folders.ProjectFolderVisibleToMembers', {
                            projectName: effectiveProject?.name,
                          })
                        : t('data.folders.PersonalProjectFolderVisibility')
                  }
                >
                  <BAIRadioList
                    data-testid="folder-create-target-project"
                    aria-label={t('data.folders.TargetProject')}
                    orientation="horizontal"
                    onChange={setPickedProjectId}
                  >
                    {_.map(projectOptions, (option) => (
                      <BAIRadioListItem
                        key={option.id}
                        value={option.id}
                        label={option.label}
                      />
                    ))}
                  </BAIRadioList>
                </BAIFormItem>
                <Divider style={{ marginBottom: token('--spacing-6') }} />
              </>
            )}
            {isProjectSelectVisible && (
              <>
                <BAIFormItem
                  label={t('data.folders.TargetProject')}
                  name="group"
                  layout="horizontal"
                  required
                  tooltip={projectSelectTooltip}
                  rules={[
                    {
                      required: true,
                      message: t('data.folders.TargetProjectRequired'),
                    },
                    createPermissionRule,
                  ]}
                  help={targetProjectHelp}
                >
                  {project ? (
                    // A static option: the domain's project list has no
                    // personal or other-domain project to resolve the name.
                    <BAISelect
                      data-testid="folder-create-locked-project-select"
                      aria-label={t('data.folders.TargetProject')}
                      disabled
                      disabledMessage={
                        typeof projectSelectTooltip === 'string'
                          ? projectSelectTooltip
                          : undefined
                      }
                      options={[{ value: project.id, label: project.name }]}
                    />
                  ) : (
                    // The Suspense boundary swallows BAIFormItem's injected
                    // props, so the field value is written explicitly.
                    <Suspense fallback={<BAISelect loading disabled />}>
                      <ProjectSelectForAdminPage
                        data-testid="folder-create-project-select"
                        domain={baiClient._config.domainName}
                        onSelectProject={(projectInfo) => {
                          dropCreatePress();
                          setSelectedProject({
                            id: projectInfo.projectId,
                            name: projectInfo.projectName,
                          });
                          formRef.current?.setFieldValue(
                            'group',
                            projectInfo.projectId,
                          );
                          formRef.current
                            ?.validateFields(['group'])
                            .catch(() => {});
                        }}
                      />
                    </Suspense>
                  )}
                </BAIFormItem>
                {/* Match the 24px bottom margin form items carry (FR-3441). */}
                <Divider style={{ marginBottom: token('--spacing-6') }} />
              </>
            )}
            <BAIFormItem
              label={t('data.Foldername')}
              name={'name'}
              layout="horizontal"
              // required check is handled in the name validator
              required
              rules={[
                {
                  pattern: /^[a-zA-Z0-9-_.]+$/,
                  message: t('data.AllowsLettersNumbersAnd-_Dot'),
                },
                {
                  max: FOLDER_NAME_MAX_LENGTH,
                  message: t('data.FolderNameTooLong'),
                },
                () => ({
                  validator(_rule, value) {
                    if (_.isEmpty(value)) {
                      return Promise.reject(
                        new Error(t('data.FolderNameRequired')),
                      );
                    }
                    if (_.startsWith(value, '.')) {
                      return Promise.reject(
                        new Error(t('data.FolderNameCannotStartWithDot')),
                      );
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <BAITextInput
                aria-label={t('data.Foldername')}
                placeholder={t('maxLength.64chars')}
              />
            </BAIFormItem>

            <BAIFormItem
              label={t('data.UsageMode')}
              name={'usage_mode'}
              layout="horizontal"
              required
            >
              <BAIRadioList
                aria-label={t('data.UsageMode')}
                disabled={isFolderTypeLocked}
                orientation="horizontal"
              >
                <BAIRadioListItem
                  value="general"
                  label={t('data.General')}
                  data-testid="general-usage-mode"
                />
                <BAIRadioListItem
                  value="model"
                  label={t('data.Models')}
                  data-testid="model-usage-mode"
                />
              </BAIRadioList>
            </BAIFormItem>

            <BAIFormItem
              label={t('data.folders.Location')}
              name={'host'}
              layout="horizontal"
              required
            >
              <Suspense fallback={<BAISelect loading disabled />}>
                <StorageSelect
                  onChange={(value) => {
                    // `setFieldValue` skips `onValuesChange`; the automatic
                    // first selection is not an edit.
                    const host = formRef.current?.getFieldValue('host');
                    if (host && host !== value) dropCreatePress();
                    formRef.current?.setFieldValue('host', value);
                  }}
                  showUsageStatus
                  autoSelectType="usage"
                  showSearch
                />
              </Suspense>
            </BAIFormItem>

            <Form.Item dependencies={['usage_mode']} noStyle>
              {({ getFieldValue }) => {
                return (
                  getFieldValue('usage_mode') === 'model' && (
                    <>
                      <BAIFormItem
                        label={t('data.folders.Cloneable')}
                        name={'cloneable'}
                        layout="horizontal"
                      >
                        <BAISwitch aria-label={t('data.folders.Cloneable')} />
                      </BAIFormItem>
                    </>
                  )
                );
              }}
            </Form.Item>

            {/* The switch is the section's only expander: its fields exist only while auto-mount is on. */}
            <VStack
              className="bai-collapsible-section"
              align="stretch"
              data-testid="folder-create-auto-mount-section"
            >
              <HStack
                className="bai-toggle-section__header"
                justify="between"
                vAlign="center"
              >
                <HStack gap={1} vAlign="center">
                  <BAIText strong>{t('autoMount.AutoMountSettings')}</BAIText>
                  <BAIQuestionIconWithTooltip
                    title={
                      isPersonalTarget
                        ? t('autoMount.AutoMountInUserSessionsDesc')
                        : t('autoMount.AutoMountInSessionsDesc')
                    }
                  />
                </HStack>
                <Form.Item name={'auto_mount_enabled'} noStyle>
                  <BAISwitch
                    aria-label={t('autoMount.AutoMountSettings')}
                    isLoading={
                      !!autoMountTarget &&
                      canSetAutoMount === undefined &&
                      !isAutoMountCheckFailed
                    }
                    disabled={canSetAutoMount !== true}
                    disabledMessage={
                      isAutoMountCheckFailed
                        ? t('data.explorer.CouldNotCheckPermission')
                        : canSetAutoMount === false
                          ? isPersonalTarget
                            ? t('autoMount.NoPermissionToSetAutoMount')
                            : t('autoMount.NoPermissionToSetProjectAutoMount')
                          : undefined
                    }
                  />
                </Form.Item>
              </HStack>
              <Form.Item dependencies={['auto_mount_enabled']} noStyle>
                {({ getFieldValue: getValue }) =>
                  getValue('auto_mount_enabled') && (
                    <VStack
                      className="bai-toggle-section__content"
                      align="stretch"
                    >
                      {isPersonalTarget &&
                      autoMountUser &&
                      autoMountUser.id !== baiClient.user_uuid ? (
                        <Banner
                          status="warning"
                          title={t('autoMount.SetOnOtherUserAutoMount', {
                            email: autoMountUser.email ?? autoMountUser.id,
                          })}
                        />
                      ) : null}
                      <BAIFormItem
                        label={t('autoMount.MountDestination')}
                        tooltip={t('autoMount.MountDestinationDesc')}
                        name={'auto_mount_destination'}
                        layout="horizontal"
                        required
                        rules={[
                          {
                            required: true,
                            whitespace: true,
                            message: t('autoMount.PleaseEnterMountDestination'),
                          },
                        ]}
                      >
                        <BAITextInput
                          aria-label={t('autoMount.MountDestination')}
                          placeholder="/home/work/data"
                        />
                      </BAIFormItem>
                      <BAIFormItem
                        label={t('autoMount.Subpath')}
                        tooltip={t('autoMount.SubpathDesc')}
                        name={'auto_mount_subpath'}
                        layout="horizontal"
                      >
                        <BAITextInput
                          aria-label={t('autoMount.Subpath')}
                          placeholder="."
                        />
                      </BAIFormItem>
                      <BAIFormItem
                        label={t('autoMount.MountPermission')}
                        name={'auto_mount_permission'}
                        layout="horizontal"
                        required
                      >
                        <BAISelect
                          showSearch={false}
                          aria-label={t('autoMount.MountPermission')}
                          options={[
                            {
                              value: 'READ_ONLY',
                              label: t('data.ReadOnly'),
                            },
                            {
                              value: 'READ_WRITE',
                              label: t('data.ReadWrite'),
                            },
                            {
                              value: 'RW_DELETE',
                              label: t('autoMount.ReadWriteDelete'),
                            },
                          ]}
                        />
                      </BAIFormItem>
                    </VStack>
                  )
                }
              </Form.Item>
            </VStack>
          </Form>
        </VStack>
      </BAIModal>
      <BAIModal
        open={!!valuesToConfirm}
        title={t('data.CreateANewStorageFolder')}
        okText={t('data.Create')}
        unmountOnClose
        onCancel={() => {
          setValuesToConfirm(null);
          setDontAskAgain(false);
        }}
        onOk={async () => {
          if (dontAskAgain) {
            // A failed preference write must not block the creation.
            await setSkipSharedFolderConfirm(true).catch((error) =>
              logger.error(error),
            );
          }
          setValuesToConfirm(null);
          if (valuesToConfirm) void handleOk(valuesToConfirm);
        }}
        {...({ 'data-testid': 'shared-folder-confirm-modal' } as object)}
      >
        <VStack align="stretch" gap={3}>
          <BAIText>
            {t('data.folders.ConfirmCreateFolderVisibleToMembers', {
              projectName: effectiveProject?.name,
            })}
          </BAIText>
          <BAICheckboxInput
            value={dontAskAgain}
            onChange={(checked) => setDontAskAgain(!!checked)}
          >
            {t('data.folders.DontAskAgain')}
          </BAICheckboxInput>
        </VStack>
      </BAIModal>
    </>
  );
};

/**
 * `null` when the manager answered without a result, `refreshFailed` when an
 * earlier answer no longer counts because its refresh failed (ADR 0063).
 */
type CreatePermissionAnswer = boolean | null | 'refreshFailed';

/** The CREATE answer of the latest checked project, for render and for a rule. */
const useCreatePermissionAnswer = () => {
  type Answer = { projectId: string; canCreate: CreatePermissionAnswer };
  const [answer, setAnswer] = useState<Answer | null>(null);
  // Bumped to ask the manager again.
  const [fetchKey, setFetchKey] = useState(0);
  // A rule reads the answer after its render, so it is kept here too.
  const answerRef = useRef<Answer | null>(null);
  const waitersRef = useRef<
    Array<{
      projectId: string;
      resolve: (canCreate: CreatePermissionAnswer) => void;
    }>
  >([]);

  return {
    fetchKey,
    /** `undefined` while the check of the project is in flight. */
    answerFor: (projectId: string | undefined) =>
      answer && answer.projectId === projectId ? answer.canCreate : undefined,
    report: (projectId: string, canCreate: CreatePermissionAnswer) => {
      answerRef.current = { projectId, canCreate };
      setAnswer(answerRef.current);
      const [answered, others] = _.partition(waitersRef.current, { projectId });
      waitersRef.current = others;
      _.forEach(answered, (waiter) => waiter.resolve(canCreate));
    },
    /** Resolves with the known answer or the next one; an empty one is asked again. */
    ask: async (projectId: string): Promise<CreatePermissionAnswer> => {
      const known =
        answerRef.current?.projectId === projectId
          ? answerRef.current.canCreate
          : undefined;
      if (known !== undefined && known !== null) return known;
      if (known === null) {
        answerRef.current = null;
        setAnswer(null);
        setFetchKey((key) => key + 1);
      }
      return new Promise((resolve) => {
        waitersRef.current.push({ projectId, resolve });
      });
    },
  };
};

/** Takes the props `Form.Item` injects without passing them to `Banner`. */
const SharedProjectBanner: React.FC<{
  projectName?: string;
  personalProjectName?: string;
}> = ({ projectName, personalProjectName }) => {
  const { t } = useTranslation();
  return (
    <Banner
      role="status"
      status="info"
      title={t('data.folders.SharedProjectFolderVisibleToMembers', {
        projectName,
      })}
      endContent={
        personalProjectName ? (
          <Button
            variant="secondary"
            size="sm"
            label={t('data.folders.FolderCreationOpenPersonalProject')}
            onClick={() => {
              window.open(
                buildPath('project', 'data', personalProjectName),
                '_blank',
                'noopener,noreferrer',
              );
            }}
          />
        ) : undefined
      }
    />
  );
};

interface FolderCreatePermissionCheckProps {
  projectId: string;
  fetchKey: number;
  onResolved: (canCreate: CreatePermissionAnswer) => void;
}

/** Reports whether the caller may create auto-mounts on the scope. */
const AutoMountPermissionCheck: React.FC<{
  scopeType: string;
  scopeId: string;
  /** `undefined` when the check failed to refresh: the old answer no longer counts. */
  onResolved: (canCreate: boolean | undefined) => void;
}> = ({ scopeType, scopeId, onResolved }) => {
  const { myScopePermissions } =
    useLazyLoadQuery<FolderCreateModalAutoMountPermissionQuery>(
      autoMountPermissionQuery,
      { scopeType, scopeId },
      { fetchPolicy: 'store-and-network' },
    );
  const isRefreshFailed =
    useIsRefreshFailed<FolderCreateModalAutoMountPermissionQuery>(
      autoMountPermissionQuery,
      { scopeType, scopeId },
    );
  const canCreate = isRefreshFailed
    ? undefined
    : _.includes(myScopePermissions?.item.permissions, 'CREATE');

  const reportResolved = useEffectEvent(() => onResolved(canCreate));
  useEffect(() => {
    reportResolved();
  }, [scopeType, scopeId, canCreate]);

  return null;
};

/** Reports whether the caller holds CREATE on vfolders in the project. */
const FolderCreatePermissionCheck: React.FC<
  FolderCreatePermissionCheckProps
> = ({ projectId, fetchKey, onResolved }) => {
  const { myScopePermissions } =
    useLazyLoadQuery<FolderCreateModalPermissionQuery>(
      createPermissionQuery,
      { projectId },
      {
        // A retry must not read the empty answer back from the store.
        fetchPolicy: fetchKey === 0 ? 'store-and-network' : 'network-only',
        fetchKey,
      },
    );
  const isRefreshFailed = useIsRefreshFailed<FolderCreateModalPermissionQuery>(
    createPermissionQuery,
    { projectId },
  );
  const canCreate = isRefreshFailed
    ? 'refreshFailed'
    : myScopePermissions
      ? _.includes(myScopePermissions.item.permissions, 'CREATE')
      : null;

  const reportResolved = useEffectEvent(() => onResolved(canCreate));
  useEffect(() => {
    reportResolved();
  }, [projectId, canCreate]);

  return null;
};

export default FolderCreateModal;
