/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionDetail_revision$key } from '../__generated__/DeploymentRevisionDetail_revision.graphql';
import { formatShellCommand } from '../helper/parseCliCommand';
import { isSensitiveEnv } from '../helper/sensitiveEnv';
import { useFormatSlotAmount } from '../hooks/useFormatSlotAmount';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
// Co-located CSS (P17): keeps long values (model paths, image refs, shell
// commands) wrapping inside their MetadataList cell instead of overflowing
// the drawer, and provides the spinner animation for the "Applying" badge
// (previously antd's `.anticon-spin`).
import './DeploymentRevisionDetail.css';
import FolderLink from './FolderLink';
import SourceCodeView from './SourceCodeView';
import { Badge } from '@lablup/ui-common/Badge';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import * as stylex from '@stylexjs/stylex';
import {
  BAIMetadataListItem,
  BAICard,
  BAIFlex,
  BAIId,
  BAIImageNodeSimpleTagV2,
  BAIMetadataList,
  BAIResourceNumberWithIcon,
  BAISwitch,
  BAIText,
  BAITextHighlighter,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useBAIBreakpoint,
  convertToBinaryUnit,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { LoaderCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const renderFallback = () => <Text color="secondary">-</Text>;

const styles = stylex.create({
  // Astryx Badge shrinks with an ellipsis by default; in the revision row the ID gives way instead.
  statusBadge: { flexShrink: 0 },
});

/** `revision` rows identify the revision; the other three group its settings. */
export type RevisionDetailGroup =
  | 'revision'
  | 'modelAndRuntime'
  | 'environmentAndResources'
  | 'healthCheckAndAdvanced';

export interface RevisionDetailItem {
  key: string;
  label: string;
  children: React.ReactNode;
  group: RevisionDetailGroup;
  /** The value as text, for a value that is not a string or a number. */
  searchText?: string;
}

/**
 * A service's start command as the detail shows it: the `command` string as
 * written, else the deprecated token list joined with shell quoting.
 */
const startCommandText = (service: {
  readonly command?: string | null;
  readonly startCommand?: unknown;
}): string =>
  service.command
    ? service.command
    : Array.isArray(service.startCommand)
      ? formatShellCommand(service.startCommand)
      : typeof service.startCommand === 'string'
        ? service.startCommand
        : service.startCommand
          ? JSON.stringify(service.startCommand)
          : '';

const MASKED_VALUE = '••••••';

const DeploymentRevisionDetail: React.FC<{
  revisionFrgmt: DeploymentRevisionDetail_revision$key;
  status?: 'current' | 'deploying' | 'none';
  /**
   * When `true`, render the revision number and revision ID together in a
   * single "Revision (ID)" item, mirroring the revision history table.
   * Defaults to `false`, which keeps the two-item layout used by the
   * revision detail drawer.
   */
  mergeRevisionInfo?: boolean;
  /** Lays the rows out in place of the default card. */
  renderItems?: (items: RevisionDetailItem[]) => React.ReactNode;
  /** Marked in the values that are drawn as text. */
  highlightKeyword?: string;
}> = ({
  revisionFrgmt,
  status = 'none',
  mergeRevisionInfo = false,
  renderItems,
  highlightKeyword,
}) => {
  const { t } = useTranslation();
  const { allowCustomModelDefinitionPath } = useEffectiveLoginConfig();
  const screens = useBAIBreakpoint();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const formatSlotAmount = useFormatSlotAmount();

  const revision = useFragment(
    graphql`
      fragment DeploymentRevisionDetail_revision on ModelRevision {
        id
        fieldId
        revisionNumber
        createdAt
        clusterConfig {
          mode
          size
        }
        resourceSlots {
          slotName
          quantity
        }
        resourceConfig {
          resourceOpts {
            entries {
              name
              value
            }
          }
        }
        modelRuntimeConfig {
          runtimeVariant {
            name
          }
          inferenceRuntimeConfig
          environ {
            entries {
              name
              value
            }
          }
          runtimeVariantPresetValues {
            presetId
            value
            preset {
              name
              displayName
              targetSpec {
                key
              }
            }
          }
        }
        modelMountConfig {
          vfolderId
          mountDestination
          definitionPath
          subpath
          vfolder {
            id
            name
            ...FolderLink_vfolderNode
          }
        }
        extraMounts {
          vfolderId
          mountDestination
          mountPerm
          vfolder {
            id
            name
            ...FolderLink_vfolderNode
          }
        }
        imageV2 {
          id
          identity {
            canonicalName
            architecture
          }
          ...BAIImageNodeSimpleTagV2Fragment
        }
        modelDefinition {
          models {
            name
            modelPath
            service {
              command
              startCommand
              shell
              port
              preStartActions {
                action
                args
              }
              healthCheck {
                path
                initialDelay
                maxRetries
                interval
                maxWaitTime
                expectedStatusCode
              }
            }
          }
        }
      }
    `,
    revisionFrgmt,
  );

  const clusterConfig = revision.clusterConfig;
  const runtimeConfig = revision.modelRuntimeConfig;
  const mountConfig = revision.modelMountConfig;
  const extraMounts = revision.extraMounts ?? [];
  const environEntries = runtimeConfig?.environ?.entries ?? [];
  // Drop empty / unnamed entries so the rendered shell block doesn't show
  // bare `="value"` lines if the backend ever returns one.
  const namedEnvironEntries = environEntries.filter(
    (entry): entry is typeof entry & { name: string } => !!entry.name,
  );
  const [revealsSecrets, setRevealsSecrets] = useState(false);
  const hasSensitiveEnv = namedEnvironEntries.some((entry) =>
    isSensitiveEnv(entry.name),
  );
  // A value under a credential-like name is hidden until asked for, and never searched.
  const shownEnvironEntries = namedEnvironEntries.map((entry) => ({
    name: entry.name,
    value:
      isSensitiveEnv(entry.name) && !revealsSecrets
        ? MASKED_VALUE
        : (entry.value ?? ''),
  }));
  // The label resolves as the Add Revision form's (`displayName ?? name`), then
  // falls back to the argument key or the preset id.
  const presetValues = (runtimeConfig?.runtimeVariantPresetValues ?? []).map(
    (entry) => ({
      presetId: entry.presetId,
      value: entry.value,
      label:
        entry.preset?.displayName ||
        entry.preset?.name ||
        entry.preset?.targetSpec?.key ||
        entry.presetId,
      argumentKey: entry.preset?.targetSpec?.key,
    }),
  );
  const resourceSlots = (revision.resourceSlots ?? [])
    .filter(
      (slot): slot is typeof slot & { slotName: string } => !!slot.slotName,
    )
    .map((slot) => {
      const rawValue = String(slot.quantity);
      return {
        slotName: slot.slotName,
        value:
          slot.slotName === 'mem'
            ? String(convertToBinaryUnit(rawValue, '')?.number ?? 0)
            : String(parseFloat(rawValue)),
      };
    });
  // Shared memory lives in resourceConfig.resourceOpts as a `{ name, value }`
  // entry keyed `shmem` (e.g. "64m"); surface just that entry per FR-3005.
  const shmemValue = (
    revision.resourceConfig?.resourceOpts?.entries ?? []
  ).find((entry) => entry.name === 'shmem')?.value;
  // Runtime-specific (vLLM/SGLang/…) config is a free-form JSON blob. Treat an
  // empty object as "nothing to show".
  const inferenceRuntimeConfig = runtimeConfig?.inferenceRuntimeConfig;
  const hasInferenceRuntimeConfig =
    inferenceRuntimeConfig != null &&
    !(
      typeof inferenceRuntimeConfig === 'object' &&
      Object.keys(inferenceRuntimeConfig).length === 0
    );
  const imageV2 = revision.imageV2;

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
          group: 'revision',
          children:
            revision.revisionNumber != null || revision.id ? (
              <BAIFlex gap="xs" align="center">
                {revision.revisionNumber != null ? (
                  <BAIText>{`#${revision.revisionNumber}`}</BAIText>
                ) : null}
                {revision.id ? (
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
          group: 'revision',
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
      group: 'revision',
      children: revision.id ? (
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
      group: 'revision',
      children: revision.createdAt
        ? dayjs(revision.createdAt).format('lll')
        : renderFallback(),
    },
    {
      key: 'resource-slots',
      label: t('session.launcher.ResourceAllocation'),
      group: 'environmentAndResources',
      searchText: [
        ...resourceSlots.map(({ slotName, value }) =>
          [
            slotName,
            mergedResourceSlots[slotName]?.human_readable_name,
            formatSlotAmount(slotName, value),
          ].join(' '),
        ),
        shmemValue && `${t('resourcePreset.SharedMemory')} ${shmemValue}`,
      ].join(' '),
      children:
        resourceSlots.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xxs">
            <BAIFlex gap="sm" wrap="wrap">
              {resourceSlots.map((slot) => (
                <BAIResourceNumberWithIcon
                  key={slot.slotName}
                  type={slot.slotName}
                  value={slot.value}
                />
              ))}
            </BAIFlex>
            {shmemValue && (
              // Shared memory is part of the resource allocation, not a
              // standalone setting — show it as secondary text beneath the
              // resource chips (FR-3005).
              <Text color="secondary">
                <BAITextHighlighter keyword={highlightKeyword}>
                  {`(${t('resourcePreset.SharedMemory')} ${shmemValue})`}
                </BAITextHighlighter>
              </Text>
            )}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    {
      key: 'model-folder',
      label: t('deployment.ModelFolder'),
      group: 'modelAndRuntime',
      searchText: [
        mountConfig?.vfolder?.name ?? mountConfig?.vfolderId,
        mountConfig?.mountDestination,
        mountConfig?.subpath &&
          `${t('modelService.Subpath')}: ${mountConfig.subpath}`,
      ].join(' '),
      children: mountConfig?.vfolder ? (
        <BAIFlex direction="column" align="start">
          <FolderLink vfolderNodeFrgmt={mountConfig.vfolder} />
          {mountConfig.mountDestination && (
            <Text color="secondary">
              <BAITextHighlighter keyword={highlightKeyword}>
                {mountConfig.mountDestination}
              </BAITextHighlighter>
            </Text>
          )}
          {mountConfig.subpath && (
            <Text color="secondary">
              {`${t('modelService.Subpath')}: `}
              <BAITextHighlighter keyword={highlightKeyword}>
                {mountConfig.subpath}
              </BAITextHighlighter>
            </Text>
          )}
        </BAIFlex>
      ) : mountConfig?.vfolderId ? (
        <Text color="secondary">
          <BAITextHighlighter keyword={highlightKeyword}>
            {mountConfig.vfolderId}
          </BAITextHighlighter>
        </Text>
      ) : (
        renderFallback()
      ),
    },
    allowCustomModelDefinitionPath && {
      key: 'model-definition-path',
      label: t('deployment.ModelDefinitionPath'),
      group: 'healthCheckAndAdvanced',
      children: mountConfig?.definitionPath || renderFallback(),
    },
    {
      key: 'extra-mounts',
      label: t('deployment.AdditionalMounts'),
      group: 'healthCheckAndAdvanced',
      searchText: extraMounts
        .map((mount) =>
          [
            mount.vfolder?.name ?? mount.vfolderId,
            mount.mountDestination,
            mount.mountPerm,
          ].join(' '),
        )
        .join(' '),
      children:
        extraMounts.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xs">
            {extraMounts.map((mount, idx) => (
              <BAIFlex
                key={mount.vfolderId ?? idx}
                direction="column"
                align="start"
              >
                {mount.vfolder ? (
                  <FolderLink vfolderNodeFrgmt={mount.vfolder} />
                ) : (
                  <Text color="secondary">
                    <BAITextHighlighter keyword={highlightKeyword}>
                      {mount.vfolderId}
                    </BAITextHighlighter>
                  </Text>
                )}
                <BAIFlex gap="xs" align="center" wrap="wrap">
                  {mount.mountDestination && (
                    <Text color="secondary">
                      <BAITextHighlighter keyword={highlightKeyword}>
                        {mount.mountDestination}
                      </BAITextHighlighter>
                    </Text>
                  )}
                  {mount.mountPerm && (
                    <Token
                      label={mount.mountPerm}
                      isLabelHidden
                      endContent={
                        <BAITextHighlighter keyword={highlightKeyword}>
                          {mount.mountPerm}
                        </BAITextHighlighter>
                      }
                    />
                  )}
                </BAIFlex>
              </BAIFlex>
            ))}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    {
      key: 'runtime-variant',
      label: t('deployment.RuntimeVariant'),
      group: 'modelAndRuntime',
      children: runtimeConfig?.runtimeVariant?.name || renderFallback(),
    },
    {
      key: 'runtime-preset-values',
      label: t('modelService.RuntimeParamTitle'),
      group: 'modelAndRuntime',
      // The argument key (`--max-model-len`) is what people search by.
      searchText: presetValues
        .map((preset) =>
          [preset.label, preset.argumentKey, preset.value].join(' '),
        )
        .join(' '),
      children:
        presetValues.length > 0 ? (
          <BAIFlex direction="column" align="start" gap="xxs">
            {presetValues.map((preset) => (
              <Text key={preset.presetId}>
                <BAITextHighlighter keyword={highlightKeyword}>
                  {preset.argumentKey && preset.argumentKey !== preset.label
                    ? `- ${preset.label} (${preset.argumentKey}): ${preset.value}`
                    : `- ${preset.label}: ${preset.value}`}
                </BAITextHighlighter>
              </Text>
            ))}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
    {
      key: 'inference-runtime-config',
      label: t('modelService.RuntimeConfiguration'),
      group: 'modelAndRuntime',
      // Searched as it is shown.
      searchText: hasInferenceRuntimeConfig
        ? JSON.stringify(inferenceRuntimeConfig, null, 2)
        : undefined,
      children: hasInferenceRuntimeConfig ? (
        <SourceCodeView language="json">
          {JSON.stringify(inferenceRuntimeConfig, null, 2)}
        </SourceCodeView>
      ) : (
        renderFallback()
      ),
    },
    {
      key: 'image',
      label: t('deployment.Image'),
      group: 'modelAndRuntime',
      searchText: [
        imageV2?.identity?.canonicalName,
        imageV2?.identity?.architecture,
      ].join(' '),
      children: imageV2 ? (
        <BAIImageNodeSimpleTagV2 imageFrgmt={imageV2} />
      ) : (
        renderFallback()
      ),
    },
    {
      key: 'cluster-mode',
      label: t('deployment.ClusterMode'),
      group: 'environmentAndResources',
      children: clusterConfig
        ? `${clusterConfig.mode} / ${clusterConfig.size}`
        : renderFallback(),
    },
    {
      key: 'environ',
      label: t('deployment.Environ'),
      group: 'environmentAndResources',
      searchText: shownEnvironEntries
        .map((entry) => `${entry.name}=${entry.value}`)
        .join(' '),
      children:
        namedEnvironEntries.length > 0 ? (
          <BAIFlex direction="column" align="stretch" gap="xs">
            <SourceCodeView language="shell">
              {shownEnvironEntries
                // The value as stored: no quotes or escapes added (#12022).
                .map((entry) => `${entry.name}=${entry.value}`)
                .join('\n')}
            </SourceCodeView>
            {hasSensitiveEnv && (
              <BAISwitch value={revealsSecrets} onChange={setRevealsSecrets}>
                {t('deployment.CompareRevealValues')}
              </BAISwitch>
            )}
          </BAIFlex>
        ) : (
          renderFallback()
        ),
    },
  ]);

  const rawModels = revision.modelDefinition?.models;
  const models = filterOutNullAndUndefined(rawModels);
  const modelItems: RevisionDetailItem[] = models.flatMap((model, idx) => {
    const prefix = models.length > 1 ? `[${idx}] ` : '';
    const items: RevisionDetailItem[] = filterOutEmpty([
      {
        key: `model-name-${idx}`,
        label: `${prefix}${t('modelStore.ModelName')}`,
        group: 'modelAndRuntime',
        children: model.name || renderFallback(),
      },
      {
        key: `model-path-${idx}`,
        label: `${prefix}${t('modelStore.ModelPath')}`,
        group: 'modelAndRuntime',
        children: model.modelPath || renderFallback(),
      },
      ...(model.service
        ? ([
            // Start command, port and shell sit in Model and runtime, as in the editor.
            {
              key: `model-start-command-${idx}`,
              label: `${prefix}${t('modelService.StartCommand')}`,
              group: 'modelAndRuntime',
              searchText: startCommandText(model.service) || undefined,
              children:
                model.service.command || model.service.startCommand ? (
                  <SourceCodeView language="shell">
                    {startCommandText(model.service)}
                  </SourceCodeView>
                ) : (
                  renderFallback()
                ),
            },
            {
              key: `model-port-${idx}`,
              label: `${prefix}${t('modelService.Port')}`,
              group: 'modelAndRuntime',
              children: model.service.port ?? renderFallback(),
            },
            {
              key: `model-shell-${idx}`,
              label: `${prefix}${t('modelService.Shell')}`,
              group: 'modelAndRuntime',
              children: model.service.shell || renderFallback(),
            },
            {
              key: `model-pre-start-actions-${idx}`,
              label: `${prefix}${t('modelService.PreStartActions')}`,
              group: 'healthCheckAndAdvanced',
              searchText: (model.service.preStartActions ?? [])
                .map((pre) => `${pre.action} ${JSON.stringify(pre.args)}`)
                .join(' '),
              children:
                (model.service.preStartActions?.length ?? 0) > 0 ? (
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
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.path || renderFallback(),
                  },
                  {
                    key: `model-initial-delay-${idx}`,
                    label: `${prefix}${t('modelService.InitialDelay')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.initialDelay ??
                      renderFallback(),
                  },
                  {
                    key: `model-max-retries-${idx}`,
                    label: `${prefix}${t('modelService.MaxRetries')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.maxRetries ?? renderFallback(),
                  },
                  {
                    key: `model-interval-${idx}`,
                    label: `${prefix}${t('modelService.Interval')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.interval ?? renderFallback(),
                  },
                  {
                    key: `model-max-wait-time-${idx}`,
                    label: `${prefix}${t('modelService.MaxWaitTime')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.maxWaitTime ?? renderFallback(),
                  },
                  {
                    key: `model-expected-status-code-${idx}`,
                    label: `${prefix}${t('modelService.ExpectedStatusCode')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.expectedStatusCode ??
                      renderFallback(),
                  },
                ] satisfies RevisionDetailItem[])
              : []),
          ] satisfies RevisionDetailItem[])
        : []),
    ]);
    return items;
  });

  if (renderItems) return renderItems([...baseItems, ...modelItems]);

  return (
    <BAICard>
      <BAIMetadataList
        className="deployment-revision-detail-metadata"
        columns={screens.md ? 2 : 1}
        label={{ position: 'start', width: screens.md ? 160 : 120 }}
      >
        {[...baseItems, ...modelItems].map((item) => (
          <BAIMetadataListItem key={item.key} label={item.label}>
            {item.children}
          </BAIMetadataListItem>
        ))}
      </BAIMetadataList>
    </BAICard>
  );
};

export default DeploymentRevisionDetail;
