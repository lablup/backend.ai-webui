/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminDeploymentPresetFormValue } from '../../../components/AdminDeploymentPresetFormTypes';
import { ResourceNumbersOfSession } from '../../../components/ResourceNumbersOfSession';
import SourceCodeView from '../../../components/SourceCodeView';
import type { FormInstance } from '../../../form-engine';
import { useScopedImageReference } from '../../../hooks/hooksUsingRelay';
import { Button } from '@lablup/ui-common/Button';
import { Code } from '@lablup/ui-common/Code';
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIMetadataListItem,
  BAICard,
  BAIFlex,
  BAIMetadataList,
  BAIText,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleX } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

// ---------------------------------------------------------------------------
// PresetReviewSummary — read-only summary of all form fields on the review step
// ---------------------------------------------------------------------------

// PILOT-DECISION: antd `Descriptions column={n} size="small"` converts to
// `MetadataList columns={n}`; `size="small"` has no MetadataList equivalent
// and is DROPPED everywhere below — the Astryx default density is the design.

const BASIC_INFO_FIELDS = ['name', 'runtimeVariantId', 'imageId'] as const;
const RESOURCES_FIELDS = [
  'cpu',
  'mem',
  'clusterMode',
  'clusterSize',
  'resourceOpts',
] as const;
const DEPLOYMENT_FIELDS = ['replicaCount'] as const;
// `environ` and `resourceOpts` are Form.Lists whose rows carry their own
// required rules, so they report errors under the list's own name.
const STEP2_FIELDS = [
  'startupCommand',
  'bootstrapScript',
  'modelDefinition',
  'environ',
] as const;

interface PresetReviewSummaryProps {
  form: FormInstance<AdminDeploymentPresetFormValue>;
  onGoToStep: (index: number) => void;
  runtimeVariants: ReadonlyArray<{
    entityId: string;
    name: string;
    readsVfolderConfigFiles: boolean;
  }>;
  errorFieldNames: string[];
  /** Touched, non-default runtime-variant preset values (label + value). */
  runtimeParamRows?: ReadonlyArray<{
    key: string;
    label: string;
    value: string;
  }>;
}

const PresetReviewSummary: React.FC<PresetReviewSummaryProps> = ({
  form,
  onGoToStep,
  runtimeVariants,
  errorFieldNames,
  runtimeParamRows = [],
}) => {
  'use memo';
  const { t } = useTranslation();
  // `true` includes untouched fields and arrays (e.g. modelDefinition.models)
  // that getFieldsValue() omits; its overload returns `any`, so annotate here.
  const values: AdminDeploymentPresetFormValue = form.getFieldsValue(true);
  const imageReference = useScopedImageReference(values.imageId);

  const basicInfoHasError = BASIC_INFO_FIELDS.some((f) =>
    errorFieldNames.includes(f),
  );
  const resourcesHasError = RESOURCES_FIELDS.some((f) =>
    errorFieldNames.includes(f),
  );
  const deploymentHasError = DEPLOYMENT_FIELDS.some((f) =>
    errorFieldNames.includes(f),
  );
  const step2HasError = STEP2_FIELDS.some((f) => errorFieldNames.includes(f));

  const selectedRuntimeVariant = runtimeVariants.find(
    (r) => r.entityId === values.runtimeVariantId,
  );
  const runtimeName = selectedRuntimeVariant?.name ?? values.runtimeVariantId;
  // FR-3481 review-parity fix: the Shell/Command/Port rows must only show
  // when the selected variant actually reads vfolder config files — the
  // form store preserves stale values after switching away from a
  // config-reading variant, but buildModelDefinitionInput() omits them from
  // the submit payload in that case, so Review must match.
  const readsVfolderConfigFiles =
    selectedRuntimeVariant?.readsVfolderConfigFiles ?? false;
  const svc = values.modelDefinition?.models?.[0]?.service;

  const editLink = (stepIndex: number, cardId: string) => (
    <Button
      variant="ghost"
      size="sm"
      label={t('button.Edit')}
      onClick={() => {
        onGoToStep(stepIndex);
        setTimeout(() => {
          document
            .getElementById(cardId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }}
    />
  );

  // `status="error"` only tints the border. These cards pass a custom `extra`,
  // so they never reach BAICard's own error glyph — reuse its class hook.
  const extraSlot = (stepIndex: number, cardId: string, hasError: boolean) =>
    hasError ? (
      <BAIFlex gap="xs" align="center" className="bai-card-extra--error">
        <CircleX size="1em" aria-label={t('dialog.error.Error')} />
        {editLink(stepIndex, cardId)}
      </BAIFlex>
    ) : (
      editLink(stepIndex, cardId)
    );

  return (
    <BAIFlex direction="column" gap="md" align="stretch">
      {/* Basic Info */}
      <BAICard
        size="small"
        status={basicInfoHasError ? 'error' : undefined}
        title={t('adminDeploymentPreset.step.BasicInfo')}
        extra={extraSlot(0, 'preset-form-card-basic', basicInfoHasError)}
      >
        {/* Field order below mirrors the Basic Info step's actual input
            order (name → description → runtime → runtime params → service
            configuration → health check → pre-start actions → image), not
            the order fields were originally added to this summary — see
            AdminDeploymentPresetSettingPageContent.tsx's Basic Info card. */}
        <BAIMetadataList columns={1}>
          <BAIMetadataListItem label={t('adminDeploymentPreset.Name')}>
            <Text weight="semibold">{values.name || '-'}</Text>
          </BAIMetadataListItem>
          {values.description && (
            <BAIMetadataListItem label={t('adminDeploymentPreset.Description')}>
              {values.description}
            </BAIMetadataListItem>
          )}
          <BAIMetadataListItem label={t('adminDeploymentPreset.Runtime')}>
            {runtimeName || '-'}
          </BAIMetadataListItem>
          {runtimeParamRows.length > 0 && (
            <BAIMetadataListItem label={t('modelService.RuntimeParamTitle')}>
              <BAIFlex direction="column" align="start" gap="xxs">
                {runtimeParamRows.map((r) => (
                  <Text key={r.key}>
                    - {r.label}: {r.value}
                  </Text>
                ))}
              </BAIFlex>
            </BAIMetadataListItem>
          )}
          {/* Service Configuration (FR-3481). Shell/Command/Port are only relevant when the selected variant
              reads vfolder config files — the form store preserves stale
              values after switching away from a config-reading variant, but
              the submit payload omits them in that case (readsVfolderConfigFiles
              in buildModelDefinitionInput, AdminDeploymentPresetSettingPage.tsx),
              so Review must match. */}
          {readsVfolderConfigFiles && (
            <>
              {/* Exec mode sends `shell: null` regardless of what's typed
                  in the (now-hidden) Shell input — resolveCommandShell()
                  discards it. The field's stale value otherwise lingers in
                  the form store after switching Execution away from
                  Shell, so gate the display on the mode actually being
                  submitted, not just on the raw value being present. */}
              {svc?.shell && svc?.execution !== 'exec' && (
                <BAIMetadataListItem label={t('modelService.Shell')}>
                  <Code>{svc.shell}</Code>
                </BAIMetadataListItem>
              )}
              {svc?.startCommand && (
                <BAIMetadataListItem label={t('modelService.Command')}>
                  <SourceCodeView language="shell">
                    {svc.startCommand}
                  </SourceCodeView>
                </BAIMetadataListItem>
              )}
              {svc?.port != null && (
                <BAIMetadataListItem label={t('modelService.Port')}>
                  {svc.port}
                </BAIMetadataListItem>
              )}
            </>
          )}
          <BAIMetadataListItem
            label={t('adminDeploymentPreset.modelDef.EnableHealthCheck')}
          >
            {svc?.enableHealthCheck
              ? t('general.Enabled')
              : t('general.Disabled')}
          </BAIMetadataListItem>
          {svc?.enableHealthCheck && svc?.healthCheck && (
            <>
              {svc.healthCheck.path && (
                <BAIMetadataListItem
                  label={t('adminDeploymentPreset.modelDef.HealthCheckPath')}
                >
                  <Code>{svc.healthCheck.path}</Code>
                </BAIMetadataListItem>
              )}
              {svc.healthCheck.interval != null && (
                <BAIMetadataListItem
                  label={t(
                    'adminDeploymentPreset.modelDef.HealthCheckInterval',
                  )}
                >
                  {svc.healthCheck.interval}
                </BAIMetadataListItem>
              )}
              {svc.healthCheck.maxRetries != null && (
                <BAIMetadataListItem
                  label={t(
                    'adminDeploymentPreset.modelDef.HealthCheckMaxRetries',
                  )}
                >
                  {svc.healthCheck.maxRetries}
                </BAIMetadataListItem>
              )}
              {svc.healthCheck.maxWaitTime != null && (
                <BAIMetadataListItem
                  label={t(
                    'adminDeploymentPreset.modelDef.HealthCheckMaxWaitTime',
                  )}
                >
                  {svc.healthCheck.maxWaitTime}
                </BAIMetadataListItem>
              )}
              {svc.healthCheck.expectedStatusCode != null && (
                <BAIMetadataListItem
                  label={t(
                    'adminDeploymentPreset.modelDef.HealthCheckExpectedStatus',
                  )}
                >
                  {svc.healthCheck.expectedStatusCode}
                </BAIMetadataListItem>
              )}
              {svc.healthCheck.initialDelay != null && (
                <BAIMetadataListItem
                  label={t(
                    'adminDeploymentPreset.modelDef.HealthCheckInitialDelay',
                  )}
                >
                  {svc.healthCheck.initialDelay}
                </BAIMetadataListItem>
              )}
            </>
          )}
          {(svc?.preStartActions?.length ?? 0) > 0 && (
            <BAIMetadataListItem label={t('modelService.PreStartActions')}>
              <BAIFlex direction="column" align="start" gap="xxs">
                {svc?.preStartActions?.filter(Boolean).map((a, ai) => (
                  <Code key={ai} style={{ display: 'block' }}>
                    {a?.action}: {a?.args || '{}'}
                  </Code>
                ))}
              </BAIFlex>
            </BAIMetadataListItem>
          )}
          <BAIMetadataListItem label={t('adminDeploymentPreset.Image')}>
            {imageReference ? (
              <BAIText code copyable style={{ wordBreak: 'break-all' }}>
                {imageReference}
              </BAIText>
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
        </BAIMetadataList>
      </BAICard>

      {/* Resources */}
      <BAICard
        size="small"
        status={resourcesHasError ? 'error' : undefined}
        title={t('adminDeploymentPreset.step.Resources')}
        extra={extraSlot(0, 'preset-form-card-resources', resourcesHasError)}
      >
        <BAIMetadataList columns={1}>
          <BAIMetadataListItem label={t('adminDeploymentPreset.ResourceSlots')}>
            <BAIFlex direction="row" align="start" gap="sm" wrap="wrap">
              <ResourceNumbersOfSession
                resource={
                  {
                    ...(values.cpu ? { cpu: Number(values.cpu) } : {}),
                    ...(values.mem ? { mem: values.mem } : {}),
                    ...Object.fromEntries(
                      (values.resourceSlots ?? [])
                        .filter(Boolean)
                        .map((s) => [s?.resourceType, s?.quantity]),
                    ),
                  } as any
                }
              />
            </BAIFlex>
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('adminDeploymentPreset.ResourceOpts')}>
            {values.resourceOpts?.some((o) => o.name?.trim()) ? (
              <BAIFlex direction="row" align="start" gap="sm" wrap="wrap">
                {values.resourceOpts
                  .filter((o) => o.name?.trim())
                  .map((o, i) => (
                    <Code key={`${o.name?.trim()}-${i}`}>
                      {o.name?.trim()}: {o.value?.trim() || '-'}
                    </Code>
                  ))}
              </BAIFlex>
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('adminDeploymentPreset.ClusterMode')}>
            {values.clusterMode === 'SINGLE_NODE'
              ? t('adminDeploymentPreset.SingleNode')
              : values.clusterMode === 'MULTI_NODE'
                ? t('adminDeploymentPreset.MultiNode')
                : '-'}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('adminDeploymentPreset.ClusterSize')}>
            {values.clusterSize != null ? values.clusterSize : '-'}
          </BAIMetadataListItem>
        </BAIMetadataList>
      </BAICard>

      {/* Deployment */}
      <BAICard
        size="small"
        status={deploymentHasError ? 'error' : undefined}
        title={t('adminDeploymentPreset.step.Deployment')}
        extra={extraSlot(0, 'preset-form-card-deployment', deploymentHasError)}
      >
        {/* Multi-column MetadataList defaults its labels to position: top,
            which reads as a different (vertical) layout from every other
            card here — pin the inline label placement. */}
        <BAIMetadataList columns={2} label={{ position: 'start' }}>
          <BAIMetadataListItem label={t('adminDeploymentPreset.Replicas')}>
            {values.replicaCount ?? '-'}
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('adminDeploymentPreset.RevisionHistoryLimit')}
          >
            {values.revisionHistoryLimit ?? '-'}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('adminDeploymentPreset.OpenToPublic')}>
            {values.openToPublic == null
              ? '-'
              : values.openToPublic
                ? t('button.Yes')
                : t('button.No')}
          </BAIMetadataListItem>
        </BAIMetadataList>
      </BAICard>

      {/* Model & Execution */}
      <BAICard
        size="small"
        status={step2HasError ? 'error' : undefined}
        title={t('adminDeploymentPreset.step.ModelAndExecution')}
        extra={extraSlot(1, 'preset-form-card-model', step2HasError)}
      >
        <BAIMetadataList columns={1}>
          <BAIMetadataListItem
            label={t('adminDeploymentPreset.StartupCommand')}
          >
            {values.startupCommand ? (
              <SourceCodeView language="shell">
                {values.startupCommand}
              </SourceCodeView>
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('adminDeploymentPreset.BootstrapScript')}
          >
            {values.bootstrapScript ? (
              <SourceCodeView language="shell">
                {values.bootstrapScript}
              </SourceCodeView>
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
          <BAIMetadataListItem
            label={t('adminDeploymentPreset.EnvironmentVariables')}
          >
            {values.environ?.length ? (
              <SourceCodeView language="shell">
                {_.map(
                  values.environ,
                  (e) => `${e?.variable ?? ''}="${e?.value ?? ''}"`,
                ).join('\n')}
              </SourceCodeView>
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
          {/* Model Definition — flat rows like every other field here,
              rather than a separate card titled by the model name (FR-3481). */}
          {values.modelDefinition?.enabled &&
            (() => {
              const m = values.modelDefinition.models?.[0];
              if (!m) return null;
              return (
                <>
                  <BAIMetadataListItem
                    label={t('adminDeploymentPreset.modelDef.ModelName')}
                  >
                    {m.name || '-'}
                  </BAIMetadataListItem>
                  <BAIMetadataListItem
                    label={t('adminDeploymentPreset.modelDef.ModelPath')}
                  >
                    <Code style={{ wordBreak: 'break-all' }}>
                      {m.modelPath || '-'}
                    </Code>
                  </BAIMetadataListItem>
                  {m.metadata?.title && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Title')}
                    >
                      {m.metadata.title}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.author && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Author')}
                    >
                      {m.metadata.author}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.version && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Version')}
                    >
                      {m.metadata.version}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.license && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.License')}
                    >
                      {m.metadata.license}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.description && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Description')}
                    >
                      {m.metadata.description}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.task && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Task')}
                    >
                      {m.metadata.task}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.category && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Category')}
                    >
                      {m.metadata.category}
                    </BAIMetadataListItem>
                  )}
                  {m.metadata?.architecture && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Architecture')}
                    >
                      {m.metadata.architecture}
                    </BAIMetadataListItem>
                  )}
                  {(m.metadata?.framework?.length ?? 0) > 0 && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Framework')}
                    >
                      <HStack gap={2} wrap="wrap">
                        {m.metadata!.framework!.map((f, fi) => (
                          <Token key={fi} label={f} />
                        ))}
                      </HStack>
                    </BAIMetadataListItem>
                  )}
                  {(m.metadata?.label?.length ?? 0) > 0 && (
                    <BAIMetadataListItem
                      label={t('adminDeploymentPreset.modelDef.Label')}
                    >
                      <HStack gap={2} wrap="wrap">
                        {m.metadata!.label!.map((l, li) => (
                          <Token key={li} label={l} />
                        ))}
                      </HStack>
                    </BAIMetadataListItem>
                  )}
                </>
              );
            })()}
        </BAIMetadataList>
      </BAICard>
    </BAIFlex>
  );
};

export default PresetReviewSummary;
