/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionDetailMountFolderQuery } from '../__generated__/DeploymentRevisionDetailMountFolderQuery.graphql';
import type { DeploymentRevisionDetail_modelRevision$key } from '../__generated__/DeploymentRevisionDetail_modelRevision.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../__generated__/DeploymentRevisionDetail_revision.graphql';
import {
  jsonToEntries,
  parseModelDefinition,
} from '../helper/deploymentRevisionJson';
import { formatShellCommand } from '../helper/parseCliCommand';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
// Co-located CSS (P17): keeps long values (model paths, image refs, shell
// commands) wrapping inside their MetadataList cell instead of overflowing
// the drawer, and provides the spinner animation for the "Applying" badge
// (previously antd's `.anticon-spin`).
import './DeploymentRevisionDetail.css';
import FolderLink from './FolderLink';
import SourceCodeView from './SourceCodeView';
import { Badge } from '@lablup/ui-common/Badge';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import * as stylex from '@stylexjs/stylex';
import {
  BAICard,
  BAIFlex,
  BAIId,
  BAIImageNodeSimpleTagV2,
  BAIMetadataList,
  BAIResourceNumberWithIcon,
  BAIText,
  filterOutEmpty,
  useBAIBreakpoint,
  convertToBinaryUnit,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { LoaderCircle } from 'lucide-react';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

const renderFallback = () => <Text color="secondary">-</Text>;

const styles = stylex.create({
  // Astryx Badge shrinks with an ellipsis by default; in the revision row the ID gives way instead.
  statusBadge: { flexShrink: 0 },
});

/**
 * MetadataList item descriptor. Mirrors the antd `DescriptionsItemType`
 * shape this file used before conversion, minus `span` (items flow in
 * order — see the PILOT-DECISION at the render site).
 */
interface RevisionDetailItem {
  key: string;
  label: string;
  children: React.ReactNode;
}

// `DeploymentRevisionMount` carries the folder id only, so the name is read here.
export const ExtraMountFolderLink: React.FC<{ folderId: string }> = ({
  folderId,
}) => {
  'use memo';
  const { vfolder } =
    useLazyLoadQuery<DeploymentRevisionDetailMountFolderQuery>(
      graphql`
        query DeploymentRevisionDetailMountFolderQuery($id: UUID!) {
          vfolder(id: $id) {
            entityId
            name
          }
        }
      `,
      { id: folderId },
      { fetchPolicy: 'store-or-network' },
    );
  return vfolder ? (
    <FolderLink folderId={vfolder.entityId} folderName={vfolder.name} />
  ) : (
    <Text color="secondary">{folderId}</Text>
  );
};

const DeploymentRevisionDetail: React.FC<{
  revisionFrgmt: DeploymentRevisionDetail_revision$key;
  /** The model revision of `revisionFrgmt`; without it the model rows show `-`. */
  modelRevisionFrgmt?: DeploymentRevisionDetail_modelRevision$key | null;
  /** Shows the model rows, which a general deployment does not have. */
  isModelDeployment?: boolean;
  status?: 'current' | 'deploying' | 'none';
  /**
   * When `true`, render the revision number and revision ID together in a
   * single "Revision (ID)" item, mirroring the revision history table.
   * Defaults to `false`, which keeps the two-item layout used by the
   * revision detail drawer.
   */
  mergeRevisionInfo?: boolean;
}> = ({
  revisionFrgmt,
  modelRevisionFrgmt,
  isModelDeployment = false,
  status = 'none',
  mergeRevisionInfo = false,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { allowCustomModelDefinitionPath } = useEffectiveLoginConfig();
  const screens = useBAIBreakpoint();

  const revision = useFragment(
    graphql`
      fragment DeploymentRevisionDetail_revision on DeploymentRevision {
        id
        fieldId
        revisionNumber
        createdAt
        clusterMode
        clusterSize
        resourceSlots {
          slotName
          quantity
        }
        resourceOpts
        environ
        mounts {
          vfolderId
          mountDestination
          mountPermission
          subpath
        }
        image {
          id
          entityId
          ...BAIImageNodeSimpleTagV2Fragment
        }
      }
    `,
    revisionFrgmt,
  );
  const modelRevision = useFragment(
    graphql`
      fragment DeploymentRevisionDetail_modelRevision on ModelRevision {
        runtimeVariant {
          name
          # The names of the preset values are read from the preset list of the
          # runtime variant. A preset past the 100th shows its key.
          presets(limit: 100) {
            items {
              entityId
              name
              displayName
              key
            }
          }
        }
        presetValues {
          runtimeVariantPresetId
          key
          value
        }
        modelMountConfig {
          vfolderId
          mountDestination
          definitionPath
          subpath
          vfolder {
            entityId
            name
          }
        }
        modelDefinitionOverride
      }
    `,
    modelRevisionFrgmt ?? null,
  );

  const mountConfig = modelRevision?.modelMountConfig;
  // A general deployment names no model (ADR 0065).
  const hasModel = isModelDeployment;
  const extraMounts = revision.mounts;
  // Drop empty / unnamed entries so the rendered shell block doesn't show
  // bare `="value"` lines if the backend ever returns one.
  const namedEnvironEntries = jsonToEntries(revision.environ);
  // Runtime-variant preset values the revision was built with (the same
  // parameters set in the Add Revision "Runtime Parameters" form, e.g. DType /
  // Quantization). The label is the display name of the preset in the
  // runtime variant's preset list, then its name; a preset that list does not
  // hold (deleted, or past the first 100) shows the key the value was saved with.
  const variantPresets = modelRevision?.runtimeVariant?.presets.items ?? [];
  const presetValues = (modelRevision?.presetValues ?? []).map((entry) => {
    const preset = variantPresets.find(
      (item) => item.entityId === entry.runtimeVariantPresetId,
    );
    return {
      id: entry.runtimeVariantPresetId ?? entry.key,
      value: entry.value,
      label: preset?.displayName || preset?.name || entry.key,
    };
  });
  const resourceSlots = revision.resourceSlots;
  // Shared memory lives in `resourceOpts` as a `shmem` entry (e.g. "64m");
  // surface just that entry per FR-3005.
  const shmemValue = jsonToEntries(revision.resourceOpts).find(
    (entry) => entry.name === 'shmem',
  )?.value;
  const image = revision.image;

  const statusBadge =
    status === 'current' ? (
      <Badge
        variant="success"
        label={t('deployment.Current')}
        xstyle={styles.statusBadge}
      />
    ) : status === 'deploying' ? (
      <Badge
        variant="warning"
        icon={
          <LoaderCircle
            className="deployment-revision-detail-spin"
            size="1em"
          />
        }
        label={t('deployment.Applying')}
        xstyle={styles.statusBadge}
      />
    ) : null;

  // PILOT-DECISION: antd Descriptions `bordered`, per-item `span`, and the
  // `styles.label/content` word-break objects have no MetadataList
  // destination. `bordered` is dropped (Astryx's flat list is the design),
  // items flow in source order without spanning, and the content wrapping
  // rules moved to the co-located CSS file. Label width survives via the
  // `label={{ position, width }}` prop.
  const baseItems: RevisionDetailItem[] = filterOutEmpty([
    mergeRevisionInfo
      ? {
          key: 'revision',
          label: t('deployment.RevisionNumberWithID'),
          children:
            revision.revisionNumber != null || revision.fieldId ? (
              <BAIFlex gap="xs" align="center">
                {revision.revisionNumber != null ? (
                  <BAIText>{`#${revision.revisionNumber}`}</BAIText>
                ) : null}
                {revision.fieldId ? (
                  <BAIFlex gap={0} align="center" style={{ minWidth: 0 }}>
                    {'('}
                    <BAIId uuid={revision.fieldId} />
                    {')'}
                  </BAIFlex>
                ) : null}
                {statusBadge}
              </BAIFlex>
            ) : (
              renderFallback()
            ),
        }
      : {
          key: 'revision-number',
          label: t('deployment.RevisionNumber'),
          children:
            revision.revisionNumber != null ? (
              <BAIText>{`#${revision.revisionNumber}`}</BAIText>
            ) : (
              renderFallback()
            ),
        },
    !mergeRevisionInfo && {
      key: 'revision-id',
      label: t('modelService.RevisionID'),
      children: revision.fieldId ? (
        <BAIFlex gap="xs" align="center">
          <BAIId uuid={revision.fieldId} style={{ maxWidth: '100%' }} />
          {statusBadge}
        </BAIFlex>
      ) : (
        renderFallback()
      ),
    },
    {
      key: 'created-at',
      label: t('general.CreatedAt'),
      children: revision.createdAt
        ? dayjs(revision.createdAt).format('lll')
        : renderFallback(),
    },
    {
      key: 'resource-slots',
      label: t('session.launcher.ResourceAllocation'),
      children:
        resourceSlots.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xxs">
            <BAIFlex gap="sm" wrap="wrap">
              {resourceSlots
                .filter(
                  (slot): slot is typeof slot & { slotName: string } =>
                    !!slot.slotName,
                )
                .map((slot) => {
                  const rawValue = String(slot.quantity);
                  const value =
                    slot.slotName === 'mem'
                      ? String(convertToBinaryUnit(rawValue, '')?.number ?? 0)
                      : String(parseFloat(rawValue));
                  return (
                    <BAIResourceNumberWithIcon
                      key={slot.slotName}
                      type={slot.slotName}
                      value={value}
                    />
                  );
                })}
            </BAIFlex>
            {shmemValue && (
              // Shared memory is part of the resource allocation, not a
              // standalone setting — show it as secondary text beneath the
              // resource chips (FR-3005).
              <Text color="secondary">
                {`(${t('resourcePreset.SharedMemory')} ${shmemValue})`}
              </Text>
            )}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    hasModel && {
      key: 'model-folder',
      label: t('deployment.ModelFolder'),
      children: mountConfig?.vfolder ? (
        <BAIFlex direction="column" align="start">
          <FolderLink
            folderId={mountConfig.vfolder.entityId}
            folderName={mountConfig.vfolder.name}
          />
          {mountConfig.mountDestination && (
            <Text color="secondary">{mountConfig.mountDestination}</Text>
          )}
          {mountConfig.subpath && (
            <Text color="secondary">
              {`${t('modelService.Subpath')}: ${mountConfig.subpath}`}
            </Text>
          )}
        </BAIFlex>
      ) : mountConfig?.vfolderId ? (
        <Text color="secondary">{mountConfig.vfolderId}</Text>
      ) : (
        renderFallback()
      ),
    },
    hasModel &&
      allowCustomModelDefinitionPath && {
        key: 'model-definition-path',
        label: t('deployment.ModelDefinitionPath'),
        children: mountConfig?.definitionPath || renderFallback(),
      },
    {
      key: 'extra-mounts',
      label: t('deployment.AdditionalMounts'),
      children:
        extraMounts.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xs">
            {extraMounts.map((mount, idx) => (
              <BAIFlex
                key={mount.vfolderId ?? idx}
                direction="column"
                align="start"
              >
                {mount.vfolderId ? (
                  <Suspense
                    fallback={<Text color="secondary">{mount.vfolderId}</Text>}
                  >
                    <ExtraMountFolderLink folderId={mount.vfolderId} />
                  </Suspense>
                ) : (
                  renderFallback()
                )}
                <BAIFlex gap="xs" align="center" wrap="wrap">
                  {mount.mountDestination && (
                    <Text color="secondary">{mount.mountDestination}</Text>
                  )}
                  <Token label={mount.mountPermission} />
                </BAIFlex>
              </BAIFlex>
            ))}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    hasModel && {
      key: 'runtime-variant',
      label: t('deployment.RuntimeVariant'),
      children: modelRevision?.runtimeVariant?.name || renderFallback(),
    },
    hasModel && {
      key: 'runtime-preset-values',
      label: t('modelService.RuntimeParamTitle'),
      children:
        presetValues.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xxs">
            {presetValues.map((preset) => (
              <Text key={preset.id}>
                {`- ${preset.label}: ${preset.value}`}
              </Text>
            ))}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    {
      key: 'image',
      label: t('deployment.Image'),
      children: image ? (
        <BAIImageNodeSimpleTagV2 imageFrgmt={image} />
      ) : (
        renderFallback()
      ),
    },
    {
      key: 'cluster-mode',
      label: t('deployment.ClusterMode'),
      children: (
        <Text>
          {revision.clusterMode} / {revision.clusterSize}
        </Text>
      ),
    },
    {
      key: 'environ',
      label: t('deployment.Environ'),
      children:
        namedEnvironEntries.length > 0 ? (
          <SourceCodeView language="shell">
            {namedEnvironEntries
              .map((entry) => {
                // Render `KEY="VALUE"` with shell escaping so a value
                // containing a literal `"`, `\`, `$`, backtick, or newline
                // stays valid (and copy-pasteable) shell.
                const value = (entry.value ?? '')
                  .replace(/\\/g, '\\\\')
                  .replace(/"/g, '\\"')
                  .replace(/\$/g, '\\$')
                  .replace(/`/g, '\\`')
                  .replace(/\n/g, '\\n');
                return `${entry.name}="${value}"`;
              })
              .join('\n')}
          </SourceCodeView>
        ) : (
          renderFallback()
        ),
    },
  ]);

  const models = parseModelDefinition(modelRevision?.modelDefinitionOverride);
  const modelItems: RevisionDetailItem[] = models.flatMap((model, idx) => {
    const prefix = models.length > 1 ? `[${idx}] ` : '';
    const items: RevisionDetailItem[] = filterOutEmpty([
      hasModel && {
        key: `model-name-${idx}`,
        label: `${prefix}${t('modelStore.ModelName')}`,
        children: model.name || renderFallback(),
      },
      hasModel && {
        key: `model-path-${idx}`,
        label: `${prefix}${t('modelStore.ModelPath')}`,
        children: model.modelPath || renderFallback(),
      },
      ...(model.service
        ? ([
            {
              key: `model-start-command-${idx}`,
              label: `${prefix}${t('modelService.StartCommand')}`,
              children:
                model.service.command || model.service.startCommand ? (
                  <SourceCodeView language="shell">
                    {/* The single string is shown verbatim so quotes and
                        shell syntax are preserved. A token list is joined
                        with shell-quoting so it round-trips. */}
                    {model.service.command ??
                      formatShellCommand([
                        ...(model.service.startCommand ?? []),
                      ])}
                  </SourceCodeView>
                ) : (
                  renderFallback()
                ),
            },
            {
              key: `model-port-${idx}`,
              label: `${prefix}${t('modelService.Port')}`,
              children: model.service.port ?? renderFallback(),
            },
            {
              key: `model-shell-${idx}`,
              label: `${prefix}${t('modelService.Shell')}`,
              children: model.service.shell || renderFallback(),
            },
            {
              key: `model-pre-start-actions-${idx}`,
              label: `${prefix}${t('modelService.PreStartActions')}`,
              children:
                model.service.preStartActions.length > 0 ? (
                  <SourceCodeView language="shell">
                    {model.service.preStartActions
                      .map((pre) => {
                        // `args` is a free-form JSON value; serialize compactly
                        // so it renders as a single readable line per action.
                        const args =
                          pre.args == null
                            ? ''
                            : ` ${JSON.stringify(pre.args)}`;
                        return `${pre.action}${args}`;
                      })
                      .join('\n')}
                  </SourceCodeView>
                ) : (
                  renderFallback()
                ),
            },
            ...(model.service.healthCheck
              ? ([
                  {
                    key: `model-healthcheck-path-${idx}`,
                    label: `${prefix}${t('modelService.HealthCheck')}`,
                    children:
                      model.service.healthCheck.path || renderFallback(),
                  },
                  {
                    key: `model-initial-delay-${idx}`,
                    label: `${prefix}${t('modelService.InitialDelay')}`,
                    children:
                      model.service.healthCheck.initialDelay ??
                      renderFallback(),
                  },
                  {
                    key: `model-max-retries-${idx}`,
                    label: `${prefix}${t('modelService.MaxRetries')}`,
                    children:
                      model.service.healthCheck.maxRetries ?? renderFallback(),
                  },
                  {
                    key: `model-interval-${idx}`,
                    label: `${prefix}${t('modelService.Interval')}`,
                    children:
                      model.service.healthCheck.interval ?? renderFallback(),
                  },
                  {
                    key: `model-max-wait-time-${idx}`,
                    label: `${prefix}${t('modelService.MaxWaitTime')}`,
                    children:
                      model.service.healthCheck.maxWaitTime ?? renderFallback(),
                  },
                  {
                    key: `model-expected-status-code-${idx}`,
                    label: `${prefix}${t('modelService.ExpectedStatusCode')}`,
                    children:
                      model.service.healthCheck.expectedStatusCode ??
                      renderFallback(),
                  },
                ] as RevisionDetailItem[])
              : []),
          ] as RevisionDetailItem[])
        : []),
    ]);
    return items;
  });

  return (
    <BAICard>
      <BAIMetadataList
        className="deployment-revision-detail-metadata"
        columns={screens.md ? 2 : 1}
        label={{ position: 'start', width: screens.md ? 160 : 120 }}
      >
        {[...baseItems, ...modelItems].map((item) => (
          <MetadataListItem key={item.key} label={item.label}>
            {item.children}
          </MetadataListItem>
        ))}
      </BAIMetadataList>
    </BAICard>
  );
};

export default DeploymentRevisionDetail;
