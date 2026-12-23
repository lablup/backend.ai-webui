/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentBasicInfoCardTerminateMutation } from '../../../__generated__/DeploymentBasicInfoCardTerminateMutation.graphql';
import type {
  DeploymentBasicInfoCard_deployment$data,
  DeploymentBasicInfoCard_deployment$key,
} from '../../../__generated__/DeploymentBasicInfoCard_deployment.graphql';
import { DeploymentSchedulingHistoryModalQuery } from '../../../__generated__/DeploymentSchedulingHistoryModalQuery.graphql';
import { App } from '../../../app-shim';
import DeploymentSettingModal from '../../../components/DeploymentSettingModal';
import { isDeploymentTerminationRequested } from '../../../components/DeploymentStatusCategoryControl';
import { useWebUINavigate } from '../../../hooks';
import { useDeploymentStatusPolling } from '../../../hooks/useDeploymentStatusPolling';
import { useProjectPath, useRouteScope } from '../../../hooks/useRouteScope';
import { deploymentKindParamKey } from '../../DeploymentListPage/helper/deploymentKind';
import DeploymentSchedulingHistoryModal, {
  DeploymentSchedulingHistoryQuery,
} from './DeploymentSchedulingHistoryModal';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { IconButton } from '@lablup/ui-common/IconButton';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIDeploymentStatusBadge,
  BAIDeploymentTagTokens,
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIId,
  BAIMetadataList,
  BAIText,
  BAIUnmountAfterClose,
  BAIBooleanToken,
  isDeploymentInStoppedCategory,
  toEntityLabelFilter,
  useBAILogger,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import type { BAIDeploymentStatus } from 'backend.ai-ui';
import { Trash2, History, EllipsisVertical, SquarePenIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation, useQueryLoader } from 'react-relay';

interface DeploymentBasicInfoCardProps {
  deploymentFrgmt: DeploymentBasicInfoCard_deployment$key | null;
  isPendingRefetch: boolean;
  onRefetch: () => void;
  /**
   * Auto-refresh interval (ms) for the page query's refresh button, or `null`
   * to disable. The page sets this to a poll interval while a revision rollout
   * is in flight so the deployment state keeps refreshing regardless of which
   * revision sub-tab is active (the rollout poll used to live in the Current
   * revision tab, which stopped polling once unmounted — FR-3104 review).
   */
  autoUpdateDelay?: number | null;
}

type DeploymentSectionData =
  DeploymentBasicInfoCard_deployment$data | null | undefined;

const renderFallback = () => <Text color="secondary">-</Text>;

const DeploymentOverviewContent: React.FC<{
  deployment: DeploymentSectionData;
  onClickSchedulingHistoryAction?: () => Promise<void>;
  onEditLabels?: () => void;
}> = ({
  deployment,
  onClickSchedulingHistoryAction: onClickSchedulingHistory,
  onEditLabels,
}) => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const kindParamKey = deploymentKindParamKey(useRouteScope());
  const isLabelable = useIsLabelableEntityType('deployment');

  const projectName = deployment?.project?.name ?? deployment?.projectId;

  // PILOT-DECISION: antd Descriptions `bordered` and its responsive column
  // map ({xs:1..xxl:2}) have no MetadataList equivalent — Astryx's flat list
  // is the design, and the container-driven layout handles narrow widths.
  // Rendered with the wide-case `columns={2}`.
  return (
    <BAIMetadataList columns={2}>
      <MetadataListItem label={t('deployment.Lifecycle')}>
        {deployment?.state ? (
          <BAIFlex align="center" gap="xs">
            <BAIDeploymentStatusBadge
              status={deployment.state as BAIDeploymentStatus}
            />
            {onClickSchedulingHistory && (
              // Same control as the session drawer's Status row: an accent
              // icon button, not a default-tinted link (FR-3482 Q-37 / FR-3572).
              <IconButton
                className="bai-action-accent"
                variant="ghost"
                size="sm"
                icon={<History size="1em" />}
                label={t('deployment.SchedulingHistory')}
                tooltip={t('deployment.SchedulingHistory')}
                clickAction={async () => {
                  await onClickSchedulingHistory();
                }}
              />
            )}
          </BAIFlex>
        ) : (
          renderFallback()
        )}
      </MetadataListItem>
      <MetadataListItem label={t('deployment.EndpointUrl')}>
        {deployment?.url ? (
          <BAIText copyable>{deployment.url}</BAIText>
        ) : (
          renderFallback()
        )}
      </MetadataListItem>
      <MetadataListItem label={t('deployment.Visibility')}>
        <BAIBooleanToken
          value={deployment?.openToPublic}
          trueLabel={t('deployment.Public')}
          falseLabel={t('deployment.Private')}
          fallback={renderFallback()}
        />
      </MetadataListItem>
      <MetadataListItem label={t('deployment.DesiredReplicas')}>
        {deployment?.desiredReplicaCount ??
          deployment?.replicaCount ??
          renderFallback()}
      </MetadataListItem>
      <MetadataListItem label={t('deployment.Tags')}>
        <BAIDeploymentTagTokens
          deploymentFrgmt={deployment}
          fallback={renderFallback()}
        />
      </MetadataListItem>
      {isLabelable && (
        <MetadataListItem label={t('entityLabel.Labels')}>
          <BAIEntityLabelCell
            entityLabelsFrgmt={deployment?.entityLabels}
            onEdit={onEditLabels}
            editDisabledReason={
              isDeploymentInStoppedCategory(deployment?.state) ||
              isDeploymentTerminationRequested(deployment)
                ? t('deployment.DeploymentStopped')
                : undefined
            }
            // The model deployment list cannot filter by label.
            onLabelClick={
              deployment?.managedBy === 'MODEL_DEPLOYMENT'
                ? undefined
                : (label) => {
                    webuiNavigate({
                      pathname: buildProjectPath('deployments'),
                      search: new URLSearchParams({
                        [kindParamKey]: 'general',
                        filter: JSON.stringify(toEntityLabelFilter(label)),
                      }).toString(),
                    });
                  }
            }
          />
        </MetadataListItem>
      )}
      <MetadataListItem label={t('deployment.DeploymentId')}>
        {deployment?.entityId ? (
          <BAIId
            uuid={deployment.entityId}
            copyable
            ellipsis={false}
            style={{ maxWidth: 'none' }}
          />
        ) : (
          renderFallback()
        )}
      </MetadataListItem>
      <MetadataListItem label={t('modelStore.ResourceGroup')}>
        {deployment?.resourceGroup?.name || renderFallback()}
      </MetadataListItem>
      <MetadataListItem label={t('deployment.Project')}>
        {projectName || renderFallback()}
      </MetadataListItem>
      <MetadataListItem label={t('deployment.Domain')}>
        {deployment?.domain?.name || renderFallback()}
      </MetadataListItem>
    </BAIMetadataList>
  );
};

/**
 * DeploymentBasicInfoCard — top-level "Basic Information" card on the
 * Deployment detail page. Shows the overview descriptions and owns the
 * deployment-level actions (Edit settings, Delete, Scheduling history).
 */
const DeploymentBasicInfoCard: React.FC<DeploymentBasicInfoCardProps> = ({
  deploymentFrgmt,
  isPendingRefetch,
  onRefetch,
  autoUpdateDelay = null,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();

  const deployment = useFragment(
    graphql`
      fragment DeploymentBasicInfoCard_deployment on Deployment {
        id
        entityId
        name
        state
        desiredState
        targetRevisionId
        projectId
        url
        openToPublic
        managedBy
        replicaCount
        desiredReplicaCount
        project {
          name
        }
        domain {
          name
        }
        resourceGroup {
          name
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        ...DeploymentSettingModal_deployment
        ...BAIDeploymentTagTokens_deployment
      }
    `,
    deploymentFrgmt,
  );

  const [settingModalOpen, setSettingModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const [deploymentHistoryQueryRef, loadDeploymentHistoryQuery] =
    useQueryLoader<DeploymentSchedulingHistoryModalQuery>(
      DeploymentSchedulingHistoryQuery,
    );

  const [commitTerminateMutation, isInFlightTerminateMutation] =
    useMutation<DeploymentBasicInfoCardTerminateMutation>(graphql`
      mutation DeploymentBasicInfoCardTerminateMutation($id: UUID!) {
        terminateDeployment(id: $id) {
          id
          state
          desiredState
        }
      }
    `);

  const deploymentName = deployment?.name ?? '';
  // Derive the stopped-category guard locally from this component's own
  // fragment status (rather than threading a boolean prop down from the page).
  const deploymentStatus = deployment?.state;
  // A requested termination is read through `nodes(id)` until it settles.
  useDeploymentStatusPolling(deployment ? [deployment] : [], onRefetch);
  const isStopping =
    isDeploymentInStoppedCategory(deploymentStatus) ||
    isDeploymentTerminationRequested(deployment);
  const handleTerminate = () => {
    if (!deployment?.entityId) return;
    commitTerminateMutation({
      variables: { id: deployment.entityId },
      onCompleted: (_response, errors) => {
        if (errors && errors.length > 0) {
          logger.error('Failed to terminate deployment', errors);
          message.error(t('deployment.FailedToDeleteDeployment'));
          return;
        }
        message.success(t('deployment.DeploymentTerminating'));
        setIsDeleteModalOpen(false);
        // The page polls the state from TERMINATING to TERMINATED.
        onRefetch();
      },
      onError: (error) => {
        logger.error('Failed to terminate deployment', error);
        message.error(t('deployment.FailedToDeleteDeployment'));
      },
    });
  };

  return (
    <>
      <BAICard
        title={t('deployment.BasicInformation')}
        extra={
          <BAIFlex gap="xs" align="center">
            <BAIFetchKeyButton
              loading={isPendingRefetch}
              value=""
              onChange={onRefetch}
              autoUpdateDelay={autoUpdateDelay}
            />
            <ButtonGroup label={t('general.Control')}>
              <BAIButton
                icon={<SquarePenIcon />}
                disabled={isStopping}
                action={async () => {
                  setSettingModalOpen(true);
                }}
              >
                {t('button.Edit')}
              </BAIButton>
              <DropdownMenu
                button={{
                  label: t('button.More'),
                  icon: <EllipsisVertical size="1em" />,
                  isIconOnly: true,
                }}
                hasChevron={false}
                // The trigger sits at the card's right edge: with the default
                // start alignment the panel gets only the strip between the
                // button and the viewport and clips its label (FR-3894).
                placement="below"
                alignment="end"
                items={[
                  {
                    label: t('deployment.DeleteDeployment'),
                    icon: <Trash2 size="1em" />,
                    variant: 'destructive',
                    isDisabled: isStopping || isInFlightTerminateMutation,
                    onClick: () => setIsDeleteModalOpen(true),
                  },
                ]}
              />
            </ButtonGroup>
          </BAIFlex>
        }
      >
        <DeploymentOverviewContent
          deployment={deployment}
          onEditLabels={() => setIsLabelModalOpen(true)}
          onClickSchedulingHistoryAction={
            deployment?.entityId
              ? async () => {
                  // Render-as-you-fetch: start the request in the open event.
                  loadDeploymentHistoryQuery(
                    {
                      deploymentId: deployment.entityId,
                      limit: 10,
                      offset: 0,
                    },
                    { fetchPolicy: 'store-and-network' },
                  );
                  setHistoryModalOpen(true);
                }
              : undefined
          }
        />
      </BAICard>
      {/* Edit-only call site: the deployment already belongs to a project, so
          the props union rejects a `project` here entirely (ADR-0001). That
          member requires a non-null fragment, hence the guard. */}
      {deployment != null && (
        <DeploymentSettingModal
          open={settingModalOpen}
          deploymentFrgmt={deployment}
          onRequestClose={(success) => {
            setSettingModalOpen(false);
            if (success) onRefetch();
          }}
        />
      )}
      {deployment != null && (
        <BAIEntityLabelSettingModal
          open={isLabelModalOpen}
          entityType="deployment"
          targets={[
            {
              entityId: deployment.entityId,
              name: deployment.name,
            },
          ]}
          entityLabelsFrgmt={deployment.entityLabels}
          onRequestClose={(success) => {
            setIsLabelModalOpen(false);
            if (success) onRefetch();
          }}
        />
      )}
      <BAIDeleteConfirmModal
        open={isDeleteModalOpen}
        title={t('deployment.DeleteDeployment')}
        target={t('deployment.Deployment')}
        items={
          deploymentName ? [{ key: deploymentName, label: deploymentName }] : []
        }
        confirmText={deploymentName}
        requireConfirmInput
        inputProps={{ placeholder: deploymentName }}
        okButtonProps={{ loading: isInFlightTerminateMutation }}
        onOk={handleTerminate}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
      {deploymentHistoryQueryRef != null && (
        <BAIUnmountAfterClose>
          <DeploymentSchedulingHistoryModal
            open={historyModalOpen}
            queryRef={deploymentHistoryQueryRef}
            onReload={loadDeploymentHistoryQuery}
            onCancel={() => setHistoryModalOpen(false)}
          />
        </BAIUnmountAfterClose>
      )}
    </>
  );
};

export default DeploymentBasicInfoCard;
