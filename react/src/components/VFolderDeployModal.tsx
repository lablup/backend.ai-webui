/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { VFolderDeployModalMutation } from '../__generated__/VFolderDeployModalMutation.graphql';
import { VFolderDeployModalQuery } from '../__generated__/VFolderDeployModalQuery.graphql';
import { App } from '../app-shim';
import { Form } from '../form-engine';
import { DEPLOYMENT_NAME_MAX_LENGTH } from '../helper/deploymentName';
import {
  MODEL_RUNTIME_FILTER,
  NON_MODEL_RUNTIME_NAMES,
} from '../helper/modelDeploymentRuntime';
import { useWebUINavigate } from '../hooks';
import { useIsOpenRef } from '../hooks/useIsOpenRef';
import { useProjectPath } from '../hooks/useRouteScope';
import { ProjectContext } from '../types/projectContext';
import CreationRefusalBanner from './CreationRefusalBanner';
import DeploymentPresetDetailModal from './DeploymentPresetDetailModal';
import PresetValueOverrides, {
  type PresetValueOverridesHandle,
} from './PresetValueOverrides';
import { Banner } from '@lablup/ui-common/Banner';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAvailablePresetSelect,
  BAIFlex,
  BAILink,
  BAIModal,
  BAIRuntimeVariantSelect,
  BAIScopedResourceGroupSelect,
  BAITextInput,
  type BAIModalProps,
} from 'backend.ai-ui';
import { Info } from 'lucide-react';
import React, { Suspense, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import {
  PreloadedQuery,
  graphql,
  useMutation,
  usePreloadedQuery,
} from 'react-relay';

// TODO(needs-backend): FR-2599 — the preset list has no per-vfolder scope
// (`DeploymentRevisionPresetFilter` only supports `name` and
// `runtimeVariantId`). The list below is project-wide. Once a
// vfolder-compatibility scope is exposed (e.g. similar to
// `ModelCard.availablePresets`), wire it in here.
// ADR-0001 (FR-3410): this modal never reads the ambient current project — the
// deploy target is exactly the `project` prop the page passes in.
//
// Exported so the opener can `loadQuery` it in the click event (render-as-you-
// fetch). Operation name must match the generated artifact; the const name only
// differs to avoid clashing with the imported generated type.
export const VFolderDeployQuery = graphql`
  query VFolderDeployModalQuery($vfolderId: UUID!, $projectId: UUID!) {
    vfolder(id: $vfolderId) {
      id
      entityId
      name
    }
    publicDeploymentRevisionPresets(orderBy: [{ rank: ASC }], limit: 100) {
      items {
        id
        entityId
        name
        runtimeVariantId
        runtimeVariant {
          name
        }
        ...DeploymentPresetDetailModalFragment
      }
      totalCount
    }
    scopedResourceGroups(
      scope: { projectIds: [$projectId] }
      filter: { isActive: true }
      limit: 100
    ) {
      items {
        entityId
        name
        isDefault
      }
    }
  }
`;

export interface VFolderDeployModalProps extends Omit<
  BAIModalProps,
  'children' | 'onCancel'
> {
  /** Domain close callback — wired to `onCancel` on the underlying `BAIModal`. */
  onClose: () => void;
  /**
   * Explicit project prop contract (ADR-0001). A deployment is always created
   * inside one project, and every surface that can reach this modal — the user
   * Data page and the project-admin Data page — is itself scoped to a project,
   * so the prop is **required and non-null** and there is no in-modal
   * selector. Openers without a project context must not offer the action.
   *
   * The folder's own owning project is deliberately not consulted: a mismatch
   * between this project and a project-type folder's owner is a reporting
   * concern (a future non-blocking alert), not a targeting one.
   */
  project: ProjectContext;
  /** UUID of the VFolder to deploy. */
  vfolderId: string;
  /** Preloaded query reference produced by the opener via `useQueryLoader`. */
  queryRef: PreloadedQuery<VFolderDeployModalQuery>;
  onDeployed?: (deploymentId: string) => void;
}

const VFolderDeployModal: React.FC<VFolderDeployModalProps> = ({
  onClose,
  project,
  vfolderId,
  queryRef,
  onDeployed,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const { token } = useTheme();
  const [refusal, setRefusal] = useState<unknown>(null);

  // Render-as-you-fetch: the request was already started by the opener's
  // `loadQuery` in the click event, so there is no `open`-derived fetch policy
  // here and no render-time variable derivation.
  const { vfolder, publicDeploymentRevisionPresets, scopedResourceGroups } =
    usePreloadedQuery<VFolderDeployModalQuery>(VFolderDeployQuery, queryRef);

  // A preset of a general deployment's runtime cannot start a model deployment.
  const availablePresets = (
    publicDeploymentRevisionPresets?.items ?? []
  ).filter(
    (preset) =>
      !NON_MODEL_RUNTIME_NAMES.includes(preset.runtimeVariant?.name ?? ''),
  );
  const resourceGroups = scopedResourceGroups?.items ?? [];
  // The resource group starts as the default (or first) one; the name starts
  // as the folder name.
  const defaultResourceGroupId = (
    resourceGroups.find((rg) => rg.isDefault) ?? resourceGroups[0]
  )?.entityId;
  const defaultName = [...(vfolder?.name ?? '')]
    .slice(0, DEPLOYMENT_NAME_MAX_LENGTH)
    .join('');

  const [commitDeploy, isInFlightDeploy] =
    useMutation<VFolderDeployModalMutation>(graphql`
      mutation VFolderDeployModalMutation($input: CreateModelDeploymentInput!) {
        createModelDeployment(input: $input) {
          id
          entityId
        }
      }
    `);

  // Track the user-initiated preset selection separately from the computed
  // default: the effective value falls back to the first preset.
  const [userSelectedPresetId, setUserSelectedPresetId] = useState<
    string | undefined
  >(undefined);
  const [presetDetailId, setPresetDetailId] = useState<string | null>(null);
  const presetOverridesRef = useRef<PresetValueOverridesHandle>(null);
  // The runtime starts as the one of the first preset, and the preset as the
  // first one of the chosen runtime.
  const [userSelectedRuntimeId, setUserSelectedRuntimeId] = useState<
    string | undefined
  >(undefined);
  const effectiveRuntimeId =
    userSelectedRuntimeId ?? availablePresets[0]?.runtimeVariantId;
  const effectivePresetId =
    userSelectedPresetId ??
    availablePresets.find(
      (preset) => preset.runtimeVariantId === effectiveRuntimeId,
    )?.entityId;

  // The name and the resource group are held in an antd Form. `Form.useWatch`
  // subscribes to changes on them so the Deploy button's `disabled` prop
  // reflects the current values, and `form.getFieldValue` reads them at
  // submit time.
  const [form] = Form.useForm<{ name?: string; resourceGroupId?: string }>();
  const selectedName = Form.useWatch('name', form);
  const selectedResourceGroup = Form.useWatch('resourceGroupId', form);

  const isOpenRef = useIsOpenRef(!!modalProps.open);
  const handleDeploy = async (): Promise<void> => {
    if (!vfolderId) return;

    const resourceGroupId = form.getFieldValue('resourceGroupId');
    const name = form.getFieldValue('name');

    if (!effectivePresetId || !resourceGroupId || !name) return;
    const overrides = presetOverridesRef.current
      ? await presetOverridesRef.current.getOverrides()
      : {};
    if (!overrides || !isOpenRef.current) return;

    setRefusal(null);
    return new Promise<void>((resolve) => {
      commitDeploy({
        variables: {
          input: {
            projectId: project.id,
            resourceGroupId,
            name,
            replicaCount: 1,
            initialRevision: {
              revisionPresetId: effectivePresetId,
              runtimeVariantId: effectiveRuntimeId,
              modelMountConfig: { vfolderId },
              ...overrides,
            },
          },
        },
        onCompleted: (response, errors) => {
          // Backend validation failures arrive as a null payload plus
          // top-level GraphQL errors routed here (not to `onError`, which
          // only fires for network errors).
          if (errors && errors.length > 0) {
            setRefusal(errors[0]);
            resolve();
            return;
          }
          const payload = response?.createModelDeployment;
          if (!payload) {
            setRefusal(new Error(t('modelStore.DeployFailed')));
            resolve();
            return;
          }
          message.success(t('modelStore.DeploySuccess'));
          onDeployed?.(payload.entityId);
          webuiNavigate(buildProjectPath(`deployments/${payload.entityId}`));
          resolve();
        },
        onError: (error) => {
          // Handled: the dialog stays open and says why.
          setRefusal(error);
          resolve();
        },
      });
    });
  };

  // A list holding only non-model presets may have model ones past its limit,
  // so the runtime can still be picked.
  const noAvailablePresets =
    availablePresets.length === 0 &&
    (publicDeploymentRevisionPresets?.items?.length ?? 0) >=
      (publicDeploymentRevisionPresets?.totalCount ?? 0);

  return (
    <BAIModal
      title={t('modelService.CreateNewDeploymentWithPreset')}
      width={480}
      okText={t('modelStore.Deploy')}
      okButtonProps={{
        disabled:
          !vfolderId ||
          !effectivePresetId ||
          !selectedName ||
          !selectedResourceGroup ||
          noAvailablePresets,
      }}
      confirmLoading={isInFlightDeploy}
      {...modalProps}
      onOk={handleDeploy}
      onCancel={onClose}
    >
      {refusal ? (
        <CreationRefusalBanner error={refusal} kind="deployment" />
      ) : null}
      {noAvailablePresets && (
        // `type` -> `status`; `showIcon` dropped (Banner always shows it).
        <Banner
          role="status"
          status="info"
          title={t('deployment.NoPresetsAvailable')}
          description={
            <Trans
              i18nKey="deployment.NoPresetsAvailableDescription"
              components={{
                a: (
                  <BAILink
                    onClick={() => {
                      onClose();
                      webuiNavigate(buildProjectPath('deployments'));
                    }}
                  />
                ),
              }}
            />
          }
          style={{ marginBottom: token('--spacing-5') }}
        />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          name: defaultName,
          resourceGroupId: defaultResourceGroupId,
        }}
      >
        <Form.Item
          name="name"
          label={t('deployment.DeploymentName')}
          tooltip={t('deployment.DeploymentNameTooltip')}
          rules={[
            { required: true, message: t('deployment.NameRequired') },
            {
              validator: (_rule: unknown, value?: string) =>
                !value || [...value].length <= DEPLOYMENT_NAME_MAX_LENGTH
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
        </Form.Item>
        <Form.Item
          label={t('deployment.RuntimeVariant')}
          tooltip={t('deployment.RuntimeVariantTooltip')}
          required
        >
          <Suspense fallback={null}>
            <BAIRuntimeVariantSelect
              label={t('deployment.RuntimeVariant')}
              isLabelHidden
              filter={MODEL_RUNTIME_FILTER}
              value={effectiveRuntimeId}
              onChange={(value) => {
                setUserSelectedRuntimeId(value);
                // A preset belongs to its runtime.
                setUserSelectedPresetId(undefined);
              }}
              isDisabled={noAvailablePresets}
            />
          </Suspense>
        </Form.Item>
        <Form.Item
          label={t('modelStore.Preset')}
          tooltip={t('modelStore.PresetTooltip')}
          required
        >
          <BAIFlex direction="row" gap="xs">
            <BAIAvailablePresetSelect
              label={t('modelStore.Preset')}
              isLabelHidden
              runtimeVariantId={effectiveRuntimeId}
              value={effectivePresetId}
              onChange={(value) =>
                setUserSelectedPresetId(value as string | undefined)
              }
              isDisabled={noAvailablePresets || !effectiveRuntimeId}
            />
            {/* MAPPING §3.3: an icon-only button is `IconButton`, which
                carries its own tooltip and required accessible name — so both
                the `Tooltip` wrapper and the single-child `Space.Compact`
                (which welded nothing to anything) disappear. */}
            <IconButton
              icon={<Info size="1em" />}
              label={t('modelService.DeploymentPresetDetail')}
              tooltip={t('modelService.DeploymentPresetDetail')}
              isDisabled={!effectivePresetId || noAvailablePresets}
              onClick={() => {
                if (!effectivePresetId) return;
                setPresetDetailId(effectivePresetId);
              }}
            />
          </BAIFlex>
        </Form.Item>
        {effectivePresetId ? (
          <PresetValueOverrides
            key={effectivePresetId}
            ref={presetOverridesRef}
            presetId={effectivePresetId}
            projectId={project.id}
          />
        ) : null}
        <Form.Item
          name="resourceGroupId"
          label={t('modelStore.ResourceGroup')}
          tooltip={t('modelStore.ResourceGroupTooltip')}
          rules={[{ required: true }]}
        >
          <BAIScopedResourceGroupSelect
            label={t('modelStore.ResourceGroup')}
            isLabelHidden
            scope={{ projectIds: [project.id] }}
            filter={{ isActive: true }}
            isDisabled={noAvailablePresets}
          />
        </Form.Item>
      </Form>
      <Suspense fallback={null}>
        <DeploymentPresetDetailModal
          open={!!presetDetailId}
          projectId={project.id}
          presetFrgmt={
            presetDetailId
              ? availablePresets.find((p) => p.entityId === presetDetailId)
              : null
          }
          onCancel={() => setPresetDetailId(null)}
        />
      </Suspense>
    </BAIModal>
  );
};

export default VFolderDeployModal;
