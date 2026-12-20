/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentBasicInfoCard_deployment$data,
  DeploymentBasicInfoCard_deployment$key,
} from '../../../__generated__/DeploymentBasicInfoCard_deployment.graphql';
import { DeploymentSchedulingHistoryModalQuery } from '../../../__generated__/DeploymentSchedulingHistoryModalQuery.graphql';
import { useWebUINavigate } from '../../../hooks';
import { useProjectPath } from '../../../hooks/useRouteScope';
import DeploymentSchedulingHistoryModal, {
  DeploymentSchedulingHistoryQuery,
} from './DeploymentSchedulingHistoryModal';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIMetadataListItem,
  BAICard,
  BAIDeploymentStatusBadge,
  BAIDeploymentTagTokens,
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIFlex,
  BAIId,
  BAIMetadataList,
  BAIText,
  BAIUnmountAfterClose,
  BAIBooleanToken,
  isDeploymentInStoppedCategory,
  toEntityLabelFilter,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import type { BAIDeploymentStatus } from 'backend.ai-ui';
import { History } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useQueryLoader } from 'react-relay';

interface DeploymentBasicInfoCardProps {
  deploymentFrgmt: DeploymentBasicInfoCard_deployment$key | null;
  onRefetch: () => void;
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
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const isLabelable = useIsLabelableEntityType('deployment');

  const projectName =
    deployment?.metadata.projectV2?.basicInfo?.name ??
    deployment?.metadata.projectId;

  // PILOT-DECISION: antd Descriptions `bordered` and its responsive column
  // map ({xs:1..xxl:2}) have no MetadataList equivalent — Astryx's flat list
  // is the design, and the container-driven layout handles narrow widths.
  // Rendered with the wide-case `columns={2}`.
  return (
    <BAIMetadataList columns={2}>
      <BAIMetadataListItem label={t('deployment.Lifecycle')}>
        {deployment?.metadata.status ? (
          <BAIFlex align="center" gap="xs">
            <BAIDeploymentStatusBadge
              status={deployment.metadata.status as BAIDeploymentStatus}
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
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.EndpointUrl')}>
        {deployment?.networkAccess.endpointUrl ? (
          <BAIText copyable>{deployment.networkAccess.endpointUrl}</BAIText>
        ) : (
          renderFallback()
        )}
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.Visibility')}>
        <BAIBooleanToken
          value={deployment?.networkAccess.openToPublic}
          trueLabel={t('deployment.Public')}
          falseLabel={t('deployment.Private')}
          fallback={renderFallback()}
        />
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.DesiredReplicas')}>
        {deployment?.replicaState?.desiredReplicaCount ?? renderFallback()}
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.Tags')}>
        <BAIDeploymentTagTokens
          metadataFrgmt={deployment?.metadata ?? null}
          fallback={renderFallback()}
        />
      </BAIMetadataListItem>
      {isLabelable && (
        <BAIMetadataListItem label={t('entityLabel.Labels')}>
          <BAIEntityLabelCell
            entityLabelsFrgmt={deployment?.entityLabels}
            onEdit={onEditLabels}
            editDisabledReason={
              isDeploymentInStoppedCategory(deployment?.metadata.status)
                ? t('deployment.DeploymentStopped')
                : undefined
            }
            onLabelClick={(label) => {
              webuiNavigate({
                pathname: buildProjectPath('deployments'),
                search: new URLSearchParams({
                  filter: JSON.stringify(toEntityLabelFilter(label)),
                }).toString(),
              });
            }}
          />
        </BAIMetadataListItem>
      )}
      <BAIMetadataListItem label={t('deployment.DeploymentId')}>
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
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('modelStore.ResourceGroup')}>
        {deployment?.metadata.resourceGroupName || renderFallback()}
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.Project')}>
        {projectName || renderFallback()}
      </BAIMetadataListItem>
      <BAIMetadataListItem label={t('deployment.Domain')}>
        {deployment?.metadata.domainName || renderFallback()}
      </BAIMetadataListItem>
    </BAIMetadataList>
  );
};

const DeploymentBasicInfoCard: React.FC<DeploymentBasicInfoCardProps> = ({
  deploymentFrgmt,
  onRefetch,
}) => {
  const { t } = useTranslation();

  const deployment = useFragment(
    graphql`
      fragment DeploymentBasicInfoCard_deployment on ModelDeployment {
        id
        entityId
        metadata {
          name
          projectId
          domainName
          status
          resourceGroupName
          projectV2 {
            basicInfo {
              name
            }
          }
          ...BAIDeploymentTagTokens_metadata
        }
        networkAccess {
          openToPublic
          endpointUrl
        }
        replicaState {
          desiredReplicaCount
        }
        entityLabels(limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
      }
    `,
    deploymentFrgmt,
  );

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const [deploymentHistoryQueryRef, loadDeploymentHistoryQuery] =
    useQueryLoader<DeploymentSchedulingHistoryModalQuery>(
      DeploymentSchedulingHistoryQuery,
    );

  return (
    <>
      <BAICard title={t('deployment.BasicInformation')}>
        <DeploymentOverviewContent
          deployment={deployment}
          onEditLabels={() => setIsLabelModalOpen(true)}
          onClickSchedulingHistoryAction={
            deployment?.entityId
              ? async () => {
                  // Render-as-you-fetch: start the request in the open event.
                  loadDeploymentHistoryQuery(
                    {
                      scope: {
                        deploymentId: deployment.entityId,
                      },
                      orderBy: [{ field: 'UPDATED_AT', direction: 'DESC' }],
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
      {deployment != null && (
        <BAIEntityLabelSettingModal
          open={isLabelModalOpen}
          entityType="deployment"
          targets={[
            {
              entityId: deployment.entityId,
              name: deployment.metadata.name,
            },
          ]}
          entityLabelsFrgmt={deployment.entityLabels}
          onRequestClose={(success) => {
            setIsLabelModalOpen(false);
            if (success) onRefetch();
          }}
        />
      )}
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
