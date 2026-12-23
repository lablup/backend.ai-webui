/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelCardDeployModalFragment$key } from '../__generated__/ModelCardDeployModalFragment.graphql';
import { ModelCardDeployModalMutation } from '../__generated__/ModelCardDeployModalMutation.graphql';
import { ModelCardDeployModalResourceGroupsQuery } from '../__generated__/ModelCardDeployModalResourceGroupsQuery.graphql';
import { App } from '../app-shim';
import { Form } from '../form-engine';
import {
  DEPLOYMENT_NAME_MAX_LENGTH,
  buildDeploymentNameWithSuffix,
} from '../helper/deploymentName';
import { getErrorCode, parseForbiddenCode } from '../helper/forbiddenError';
import { useWebUINavigate } from '../hooks';
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import { useProjectPath } from '../hooks/useRouteScope';
import CreationRefusalBanner from './CreationRefusalBanner';
import DeploymentPresetDetailModal from './DeploymentPresetDetailModal';
import { Banner } from '@lablup/ui-common/Banner';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAvailablePresetSelect,
  BAIFlex,
  BAILink,
  BAIModal,
  BAIScopedResourceGroupSelect,
  BAITextInput,
  useErrorMessageResolver,
  type BAIModalProps,
} from 'backend.ai-ui';
import { Info } from 'lucide-react';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { Trans, useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

interface ModelCardDeployModalProps extends Omit<
  BAIModalProps,
  'children' | 'onCancel'
> {
  /** Domain close callback — wired to `onCancel` on the underlying `BAIModal`. */
  onClose: () => void;
  /**
   * The model card the user wants to deploy. The fragment provides both the
   * card's id (for the mutation) and the card-scoped `availablePresets` list
   * — the modal does not query these itself.
   */
  modelCardFrgmt: ModelCardDeployModalFragment$key | null | undefined;
  onDeployed: (deploymentId: string) => void;
}

const ModelCardDeployModal: React.FC<ModelCardDeployModalProps> = ({
  onClose,
  modelCardFrgmt,
  onDeployed,
  // `open` and `afterClose` come in via `BAIModalProps` (the latter is
  // typically injected by `BAIUnmountAfterClose`'s `cloneElement`). We
  // destructure them here so the auto-deploy effect can read `open` for
  // its true→false edge check and fire `afterClose` imperatively on the
  // null-return path where no `<BAIModal>` is rendered.
  open,
  afterClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const { token } = useTheme();
  const { id: projectId } = useCurrentProjectValue();

  const modelCard = useFragment(
    graphql`
      fragment ModelCardDeployModalFragment on ModelCard {
        id
        entityId
        name
        vfolderId
        availablePresets(orderBy: [{ rank: ASC }], limit: 100) {
          items {
            id
            entityId
            name
            runtimeVariantId
            ...DeploymentPresetDetailModalFragment
          }
        }
      }
    `,
    modelCardFrgmt ?? null,
  );
  const modelCardRowId = modelCard?.entityId;
  const availablePresets = modelCard?.availablePresets.items ?? [];

  // The resource groups of the current project decide whether to render the
  // selection UI or to deploy at once.
  const { scopedResourceGroups } =
    useLazyLoadQuery<ModelCardDeployModalResourceGroupsQuery>(
      graphql`
        query ModelCardDeployModalResourceGroupsQuery($projectId: UUID!) {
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
      `,
      { projectId: projectId ?? '' },
      { fetchPolicy: projectId ? 'store-or-network' : 'store-only' },
    );
  const resourceGroups = scopedResourceGroups?.items ?? [];
  const defaultResourceGroupId = (
    resourceGroups.find((rg) => rg.isDefault) ?? resourceGroups[0]
  )?.entityId;

  // The deployment name starts as `<card name>-<short random text>`; the user
  // may change it in the selection UI.
  const [defaultName] = useState(() =>
    buildDeploymentNameWithSuffix(modelCard?.name ?? ''),
  );

  const [commitDeploy, isInFlightDeploy] =
    useMutation<ModelCardDeployModalMutation>(graphql`
      mutation ModelCardDeployModalMutation($input: CreateDeploymentInput!) {
        createDeployment(input: $input) {
          id
          entityId
          name
          state
          desiredState
        }
      }
    `);

  // Determine scenario: auto-deploy (scenario 2) vs selection (scenario 3)
  const isAutoDeployScenario =
    availablePresets.length === 1 && resourceGroups.length === 1;

  // Track user-initiated selections separately from computed defaults.
  // Effective values fall back to computed defaults when user hasn't selected yet.
  const [userSelectedPresetId, setUserSelectedPresetId] = useState<
    string | undefined
  >(undefined);
  const [presetDetailId, setPresetDetailId] = useState<string | null>(null);
  const effectivePresetId =
    userSelectedPresetId ?? availablePresets[0]?.entityId;

  // The name and the resource group are held in an antd Form. `Form.useWatch`
  // subscribes to changes on them so the Deploy button's `disabled` prop
  // reflects the current values, and `form.getFieldsValue` reads them at
  // submit time. The resource group starts as the default (or first) one.
  const [form] = Form.useForm<{ name?: string; resourceGroupId?: string }>();
  const selectedName = Form.useWatch('name', form);
  const selectedResourceGroup = Form.useWatch('resourceGroupId', form);

  const [refusal, setRefusal] = useState<unknown>(null);
  // A refused auto-deploy shows the selection UI to say why, and keeps it
  // until it is closed: a resubmit clears the banner, not the dialog.
  const [wasRefused, setWasRefused] = useState(false);
  const isSilentDeploy = isAutoDeployScenario && !wasRefused;

  const handleDeploy = (): Promise<void> => {
    if (!modelCardRowId || !modelCard?.vfolderId || !projectId) {
      return Promise.resolve();
    }

    const presetId = isSilentDeploy
      ? availablePresets[0]?.entityId
      : effectivePresetId;
    const resourceGroupId = isSilentDeploy
      ? resourceGroups[0]?.entityId
      : form.getFieldValue('resourceGroupId');
    const name = isSilentDeploy ? defaultName : form.getFieldValue('name');

    if (!presetId || !resourceGroupId || !name) return Promise.resolve();

    setRefusal(null);
    return new Promise<void>((resolve, reject) => {
      commitDeploy({
        variables: {
          input: {
            projectId,
            resourceGroupId,
            name,
            replicaCount: 1,
            initialRevision: {
              revisionPresetId: presetId,
              modelMountConfig: { vfolderId: modelCard.vfolderId },
            },
          },
        },
        onCompleted: (response, errors) => {
          // Backend validation failures arrive as a null payload plus
          // top-level GraphQL errors routed here (not to `onError`, which
          // only fires for network errors). Surface the backend message.
          if (errors && errors.length > 0) {
            const firstError = errors[0];
            if (parseForbiddenCode(getErrorCode(firstError))) {
              setRefusal(firstError);
              setWasRefused(true);
              resolve();
              return;
            }
            const errorMessage =
              firstError?.message ?? getErrorMessage(firstError);
            message.error(errorMessage);
            reject(new Error(errorMessage));
            return;
          }
          const payload = response.createDeployment;
          if (!payload) {
            const error = new Error(t('modelStore.DeployFailed'));
            message.error(error.message);
            reject(error);
            return;
          }
          message.success(t('modelStore.DeploySuccess'));
          onDeployed(payload.entityId);
          webuiNavigate(buildProjectPath(`deployments/${payload.entityId}`));
          resolve();
        },
        onError: (error) => {
          if (parseForbiddenCode(getErrorCode(error))) {
            // Handled: the dialog stays open and says why.
            setRefusal(error);
            setWasRefused(true);
            resolve();
            return;
          }
          message.error(error.message || t('modelStore.DeployFailed'));
          reject(error);
        },
      });
    });
  };

  // Scenario 2: auto-deploy on mount when single preset + single resource group.
  // The ref guard keeps the mutation idempotent across StrictMode's double-
  // invocation of effects in dev — otherwise `handleDeploy` would fire twice
  // and the success toast would be shown twice.
  const didAutoDeployRef = useRef(false);
  const onAutoDeployed = useEffectEvent(() => {
    if (didAutoDeployRef.current) return;
    didAutoDeployRef.current = true;
    handleDeploy().catch(() => {
      // On failure there is no modal chrome the user can close, so close
      // imperatively: `onClose()` clears the parent state, flipping `open`
      // to false, which fires the mirrored `afterClose` below and lets
      // `BAIUnmountAfterClose` unmount us — the next Deploy click mounts a
      // fresh instance. The ref reset is a safety net in case this
      // instance survives.
      didAutoDeployRef.current = false;
      onClose();
    });
  });

  useEffect(() => {
    if (isAutoDeployScenario) {
      onAutoDeployed();
    }
  }, [isAutoDeployScenario]);

  // Auto-deploy renders no `<BAIModal>` (returns `null` further below), so
  // antd never fires `afterClose` when the parent flips `open` to false.
  // Without this, `BAIUnmountAfterClose` would keep us mounted forever —
  // `didAutoDeployRef` would stay `true` and the next click on the same
  // model card would silently no-op. Mirror the close edge manually here.
  const wasOpenRef = useRef(open);
  const fireAfterCloseForAutoDeploy = useEffectEvent(() => {
    afterClose?.();
  });
  useEffect(() => {
    if (wasOpenRef.current && !open && isSilentDeploy) {
      fireAfterCloseForAutoDeploy();
    }
    wasOpenRef.current = open;
  }, [open, isSilentDeploy]);

  // Scenario 2: don't render a modal at all — the effect above will trigger
  // the mutation and navigation. Returning null here means the parent never
  // mounts any modal chrome, avoiding a flash of an empty modal before the
  // serving detail navigation kicks in.
  if (isSilentDeploy) {
    return null;
  }

  const noAvailablePresets = availablePresets.length === 0;

  // Selection UI — the user picks a preset and a resource group.
  return (
    <BAIModal
      title={t('modelService.CreateNewDeploymentWithPreset')}
      width={480}
      okText={t('modelStore.Deploy')}
      okButtonProps={{
        disabled:
          !modelCardRowId ||
          !projectId ||
          !effectivePresetId ||
          !selectedName ||
          !selectedResourceGroup ||
          noAvailablePresets,
      }}
      confirmLoading={isInFlightDeploy}
      {...modalProps}
      open={open}
      afterClose={afterClose}
      // The failure is already reported; the dialog stays open.
      onOk={() => handleDeploy().catch(() => {})}
      onCancel={onClose}
    >
      {refusal ? (
        <CreationRefusalBanner error={refusal} kind="deployment" />
      ) : null}
      {noAvailablePresets && (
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
          label={t('modelStore.Preset')}
          tooltip={t('modelStore.PresetTooltip')}
          required
        >
          <BAIFlex direction="row" gap="xs">
            <BAIAvailablePresetSelect
              label={t('modelStore.Preset')}
              isLabelHidden
              modelCardId={modelCardRowId}
              value={effectivePresetId}
              onChange={(value) =>
                setUserSelectedPresetId(value as string | undefined)
              }
              isDisabled={noAvailablePresets}
            />
            {/* `Space.Compact` wrapped a single child, so it welded nothing
                together and is dropped rather than translated to an
                `InputGroup`. The antd `Tooltip` + icon-only `Button` pair is
                one Astryx `IconButton`, which owns the tooltip itself (and
                keeps the button focusable while disabled, via
                `aria-disabled`). */}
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
        <Form.Item
          name="resourceGroupId"
          label={t('modelStore.ResourceGroup')}
          tooltip={t('modelStore.ResourceGroupTooltip')}
          rules={[{ required: true }]}
        >
          <BAIScopedResourceGroupSelect
            label={t('modelStore.ResourceGroup')}
            isLabelHidden
            scope={{ projectIds: projectId ? [projectId] : [] }}
            filter={{ isActive: true }}
            isDisabled={noAvailablePresets}
          />
        </Form.Item>
      </Form>
      <Suspense fallback={null}>
        <DeploymentPresetDetailModal
          open={!!presetDetailId}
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

export default ModelCardDeployModal;
