/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminDeploymentPresetSettingPageCreateMutation } from '../../__generated__/AdminDeploymentPresetSettingPageCreateMutation.graphql';
import type { AdminDeploymentPresetSettingPagePresetQuery } from '../../__generated__/AdminDeploymentPresetSettingPagePresetQuery.graphql';
import type { AdminDeploymentPresetSettingPageResourceSlotTypesQuery } from '../../__generated__/AdminDeploymentPresetSettingPageResourceSlotTypesQuery.graphql';
import type { AdminDeploymentPresetSettingPageRuntimeVariantsQuery } from '../../__generated__/AdminDeploymentPresetSettingPageRuntimeVariantsQuery.graphql';
import type { AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery } from '../../__generated__/AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery.graphql';
import type { AdminDeploymentPresetSettingPageSourceRevisionQuery } from '../../__generated__/AdminDeploymentPresetSettingPageSourceRevisionQuery.graphql';
import type { AdminDeploymentPresetSettingPageUpdateMutation } from '../../__generated__/AdminDeploymentPresetSettingPageUpdateMutation.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import {
  preStartActionsToInput,
  resolveCommandShell,
  resolvesReadsVfolderConfigFiles,
} from '../../helper/modelServiceCommand';
import { tokenizeShellCommand } from '../../helper/parseCliCommand';
import { buildPath } from '../../helper/pathBuilder';
import { useSuspendedBackendaiClient, useWebUINavigate } from '../../hooks';
import type { RuntimeVariantPresetValueEntry } from '../../hooks/useRuntimeParameterSchema';
import AdminDeploymentPresetSettingPageContent, {
  type AdminDeploymentPresetFormValue,
  type ModelDefinitionFormValue,
} from './components/AdminDeploymentPresetSettingPageContent';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAlert,
  BAIFlex,
  convertToUUID,
  isValidUUID,
  toGlobalId,
  useBAILogger,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { parseAsString, useQueryState } from 'nuqs';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useParams } from 'react-router-dom';

const buildModelDefinitionInput = (
  value: ModelDefinitionFormValue | undefined,
  // The single-string `command` + `shell` fields exist since 26.7.0; the WebUI
  // gates them at 26.8.0 (see `client.ts`).
  // older managers only understand the deprecated `startCommand` token list.
  supportsCommandShell: boolean,
  // Whether the selected runtime variant reads vfolder config files (custom).
  // When false, command/port fields are hidden in the UI, so any stale values
  // in the form store must be excluded from the mutation.
  readsVfolderConfigFiles: boolean,
  // BA-7210 / FR-3481 (26.9.0+): when true, an omitted name/modelPath/port
  // is sent as `null` so the server inherits it from the runtime variant
  // baseline / model mount destination at revision resolution, instead of
  // the WebUI coercing a fallback value itself.
  supportsNullableModelDefinition: boolean,
) => {
  if (!value?.models?.length) return null;

  // Service config fields (port, command, health check, pre-start actions)
  // live in Step 1 and are independent of the model definition switch. The
  // switch (`enabled`) only gates model name, path, and metadata in Step 2.
  // When the switch is off but the first model carries service data (port,
  // command, health check, etc.), we still send the model definition with
  // just the service fields so the backend receives them.
  const firstModel = value.models[0];
  const svc = firstModel?.service;
  // Command/port are only relevant when the variant reads vfolder config
  // files (custom). When a non-custom variant is selected, any stale
  // command/port left in the form store must be excluded.
  const hasCommandData =
    readsVfolderConfigFiles && (svc?.port != null || svc?.startCommand);
  const hasServiceData =
    hasCommandData ||
    svc?.enableHealthCheck ||
    (svc?.preStartActions?.length ?? 0) > 0;

  // Neither the model definition switch nor any service fields are set → null.
  if (!value.enabled && !hasServiceData) return null;

  // Legacy managers (`PresetModelConfigInput.name`/`modelPath` are
  // `String!`, min_length=1 server-side, prior to BA-7210) cannot accept a
  // model entry without a real, non-empty name + modelPath — sending ''
  // fails backend validation. So the "service-only" submission above (Model
  // Definition switch off, but Service Configuration has data) is only
  // possible on managers that support inheriting name/modelPath (26.9.0+);
  // on older managers, there is no valid payload to send in that state.
  if (!supportsNullableModelDefinition && !value.enabled) return null;

  return {
    models: value.models.flatMap((m) => {
      const service = m.service;
      // Skip models with no service data at all.
      if (!service) {
        return [];
      }
      // When the model definition switch is off, only send service fields
      // (no name/modelPath/metadata — those belong to the gated section).
      const modelEnabled = !!value.enabled;
      // BA-7210 (26.9.0+): an omitted name/modelPath/port is sent as `null`
      // so the server inherits it from the runtime variant baseline / model
      // mount destination at revision resolution. Older managers require
      // non-null values, so they keep the previous fallbacks ('' / 8000).
      const nullableStringField = (value: string | undefined) =>
        supportsNullableModelDefinition ? value || null : (value ?? '');
      const portFallback = supportsNullableModelDefinition ? null : 8000;
      return [
        {
          name: nullableStringField(modelEnabled ? m.name : undefined),
          modelPath: nullableStringField(
            modelEnabled ? m.modelPath : undefined,
          ),
          service: {
            port: hasCommandData
              ? (service.port ?? portFallback)
              : portFallback,
            // Start Command (FR-3205): when enabled (26.8.0+ by client policy)
            // send the raw command string in `command` plus a `shell` derived
            // from the Execution/Shell controls. On older managers fall back
            // to the deprecated tokenized `startCommand`. When the variant
            // does not read config files, omit command/shell entirely.
            ...(hasCommandData
              ? supportsCommandShell
                ? {
                    command: service.startCommand || null,
                    shell: service.startCommand
                      ? resolveCommandShell({
                          execution: service.execution ?? 'shell',
                          shell: service.shell,
                        })
                      : undefined,
                  }
                : {
                    startCommand: tokenizeShellCommand(
                      service.startCommand ?? '',
                    ),
                  }
              : {}),
            preStartActions: preStartActionsToInput(service.preStartActions),
            healthCheck: (() => {
              const hc = service.healthCheck;
              const checked = !!service.enableHealthCheck;
              // Disabled → send health_check: null. The preset's strict
              // validation checks every inner field whenever the object is
              // present, and GraphQL injects null for omitted fields (which
              // pydantic rejects), so `{ enable: false }` alone still fails —
              // null is the only way to disable.
              if (!checked) return null;
              // Enabled → the input's fields are non-null with server defaults,
              // so a blank field must be omitted, never sent as null.
              const fields = _.omitBy(
                {
                  path: hc?.path,
                  interval: hc?.interval,
                  maxRetries: hc?.maxRetries,
                  maxWaitTime: hc?.maxWaitTime,
                  expectedStatusCode: hc?.expectedStatusCode,
                  initialDelay: hc?.initialDelay,
                },
                (v) => v === null || v === undefined || v === '',
              );
              return { enable: true, ...fields };
            })(),
          },
          metadata:
            modelEnabled && m.metadata
              ? {
                  author: m.metadata.author || null,
                  title: m.metadata.title || null,
                  version: m.metadata.version || null,
                  created: null,
                  lastModified: null,
                  description: m.metadata.description || null,
                  task: m.metadata.task || null,
                  category: m.metadata.category || null,
                  architecture: m.metadata.architecture || null,
                  framework: m.metadata.framework?.length
                    ? m.metadata.framework
                    : null,
                  label: m.metadata.label?.length ? m.metadata.label : null,
                  license: m.metadata.license || null,
                  minResource: null,
                }
              : null,
        },
      ];
    }),
  };
};

const AdminDeploymentPresetSettingPage: React.FC = () => {
  'use memo';
  const { presetId } = useParams<{ presetId?: string }>();
  const [form] = Form.useForm<AdminDeploymentPresetFormValue>();
  const mode: 'create' | 'edit' = presetId ? 'edit' : 'create';

  const { t } = useTranslation();
  const { token } = useTheme();
  const webuiNavigate = useWebUINavigate();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const baiClient = useSuspendedBackendaiClient();
  // Single-string `command` + `shell` (FR-3205); older managers only
  // understand the deprecated `startCommand` token list.
  const supportsCommandShell =
    baiClient.isManagerVersionCompatibleWith('26.8.0');
  // BA-7210 / FR-3481: newer managers resolve an omitted name/modelPath/port,
  // so submit sends null; older managers keep the fallback values.
  const supportsNullableModelDefinition =
    baiClient.isManagerVersionCompatibleWith('26.9.0');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runtime parameter state lives in `RuntimeParameterFormSection` (managed by
  // the content component, which also URL-syncs it and renders it in the review
  // step). The content component populates this collector so submit can read
  // the standalone preset values (`{ presetId, value }`) without re-rendering
  // the page on every slider/input change.
  const collectRuntimePresetValuesRef = useRef<
    () => RuntimeVariantPresetValueEntry[]
  >(() => []);
  const mergeCustomArgsIntoEnvironRef = useRef(
    (environ: AdminDeploymentPresetFormValue['environ']) => environ ?? [],
  );

  // Fetch preset in edit mode (@skip avoids the request in create mode).
  const { deploymentRevisionPreset: presetFrgmt } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPagePresetQuery>(
      graphql`
        query AdminDeploymentPresetSettingPagePresetQuery(
          $id: UUID!
          $skip: Boolean!
        ) {
          deploymentRevisionPreset(id: $id) @skip(if: $skip) {
            id
            ...AdminDeploymentPresetSettingPageContent_preset
          }
        }
      `,
      { id: presetId ?? '', skip: !presetId },
      { fetchPolicy: presetId ? 'store-and-network' : 'store-only' },
    );

  // Create mode only: a revision to seed the form from (#11669).
  const [sourceRevisionIdParam] = useQueryState(
    'sourceRevisionId',
    parseAsString,
  );
  const sourceRevisionId = presetId ? null : sourceRevisionIdParam;
  // `toGlobalId` (btoa) throws on non-Latin1 input; a malformed id is "not found".
  const normalizedSourceRevisionId = sourceRevisionId?.toLowerCase();
  const sourceRevisionUUID =
    normalizedSourceRevisionId && isValidUUID(normalizedSourceRevisionId)
      ? normalizedSourceRevisionId
      : null;
  const { revision: sourceRevision } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageSourceRevisionQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageSourceRevisionQuery(
          $id: ID!
          $skip: Boolean!
        ) {
          revision(id: $id) @skip(if: $skip) {
            id
            revisionNumber
            deployment {
              metadata {
                name
              }
            }
            ...AdminDeploymentPresetSettingPageContent_sourceRevision
          }
        }
      `,
      {
        // The URL carries the revision UUID; `revision(id:)` takes a global ID.
        id: sourceRevisionUUID
          ? toGlobalId('ModelRevision', sourceRevisionUUID)
          : '',
        skip: !sourceRevisionUUID,
      },
      { fetchPolicy: sourceRevisionUUID ? 'store-and-network' : 'store-only' },
    );

  const { runtimeVariants } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageRuntimeVariantsQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageRuntimeVariantsQuery {
          runtimeVariants(limit: 100) {
            edges {
              node {
                entityId
                name
                readsVfolderConfigFiles @since(version: "26.8.0")
              }
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    );

  // The list above is capped at 100 and unordered, so an existing preset's
  // runtime variant can fall outside it (e.g. the variant list has grown
  // since the preset was created). Without this point lookup, selectedVariant
  // below would resolve to undefined for such a preset, `reads` would default
  // to false, and saving would silently drop the preset's existing
  // command/port fields. Point-lookup the currently selected id directly so
  // it's always resolvable regardless of list position — mirrors
  // BAIRuntimeVariantSelect.tsx's own selected-value point lookup.
  const watchedRuntimeVariantId = Form.useWatch('runtimeVariantId', form);
  const selectedUuid = watchedRuntimeVariantId
    ? convertToUUID(watchedRuntimeVariantId)
    : '';
  const paginatedRuntimeVariantList =
    runtimeVariants?.edges
      ?.map((e) => e?.node)
      ?.filter((n): n is NonNullable<typeof n> => Boolean(n)) ?? [];
  // The point-lookup below only exists to resolve a selected variant that
  // fell outside the capped list. Skip it whenever the selection IS already
  // in the list (every dropdown pick is) — otherwise each runtime change
  // fires a page-suspending network query and the whole page flashes its
  // Suspense fallback.
  const selectedVariantInList =
    !!watchedRuntimeVariantId &&
    paginatedRuntimeVariantList.some(
      (rt) => rt.entityId === watchedRuntimeVariantId,
    );
  const { runtimeVariant: selectedRuntimeVariantLookup } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery(
          $id: UUID!
          $skip: Boolean!
        ) {
          runtimeVariant(id: $id) @skip(if: $skip) {
            entityId
            name
            readsVfolderConfigFiles @since(version: "26.8.0")
          }
        }
      `,
      { id: selectedUuid, skip: !selectedUuid || selectedVariantInList },
      {
        fetchPolicy:
          selectedUuid && !selectedVariantInList
            ? 'store-or-network'
            : 'store-only',
      },
    );

  const { resourceSlotTypes } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageResourceSlotTypesQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageResourceSlotTypesQuery {
          resourceSlotTypes(
            limit: 100
            orderBy: [{ field: RANK, direction: ASC }]
          ) {
            edges {
              node {
                id
                slotName
                slotType
                displayName
                displayUnit
                numberFormat {
                  binary
                  roundLength
                }
              }
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    );

  // Append the point-looked-up selected variant when it fell outside the
  // capped/unordered list above, so every consumer of this list (the Runtime
  // Select's options, and the readsVfolderConfigFiles derivation at submit
  // time below) resolves it consistently.
  const runtimeVariantList =
    selectedRuntimeVariantLookup &&
    !paginatedRuntimeVariantList.some(
      (rt) => rt.entityId === selectedRuntimeVariantLookup.entityId,
    )
      ? [...paginatedRuntimeVariantList, selectedRuntimeVariantLookup]
      : paginatedRuntimeVariantList;

  const resourceSlotTypeList =
    resourceSlotTypes?.edges
      ?.map((e) => e?.node)
      ?.filter((n): n is NonNullable<typeof n> => Boolean(n)) ?? [];

  const commitCreate =
    useMutationWithPromise<AdminDeploymentPresetSettingPageCreateMutation>(
      graphql`
        mutation AdminDeploymentPresetSettingPageCreateMutation(
          $input: CreateDeploymentRevisionPresetInput!
        ) {
          adminCreateDeploymentRevisionPreset(input: $input) {
            preset {
              id
              name
              # Refresh the full preset node in the Relay store so a later
              # edit-page open (store-and-network) hydrates from fresh data —
              # in particular runtimeVariant preset values, which the form
              # section seeds once on mount and would otherwise show stale.
              ...AdminDeploymentPresetSettingPageContent_preset
            }
          }
        }
      `,
    );

  const commitUpdate =
    useMutationWithPromise<AdminDeploymentPresetSettingPageUpdateMutation>(
      graphql`
        mutation AdminDeploymentPresetSettingPageUpdateMutation(
          $input: UpdateDeploymentRevisionPresetInput!
        ) {
          updateDeploymentRevisionPreset(input: $input) {
            preset {
              id
              name
              updatedAt
              runtimeVariant {
                id
                name
              }
              image {
                id
                identity {
                  canonicalName
                  architecture
                }
              }
              # Refresh the full preset node in the Relay store so re-opening the
              # edit page (store-and-network) hydrates from fresh data — in
              # particular runtimeVariant preset values, which the form section
              # seeds once on mount and would otherwise show the pre-edit value.
              ...AdminDeploymentPresetSettingPageContent_preset
            }
          }
        }
      `,
    );

  const navigateToList = () => {
    const params = new URLSearchParams();
    params.set('tab', 'deployment-presets');
    webuiNavigate({
      pathname: buildPath('admin', 'deployments'),
      search: params.toString(),
    });
  };

  const handleSubmit = async () => {
    // validateFields() triggers field-level validation (shows error messages).
    // We read the full store via getFieldsValue(true) so untouched fields and
    // the modelDefinition.models array are included regardless of validation.
    const valid = await form.validateFields().catch(() => null);
    if (!valid) return;
    const values: AdminDeploymentPresetFormValue = form.getFieldsValue(true);
    const presetValues = collectRuntimePresetValuesRef.current();
    const environ = mergeCustomArgsIntoEnvironRef.current(values.environ);

    // Resolve whether the selected variant reads vfolder config files so
    // buildModelDefinitionInput can exclude stale command/port data.
    const selectedVariant = runtimeVariantList.find(
      (rt) => rt.entityId === values.runtimeVariantId,
    );
    const reads = resolvesReadsVfolderConfigFiles(selectedVariant);

    setIsSubmitting(true);
    try {
      if (mode === 'edit' && presetId) {
        await commitUpdate({
          input: {
            id: presetId,
            runtimeVariantId: values.runtimeVariantId ?? null,
            name: values.name,
            description: values.description ?? null,
            imageId: values.imageId ?? null,
            clusterMode: values.clusterMode ?? null,
            clusterSize: values.clusterSize ?? null,
            startupCommand: values.startupCommand ?? null,
            bootstrapScript: values.bootstrapScript ?? null,
            // Send an explicit (possibly empty) array so that clearing all
            // env vars actually replaces them server-side. `environ` defaults
            // to null in UpdateDeploymentRevisionPresetInput, which means
            // "leave unchanged" — collapsing an empty list to null would
            // silently drop the user's deletion. (FR-3127)
            environ: environ.map((e) => ({
              key: e.variable,
              value: e.value,
            })),
            resourceSlots: [
              ...(values.cpu
                ? [{ resourceType: 'cpu', quantity: values.cpu }]
                : []),
              ...(values.mem
                ? [{ resourceType: 'mem', quantity: values.mem }]
                : []),
              ...(values.resourceSlots ?? []),
            ],
            // Same "Omit to leave unchanged" semantics as `environ`: send an
            // explicit (possibly empty) array so clearing all resource opts is
            // honored instead of being treated as no change. (FR-3127)
            resourceOpts: values.resourceOpts ?? [],
            modelDefinition: buildModelDefinitionInput(
              values.modelDefinition,
              supportsCommandShell,
              !!reads,
              supportsNullableModelDefinition,
            ),
            openToPublic: values.openToPublic ?? null,
            replicaCount: values.replicaCount ?? null,
            revisionHistoryLimit: values.revisionHistoryLimit ?? null,
            presetValues: presetValues.length ? presetValues : null,
            // TODO: Add BLUE_GREEN support when the backend implements it.
            deploymentStrategy: { type: 'ROLLING' as const },
          },
        });
        message.success(t('adminDeploymentPreset.PresetUpdated'));
        navigateToList();
      } else {
        await commitCreate({
          input: {
            runtimeVariantId: values.runtimeVariantId,
            imageId: values.imageId,
            name: values.name,
            description: values.description ?? null,
            clusterMode: values.clusterMode!,
            clusterSize: values.clusterSize!,
            startupCommand: values.startupCommand ?? null,
            bootstrapScript: values.bootstrapScript ?? null,
            environ: environ.length
              ? environ.map((e) => ({
                  key: e.variable,
                  value: e.value,
                }))
              : null,
            resourceSlots: [
              ...(values.cpu
                ? [{ resourceType: 'cpu', quantity: values.cpu }]
                : []),
              ...(values.mem
                ? [{ resourceType: 'mem', quantity: values.mem }]
                : []),
              ...(values.resourceSlots ?? []),
            ],
            resourceOpts: values.resourceOpts?.length
              ? values.resourceOpts
              : null,
            modelDefinition: buildModelDefinitionInput(
              values.modelDefinition,
              supportsCommandShell,
              !!reads,
              supportsNullableModelDefinition,
            ),
            openToPublic: values.openToPublic ?? null,
            replicaCount: values.replicaCount!,
            revisionHistoryLimit: values.revisionHistoryLimit ?? null,
            presetValues: presetValues.length ? presetValues : null,
            // TODO: Add BLUE_GREEN support when the backend implements it.
            deploymentStrategy: { type: 'ROLLING' as const },
          },
        });
        message.success(t('adminDeploymentPreset.PresetCreated'));
        navigateToList();
      }
    } catch (error: unknown) {
      logger.error(error);
      const errMsg =
        error instanceof Error
          ? error.message
          : Array.isArray(error) && error[0]?.message
            ? error[0].message
            : t('general.ErrorOccurred');
      message.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="md"
      style={{ paddingBottom: token('--spacing-4') }}
    >
      <BAIFlex direction="row" justify="between" align="center">
        {/* PILOT-DECISION: antd `style={{margin: 0}}` dropped — Astryx Heading
            has no default outer margin, so the reset is redundant. Semantic
            level kept; the Astryx type ramp size applies (defaults-first). */}
        <Heading level={3}>
          {mode === 'edit'
            ? t('adminDeploymentPreset.EditPreset')
            : t('adminDeploymentPreset.CreatePreset')}
        </Heading>
      </BAIFlex>

      {sourceRevisionId ? (
        sourceRevision ? (
          <BAIAlert
            type="info"
            showIcon
            title={t('adminDeploymentPreset.PrefilledFromRevision', {
              deploymentName: sourceRevision.deployment?.metadata?.name ?? '-',
              revisionNumber: sourceRevision.revisionNumber,
            })}
          />
        ) : (
          <BAIAlert
            type="warning"
            showIcon
            title={t('adminDeploymentPreset.SourceRevisionNotFound')}
          />
        )
      ) : null}

      <AdminDeploymentPresetSettingPageContent
        mode={mode}
        form={form}
        presetFrgmt={presetFrgmt}
        sourceRevisionFrgmt={sourceRevision}
        runtimeVariants={runtimeVariantList}
        resourceSlotTypes={resourceSlotTypeList}
        collectRuntimePresetValuesRef={collectRuntimePresetValuesRef}
        mergeCustomArgsIntoEnvironRef={mergeCustomArgsIntoEnvironRef}
        onCancel={navigateToList}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </BAIFlex>
  );
};

export default AdminDeploymentPresetSettingPage;
