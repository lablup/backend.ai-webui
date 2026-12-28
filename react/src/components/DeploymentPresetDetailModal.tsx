/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentPresetDetailModalFragment$key } from '../__generated__/DeploymentPresetDetailModalFragment.graphql';
import { ResourceNumbersOfSession } from './ResourceNumbersOfSession';
import type { ResourceAllocationFormValue } from './SessionFormItems/ResourceAllocationFormItems';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIMetadataListItem,
  BAICard,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIMetadataList,
  BAIModal,
  BAIModalProps,
  BAIText,
  useIsLabelableEntityType,
  BAISkeleton,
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
}

const DeploymentPresetDetailModal: React.FC<
  DeploymentPresetDetailModalProps
> = ({ presetFrgmt, ...modalProps }) => {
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
        cluster {
          clusterMode
          clusterSize
        }
        execution {
          imageId
          startupCommand
          bootstrapScript
          environ {
            key
            value
          }
        }
        image {
          id
          identity {
            canonicalName
          }
        }
        resource {
          resourceOpts {
            name
            value
          }
        }
        resourceSlots {
          slotName
          quantity
        }
        deploymentDefaults {
          openToPublic
          replicaCount
          revisionHistoryLimit
          deploymentStrategy
        }
        presetValues {
          presetId
          value
        }
        modelDefinition {
          models {
            name
            service {
              healthCheck {
                enable
                interval
                path
                maxRetries
                maxWaitTime
                expectedStatusCode
                initialDelay
              }
            }
          }
        }
      }
    `,
    presetFrgmt ?? null,
  );

  // The Image row falls back to "-" when `image` does not resolve. This replaces the previous secondary
  // useImageCanonicalName(imageId) lookup now that the preset exposes the
  // resolved image directly (BA-5952).
  const imageCanonicalName = preset?.image?.identity?.canonicalName;

  const shmem = preset?.resource?.resourceOpts?.find(
    (opt) => opt.name === 'shmem',
  )?.value;

  const healthCheck = preset?.modelDefinition?.models?.find(
    (m) => m.service?.healthCheck,
  )?.service?.healthCheck;
  const isHealthCheckEnabled = healthCheck?.enable ?? false;
  const hasServiceConfig = (preset?.modelDefinition?.models?.length ?? 0) > 0;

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
              <BAIMetadataListItem label={t('entityLabel.Labels')}>
                <Suspense
                  fallback={<BAISkeleton variant="input" size="small" />}
                >
                  <BAIEntityLabelTargetCell
                    entityType="deployment_preset"
                    entityId={preset.entityId}
                    name={preset.name}
                  />
                </Suspense>
              </BAIMetadataListItem>
            </BAIMetadataList>
          )}
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionImage')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIMetadataList columns={1}>
              <BAIMetadataListItem label={t('adminDeploymentPreset.Image')}>
                {imageCanonicalName ? (
                  <BAIText copyable>{imageCanonicalName}</BAIText>
                ) : (
                  '-'
                )}
              </BAIMetadataListItem>
              <BAIMetadataListItem label={t('adminDeploymentPreset.Runtime')}>
                {preset.runtimeVariant?.name ?? preset.runtimeVariantId}
              </BAIMetadataListItem>
            </BAIMetadataList>
          </BAICard>
          <BAICard
            size="small"
            title={t('adminDeploymentPreset.SectionCluster')}
            styles={{ body: { paddingTop: 0 } }}
          >
            <BAIMetadataList columns={2}>
              <BAIMetadataListItem
                label={t('adminDeploymentPreset.ClusterMode')}
              >
                {preset.cluster?.clusterMode || '-'}
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('adminDeploymentPreset.ClusterSize')}
              >
                {preset.cluster?.clusterSize ?? '-'}
              </BAIMetadataListItem>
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
              {(preset.resource?.resourceOpts?.filter((o) => o.name !== 'shmem')
                .length ?? 0) > 0 && (
                <BAIMetadataList columns={2}>
                  {(preset.resource?.resourceOpts ?? [])
                    .filter((opt) => opt.name !== 'shmem')
                    .map((opt) => (
                      <BAIMetadataListItem key={opt.name} label={opt.name}>
                        {opt.value}
                      </BAIMetadataListItem>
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
              <BAIMetadataListItem label={t('adminDeploymentPreset.Replicas')}>
                {preset.deploymentDefaults?.replicaCount ?? '-'}
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('adminDeploymentPreset.RevisionHistoryLimit')}
              >
                {preset.deploymentDefaults?.revisionHistoryLimit ?? '-'}
              </BAIMetadataListItem>
              <BAIMetadataListItem label={t('adminDeploymentPreset.Strategy')}>
                {preset.deploymentDefaults?.deploymentStrategy ?? '-'}
              </BAIMetadataListItem>
              <BAIMetadataListItem
                label={t('adminDeploymentPreset.OpenToPublic')}
              >
                {preset.deploymentDefaults?.openToPublic != null
                  ? preset.deploymentDefaults.openToPublic
                    ? t('button.Yes')
                    : t('button.No')
                  : '-'}
              </BAIMetadataListItem>
            </BAIMetadataList>
          </BAICard>
          {hasServiceConfig && (
            <BAICard
              size="small"
              title={t('adminDeploymentPreset.SectionHealthCheck')}
              styles={{ body: { paddingTop: 0 } }}
            >
              <BAIMetadataList columns={isHealthCheckEnabled ? 2 : 1}>
                <BAIMetadataListItem
                  label={t('adminDeploymentPreset.modelDef.EnableHealthCheck')}
                >
                  {isHealthCheckEnabled
                    ? t('general.Enabled')
                    : t('general.Disabled')}
                </BAIMetadataListItem>
                {isHealthCheckEnabled && (
                  <>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckPath',
                      )}
                    >
                      {healthCheck?.path ?? '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckInterval',
                      )}
                    >
                      {healthCheck?.interval ?? '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckMaxRetries',
                      )}
                    >
                      {healthCheck?.maxRetries ?? '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckMaxWaitTime',
                      )}
                    >
                      {healthCheck?.maxWaitTime ?? '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckExpectedStatus',
                      )}
                    >
                      {healthCheck?.expectedStatusCode ?? '-'}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t(
                        'adminDeploymentPreset.modelDef.HealthCheckInitialDelay',
                      )}
                    >
                      {healthCheck?.initialDelay ?? '-'}
                    </BAIMetadataListItem>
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
