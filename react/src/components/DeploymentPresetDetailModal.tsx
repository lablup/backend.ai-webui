/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentPresetDetailModalFragment$key } from '../__generated__/DeploymentPresetDetailModalFragment.graphql';
import {
  jsonToEntries,
  parseModelDefinition,
} from '../helper/deploymentRevisionJson';
import type { ResourceAllocationFormValue } from '../types/resourceAllocation';
import { ProjectPresetIngressFrontends } from './PresetIngressFrontends';
import { ResourceNumbersOfSession } from './ResourceNumbersOfSession';
import { Heading } from '@lablup/ui-common/Heading';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAICard,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIMetadataList,
  BAIModal,
  BAIModalProps,
  BAISkeleton,
  BAIText,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentPresetDetailModalProps extends BAIModalProps {
  /**
   * Fragment reference for the preset to display. May be `null`/`undefined`
   * when the modal is mounted but no preset is active (e.g., during the
   * close animation under `BAIUnmountAfterClose`). In that case the modal
   * renders the "preset not found" placeholder. Callers typically obtain
   * the fragment by spreading `DeploymentPresetDetailModalFragment` on a
   * preset node from an existing list query, or by wrapping a tiny
   * `useLazyLoadQuery` loader for paginated cases where the preset isn't
   * already in the local list.
   */
  presetFrgmt: DeploymentPresetDetailModalFragment$key | null | undefined;
  /** The project of the screen, whose usable groups name the preset's. */
  projectId: string | null | undefined;
}

const DeploymentPresetDetailModal: React.FC<
  DeploymentPresetDetailModalProps
> = ({ presetFrgmt, projectId, ...modalProps }) => {
  'use memo';

  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('deployment_preset');

  const preset = useFragment(
    graphql`
      fragment DeploymentPresetDetailModalFragment on DeploymentRevisionPreset {
        id
        entityId
        name
        description
        runtimeVariantId
        runtimeVariant {
          id
          name
        }
        clusterMode
        clusterSize
        image {
          id
          name
        }
        resourceOpts
        resourceSlots {
          slotName
          quantity
        }
        deploymentDefaults {
          ingressFrontends {
            targetPort
            ingressGatewayGroupId
          }
          replicaCount
          revisionHistoryLimit
          strategy
        }
        modelDefinition
      }
    `,
    presetFrgmt ?? null,
  );

  // The Image row falls back to "-" when `image` does not resolve. This replaces the previous secondary
  // useImageCanonicalName(imageId) lookup now that the preset exposes the
  // resolved image directly (BA-5952).
  const imageCanonicalName = preset?.image?.name;

  const resourceOpts = jsonToEntries(preset?.resourceOpts);
  const shmem = resourceOpts.find((opt) => opt.name === 'shmem')?.value;

  const models = parseModelDefinition(preset?.modelDefinition);
  const healthCheck = models.find((m) => m.service?.healthCheck)?.service
    ?.healthCheck;
  const isHealthCheckEnabled = healthCheck?.enable ?? false;
  const hasServiceConfig = models.length > 0;

  return (
    <BAIModal
      centered
      title={t('modelService.DeploymentPresetDetail')}
      footer={null}
      width={720}
      {...modalProps}
    >
      {!preset ? (
        <Text color="secondary">{t('modelService.PresetNotFound')}</Text>
      ) : (
        <BAIFlex direction="column" align="stretch" gap="sm">
          {/* PILOT-DECISION: antd Descriptions `size="small"` has no
              MetadataList equivalent — dropped throughout this modal;
              Astryx's default density is the design. */}
          <Heading level={5}>{preset.name}</Heading>
          {preset.description && (
            <Text color="secondary">{preset.description}</Text>
          )}
          {isLabelable && (
            <BAIMetadataList columns={1}>
              <MetadataListItem label={t('entityLabel.Labels')}>
                <BAIEntityLabelTargetCell
                  entityType="deployment_preset"
                  entityId={preset.entityId}
                  name={preset.name}
                />
              </MetadataListItem>
            </BAIMetadataList>
          )}
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionImage')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIMetadataList columns={1}>
              <MetadataListItem label={t('adminDeploymentPreset.Image')}>
                {imageCanonicalName ? (
                  <BAIText copyable>{imageCanonicalName}</BAIText>
                ) : (
                  '-'
                )}
              </MetadataListItem>
              <MetadataListItem label={t('adminDeploymentPreset.Runtime')}>
                {preset.runtimeVariant?.name ?? preset.runtimeVariantId}
              </MetadataListItem>
            </BAIMetadataList>
          </BAICard>
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionCluster')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIMetadataList columns={2}>
              <MetadataListItem label={t('adminDeploymentPreset.ClusterMode')}>
                {preset.clusterMode || '-'}
              </MetadataListItem>
              <MetadataListItem label={t('adminDeploymentPreset.ClusterSize')}>
                {preset.clusterSize}
              </MetadataListItem>
            </BAIMetadataList>
          </BAICard>
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionResources')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIFlex direction="column" align="stretch" gap="xs">
              <ResourceNumbersOfSession
                resource={
                  {
                    ...Object.fromEntries(
                      (preset.resourceSlots ?? []).map((s) =>
                        s.slotName === 'cpu'
                          ? [s.slotName, parseFloat(s.quantity)]
                          : [s.slotName, s.quantity],
                      ),
                    ),
                    ...(shmem ? { shmem } : {}),
                  } as ResourceAllocationFormValue['resource']
                }
              />
              {resourceOpts.filter((o) => o.name !== 'shmem').length > 0 && (
                <BAIMetadataList columns={2}>
                  {resourceOpts
                    .filter((opt) => opt.name !== 'shmem')
                    .map((opt) => (
                      <MetadataListItem key={opt.name} label={opt.name}>
                        {opt.value}
                      </MetadataListItem>
                    ))}
                </BAIMetadataList>
              )}
            </BAIFlex>
          </BAICard>
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionDeploymentDefaults')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIMetadataList columns={2}>
              <MetadataListItem label={t('adminDeploymentPreset.Replicas')}>
                {preset.deploymentDefaults.replicaCount}
              </MetadataListItem>
              <MetadataListItem
                label={t('adminDeploymentPreset.RevisionHistoryLimit')}
              >
                {preset.deploymentDefaults.revisionHistoryLimit ?? '-'}
              </MetadataListItem>
              <MetadataListItem label={t('adminDeploymentPreset.Strategy')}>
                {preset.deploymentDefaults.strategy}
              </MetadataListItem>
              <MetadataListItem
                label={t('ingressGatewayGroup.IngressGatewayGroup')}
              >
                <Suspense fallback={<BAISkeleton variant="input" />}>
                  <ProjectPresetIngressFrontends
                    projectId={projectId}
                    frontends={preset.deploymentDefaults.ingressFrontends}
                  />
                </Suspense>
              </MetadataListItem>
            </BAIMetadataList>
          </BAICard>
          {hasServiceConfig && (
            <BAICard
              size="small"
              title={t('adminDeploymentPreset.SectionHealthCheck')}
              styles={{ body: { paddingTop: 0 } }}
            >
              <BAIMetadataList columns={isHealthCheckEnabled ? 2 : 1}>
                <MetadataListItem
                  label={t('adminDeploymentPreset.modelDef.EnableHealthCheck')}
                >
                  {isHealthCheckEnabled
                    ? t('general.Enabled')
                    : t('general.Disabled')}
                </MetadataListItem>
                {isHealthCheckEnabled && (
                  <>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckPath',
                      )}
                    >
                      {healthCheck?.path ?? '-'}
                    </MetadataListItem>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckInterval',
                      )}
                    >
                      {healthCheck?.interval ?? '-'}
                    </MetadataListItem>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckMaxRetries',
                      )}
                    >
                      {healthCheck?.maxRetries ?? '-'}
                    </MetadataListItem>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckMaxWaitTime',
                      )}
                    >
                      {healthCheck?.maxWaitTime ?? '-'}
                    </MetadataListItem>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckExpectedStatus',
                      )}
                    >
                      {healthCheck?.expectedStatusCode ?? '-'}
                    </MetadataListItem>
                    <MetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckInitialDelay',
                      )}
                    >
                      {healthCheck?.initialDelay ?? '-'}
                    </MetadataListItem>
                  </>
                )}
              </BAIMetadataList>
            </BAICard>
          )}
        </BAIFlex>
      )}
    </BAIModal>
  );
};

export default DeploymentPresetDetailModal;
