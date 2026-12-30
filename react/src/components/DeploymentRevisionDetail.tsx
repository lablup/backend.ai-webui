/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionDetail_revision$key } from '../__generated__/DeploymentRevisionDetail_revision.graphql';
import { formatShellCommand } from '../helper/parseCliCommand';
import { isSensitiveEnv } from '../helper/sensitiveEnv';
import { useFormatSlotAmount } from '../hooks/useFormatSlotAmount';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import DeploymentRevisionDetailBody from './DeploymentRevisionDetailBody';
import DeploymentRevisionSettingsSource from './DeploymentRevisionSettingsSource';
import FolderLink from './FolderLink';
import SourceCodeView from './SourceCodeView';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIFlex,
  BAIImageNodeSimpleTagV2,
  BAIResourceNumberWithIcon,
  BAISwitch,
  BAITextHighlighter,
  filterOutEmpty,
  filterOutNullAndUndefined,
  convertToBinaryUnit,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/** The settings groups, in the order the Revision tab and the drawer show them. */
export const REVISION_DETAIL_GROUPS = [
  'modelAndRuntime',
  'environmentAndResources',
  'healthCheckAndAdvanced',
] as const;
export type RevisionDetailGroup = (typeof REVISION_DETAIL_GROUPS)[number];

export interface RevisionDetailItem {
  key: string;
  label: string;
  /** `-` when the revision does not set the value; see `isEmpty`. */
  children: React.ReactNode;
  group: RevisionDetailGroup;
  /** The value as text, for a value that is not a string or a number. */
  searchText?: string;
  /** A code block or a list, which needs the full width to be read. */
  isWide?: boolean;
  isEmpty?: boolean;
}
type RevisionDetailItemDraft = Omit<RevisionDetailItem, 'isEmpty'>;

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
  /** Lays the rows out in place of the drawer's body. */
  renderItems?: (items: RevisionDetailItem[]) => React.ReactNode;
  /** Marked in the values that are drawn as text. */
  highlightKeyword?: string;
}> = ({ revisionFrgmt, status = 'none', renderItems, highlightKeyword }) => {
  const { t } = useTranslation();
  const { allowCustomModelDefinitionPath } = useEffectiveLoginConfig();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const formatSlotAmount = useFormatSlotAmount();

  const revision = useFragment(
    graphql`
      fragment DeploymentRevisionDetail_revision on ModelRevision {
        id
        fieldId
        revisionNumber
        createdAt
        revisionPresetId
        ...DeploymentRevisionSettingsSource_revision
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

  // The drawer has the width for a wrapped command; a narrower caller scrolls it.
  const wrapsCode = !renderItems;
  // One long value (an inline script) scrolls in place of burying the rest.
  const codeMaxHeight = wrapsCode ? 320 : undefined;

  const baseItems: RevisionDetailItemDraft[] = filterOutEmpty([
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
        ) : null,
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
      ) : null,
    },
    allowCustomModelDefinitionPath && {
      key: 'model-definition-path',
      label: t('deployment.ModelDefinitionPath'),
      group: 'healthCheckAndAdvanced',
      children: mountConfig?.definitionPath || null,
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
        ) : null,
    },
    {
      key: 'runtime-variant',
      label: t('deployment.RuntimeVariant'),
      group: 'modelAndRuntime',
      children: runtimeConfig?.runtimeVariant?.name || null,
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
      isWide: true,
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
        ) : null,
    },
    {
      key: 'inference-runtime-config',
      label: t('modelService.RuntimeConfiguration'),
      group: 'modelAndRuntime',
      // Searched as it is shown.
      searchText: hasInferenceRuntimeConfig
        ? JSON.stringify(inferenceRuntimeConfig, null, 2)
        : undefined,
      isWide: true,
      children: hasInferenceRuntimeConfig ? (
        <SourceCodeView
          language="json"
          isWrapped={wrapsCode}
          maxHeight={codeMaxHeight}
          hasLineNumbers={wrapsCode}
        >
          {JSON.stringify(inferenceRuntimeConfig, null, 2)}
        </SourceCodeView>
      ) : null,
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
      ) : null,
    },
    {
      key: 'cluster-mode',
      label: t('deployment.ClusterMode'),
      group: 'environmentAndResources',
      children: clusterConfig
        ? `${clusterConfig.mode} / ${clusterConfig.size}`
        : null,
    },
    {
      key: 'environ',
      label: t('deployment.Environ'),
      group: 'environmentAndResources',
      searchText: shownEnvironEntries
        .map((entry) => `${entry.name}=${entry.value}`)
        .join(' '),
      isWide: true,
      children:
        namedEnvironEntries.length > 0 ? (
          <BAIFlex direction="column" align="stretch" gap="xs">
            <SourceCodeView
              language="shell"
              isWrapped={wrapsCode}
              maxHeight={codeMaxHeight}
              // A wrapped value would otherwise read as another variable.
              hasLineNumbers={wrapsCode && shownEnvironEntries.length > 1}
            >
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
        ) : null,
    },
  ]);

  const rawModels = revision.modelDefinition?.models;
  const models = filterOutNullAndUndefined(rawModels);
  const modelItems: RevisionDetailItemDraft[] = models.flatMap((model, idx) => {
    const prefix = models.length > 1 ? `[${idx}] ` : '';
    const items: RevisionDetailItemDraft[] = filterOutEmpty([
      {
        key: `model-name-${idx}`,
        label: `${prefix}${t('modelStore.ModelName')}`,
        group: 'modelAndRuntime',
        children: model.name || null,
      },
      {
        key: `model-path-${idx}`,
        label: `${prefix}${t('modelStore.ModelPath')}`,
        group: 'modelAndRuntime',
        children: model.modelPath || null,
      },
      ...(model.service
        ? ([
            // Start command, port and shell sit in Model and runtime, as in the editor.
            {
              key: `model-start-command-${idx}`,
              label: `${prefix}${t('modelService.StartCommand')}`,
              group: 'modelAndRuntime',
              searchText: startCommandText(model.service) || undefined,
              isWide: true,
              children:
                model.service.command || model.service.startCommand ? (
                  <SourceCodeView
                    language="shell"
                    isWrapped={wrapsCode}
                    maxHeight={codeMaxHeight}
                  >
                    {startCommandText(model.service)}
                  </SourceCodeView>
                ) : null,
            },
            {
              key: `model-port-${idx}`,
              label: `${prefix}${t('modelService.Port')}`,
              group: 'modelAndRuntime',
              children: model.service.port ?? null,
            },
            {
              key: `model-shell-${idx}`,
              label: `${prefix}${t('modelService.Shell')}`,
              group: 'modelAndRuntime',
              children: model.service.shell || null,
            },
            {
              key: `model-pre-start-actions-${idx}`,
              label: `${prefix}${t('modelService.PreStartActions')}`,
              group: 'healthCheckAndAdvanced',
              searchText: (model.service.preStartActions ?? [])
                .map((pre) => `${pre.action} ${JSON.stringify(pre.args)}`)
                .join(' '),
              isWide: true,
              children:
                (model.service.preStartActions?.length ?? 0) > 0 ? (
                  <SourceCodeView
                    language="shell"
                    isWrapped={wrapsCode}
                    maxHeight={codeMaxHeight}
                    hasLineNumbers={
                      wrapsCode && model.service.preStartActions.length > 1
                    }
                  >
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
                ) : null,
            },
            ...(model.service.healthCheck
              ? ([
                  {
                    key: `model-healthcheck-path-${idx}`,
                    label: `${prefix}${t('modelService.HealthCheck')}`,
                    group: 'healthCheckAndAdvanced',
                    children: model.service.healthCheck.path || null,
                  },
                  {
                    key: `model-initial-delay-${idx}`,
                    label: `${prefix}${t('modelService.InitialDelay')}`,
                    group: 'healthCheckAndAdvanced',
                    children: model.service.healthCheck.initialDelay ?? null,
                  },
                  {
                    key: `model-max-retries-${idx}`,
                    label: `${prefix}${t('modelService.MaxRetries')}`,
                    group: 'healthCheckAndAdvanced',
                    children: model.service.healthCheck.maxRetries ?? null,
                  },
                  {
                    key: `model-interval-${idx}`,
                    label: `${prefix}${t('modelService.Interval')}`,
                    group: 'healthCheckAndAdvanced',
                    children: model.service.healthCheck.interval ?? null,
                  },
                  {
                    key: `model-max-wait-time-${idx}`,
                    label: `${prefix}${t('modelService.MaxWaitTime')}`,
                    group: 'healthCheckAndAdvanced',
                    children: model.service.healthCheck.maxWaitTime ?? null,
                  },
                  {
                    key: `model-expected-status-code-${idx}`,
                    label: `${prefix}${t('modelService.ExpectedStatusCode')}`,
                    group: 'healthCheckAndAdvanced',
                    children:
                      model.service.healthCheck.expectedStatusCode ?? null,
                  },
                ] satisfies RevisionDetailItemDraft[])
              : []),
          ] satisfies RevisionDetailItemDraft[])
        : []),
    ]);
    return items;
  });

  const items: RevisionDetailItem[] = [...baseItems, ...modelItems].map(
    (item) => {
      const isEmpty = item.children == null || item.children === '';
      return {
        ...item,
        isEmpty,
        children: isEmpty ? <Text color="secondary">-</Text> : item.children,
      };
    },
  );

  if (renderItems) return renderItems(items);

  return (
    <DeploymentRevisionDetailBody
      revisionNumber={revision.revisionNumber}
      revisionId={revision.fieldId}
      createdAt={revision.createdAt}
      status={status}
      isSetDirectly={!revision.revisionPresetId}
      settingsSource={
        <DeploymentRevisionSettingsSource revisionFrgmt={revision} />
      }
      items={items.filter((item) => !item.isEmpty)}
    />
  );
};

export default DeploymentRevisionDetail;
