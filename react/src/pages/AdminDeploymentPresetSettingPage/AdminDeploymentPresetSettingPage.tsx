/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminDeploymentPresetSettingPageCreateMutation } from '../../__generated__/AdminDeploymentPresetSettingPageCreateMutation.graphql';
import type { AdminDeploymentPresetSettingPagePresetQuery } from '../../__generated__/AdminDeploymentPresetSettingPagePresetQuery.graphql';
import type { AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery } from '../../__generated__/AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery.graphql';
import type { AdminDeploymentPresetSettingPageResourceSlotTypesQuery } from '../../__generated__/AdminDeploymentPresetSettingPageResourceSlotTypesQuery.graphql';
import type { AdminDeploymentPresetSettingPageRuntimeVariantsQuery } from '../../__generated__/AdminDeploymentPresetSettingPageRuntimeVariantsQuery.graphql';
import type { AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery } from '../../__generated__/AdminDeploymentPresetSettingPageSelectedRuntimeVariantQuery.graphql';
import type { AdminDeploymentPresetSettingPageSourceModelRevisionQuery } from '../../__generated__/AdminDeploymentPresetSettingPageSourceModelRevisionQuery.graphql';
import type { AdminDeploymentPresetSettingPageSourceRevisionQuery } from '../../__generated__/AdminDeploymentPresetSettingPageSourceRevisionQuery.graphql';
import type { AdminDeploymentPresetSettingPageUpdateMutation } from '../../__generated__/AdminDeploymentPresetSettingPageUpdateMutation.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import { deploymentKindOf } from '../../helper/deploymentKind';
import {
  buildModelDefinitionJson,
  entriesToJson,
} from '../../helper/deploymentRevisionJson';
import {
  preStartActionsToInput,
  resolveCommandShell,
} from '../../helper/modelServiceCommand';
import { buildPath } from '../../helper/pathBuilder';
import { toResourceSlotQuantityInput } from '../../helper/resourceSlotFormValues';
import { useWebUINavigate } from '../../hooks';
import { useResourceSlotsDetails } from '../../hooks/backendai';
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
  BAISkeleton,
  isValidUUID,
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
  // Whether the selected runtime variant reads vfolder config files (custom).
  // When false, command/port fields are hidden in the UI, so any stale values
  // in the form store must be excluded from the mutation.
  readsVfolderConfigFiles: boolean,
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

  return buildModelDefinitionJson(
    value.models.flatMap((m) => {
      const service = m.service;
      // Skip models with no service data at all.
      if (!service) {
        return [];
      }
      // When the model definition switch is off, only send service fields
      // (no name/modelPath/metadata — those belong to the gated section).
      const modelEnabled = !!value.enabled;
      // BA-7210: an omitted name/modelPath/port is left out so the server
      // inherits it from the runtime variant baseline / model mount destination.
      const healthCheck = (() => {
        const hc = service.healthCheck;
        // Disabled: no health check at all. The preset's strict validation
        // checks every inner field whenever the object is present.
        if (!service.enableHealthCheck) return null;
        // Enabled: a blank field is left out so the server default applies.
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
      })();
      const metadata = m.metadata;
      return [
        {
          name: modelEnabled ? m.name || null : null,
          modelPath: modelEnabled ? m.modelPath || null : null,
          service: {
            port: hasCommandData ? (service.port ?? null) : null,
            // Start Command (FR-3205): the raw command string plus a `shell`
            // derived from the Execution/Shell controls. Exec mode sends a
            // `null` shell. When the variant does not read config files, omit
            // command/shell entirely.
            ...(hasCommandData
              ? {
                  startCommand: service.startCommand || null,
                  shell: service.startCommand
                    ? resolveCommandShell({
                        execution: service.execution ?? 'shell',
                        shell: service.shell,
                      })
                    : undefined,
                }
              : {}),
            preStartActions: preStartActionsToInput(service.preStartActions),
            healthCheck,
          },
          metadata:
            modelEnabled && metadata
              ? {
                  author: metadata.author || null,
                  title: metadata.title || null,
                  version: metadata.version || null,
                  description: metadata.description || null,
                  task: metadata.task || null,
                  category: metadata.category || null,
                  architecture: metadata.architecture || null,
                  framework: metadata.framework?.length
                    ? metadata.framework
                    : null,
                  label: metadata.label?.length ? metadata.label : null,
                  license: metadata.license || null,
                }
              : null,
        },
      ];
    }),
  );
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

  const [isSubmitting, setIsSubmitting] = useState(false);
  // The slot formats decide which values are bytes, so the form waits for them.
  const { mergedResourceSlots, isLoading: isLoadingSlotFormats } =
    useResourceSlotsDetails();

  // Runtime parameter state lives in `RuntimeParameterFormSection` (managed by
  // the content component, which also URL-syncs it and renders it in the review
  // step). The content component populates this collector so submit can read
  // the standalone preset values (`{ presetId, value }`) without re-rendering
  // the page on every slider/input change.
  const collectRuntimePresetValuesRef = useRef<
    () => RuntimeVariantPresetValueEntry[] | null
  >(() => null);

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
            deploymentDefaults {
              ingressFrontends {
                ingressGatewayGroupId
              }
            }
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
  // A malformed id is "not found".
  const normalizedSourceRevisionId = sourceRevisionId?.toLowerCase();
  const sourceRevisionUUID =
    normalizedSourceRevisionId && isValidUUID(normalizedSourceRevisionId)
      ? normalizedSourceRevisionId
      : null;
  const { deploymentRevision: sourceRevision } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageSourceRevisionQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageSourceRevisionQuery(
          $id: UUID!
          $skip: Boolean!
        ) {
          deploymentRevision(id: $id) @skip(if: $skip) {
            id
            revisionNumber
            deployment {
              name
              managedBy
            }
            ...AdminDeploymentPresetSettingPageContent_sourceRevision
          }
        }
      `,
      {
        id: sourceRevisionUUID ?? '',
        skip: !sourceRevisionUUID,
      },
      { fetchPolicy: sourceRevisionUUID ? 'store-and-network' : 'store-only' },
    );

  // The model values come from the model revision the source revision was made
  // from, in the model deployment the address names. No match fills none.
  const [sourceModelDeploymentIdParam] = useQueryState(
    'sourceModelDeploymentId',
    parseAsString,
  );
  const sourceModelDeploymentUUID =
    sourceRevisionUUID &&
    sourceModelDeploymentIdParam &&
    isValidUUID(sourceModelDeploymentIdParam.toLowerCase())
      ? sourceModelDeploymentIdParam.toLowerCase()
      : null;
  const { modelDeployment: sourceModelDeployment } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageSourceModelRevisionQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageSourceModelRevisionQuery(
          $id: UUID!
          $skip: Boolean!
        ) {
          modelDeployment(id: $id) @skip(if: $skip) {
            revisions(limit: 100) {
              items {
                deploymentRevisionId
                ...AdminDeploymentPresetSettingPageContent_sourceModelRevision
              }
            }
          }
        }
      `,
      {
        id: sourceModelDeploymentUUID ?? '',
        skip: !sourceModelDeploymentUUID,
      },
      {
        fetchPolicy: sourceModelDeploymentUUID
          ? 'store-and-network'
          : 'store-only',
      },
    );
  const sourceModelRevision = sourceModelDeployment?.revisions.items.find(
    (item) => item.deploymentRevisionId === sourceRevisionUUID,
  );
  const lacksModelValues =
    deploymentKindOf(sourceRevision?.deployment?.managedBy) === 'model' &&
    !sourceModelRevision;

  // Create mode only: the runtime variant to select (the variant detail page
  // links here). An id of no variant is ignored.
  const [runtimeVariantIdParam] = useQueryState(
    'runtimeVariantId',
    parseAsString,
  );
  const requestedVariantId =
    !presetId && runtimeVariantIdParam
      ? runtimeVariantIdParam.toLowerCase()
      : null;
  const requestedVariantUUID =
    requestedVariantId && isValidUUID(requestedVariantId)
      ? requestedVariantId
      : null;
  const { adminRuntimeVariants: requestedVariants } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageRequestedRuntimeVariantQuery(
          $filter: AdminRuntimeVariantFilter
          $skip: Boolean!
        ) {
          adminRuntimeVariants(filter: $filter, limit: 1) @skip(if: $skip) {
            items {
              entityId
            }
          }
        }
      `,
      {
        filter: { entityId: { equals: requestedVariantUUID } },
        skip: !requestedVariantUUID,
      },
      {
        fetchPolicy: requestedVariantUUID ? 'store-or-network' : 'store-only',
      },
    );
  const defaultRuntimeVariantId = requestedVariants?.items[0]?.entityId;

  const { adminRuntimeVariants } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageRuntimeVariantsQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageRuntimeVariantsQuery {
          adminRuntimeVariants(limit: 100) {
            items {
              entityId
              name
              readsVfolderConfigFiles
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
  const selectedUuid = watchedRuntimeVariantId ?? '';
  const paginatedRuntimeVariantList = adminRuntimeVariants?.items ?? [];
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
            readsVfolderConfigFiles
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

  const { publicResourceSlotTypes } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageResourceSlotTypesQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageResourceSlotTypesQuery {
          publicResourceSlotTypes(limit: 100, orderBy: [{ rank: ASC }]) {
            items {
              id
              slotName
              slotType
              displayName
              displayUnit
              numberFormatBinary
              numberFormatRoundLength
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

  const resourceSlotTypeList = (publicResourceSlotTypes?.items ?? []).map(
    (item) => ({
      id: item.id,
      slotName: item.slotName,
      slotType: item.slotType,
      displayName: item.displayName,
      displayUnit: item.displayUnit,
      numberFormat: {
        binary: item.numberFormatBinary,
        roundLength: item.numberFormatRoundLength,
      },
    }),
  );

  const commitCreate =
    useMutationWithPromise<AdminDeploymentPresetSettingPageCreateMutation>(
      graphql`
        mutation AdminDeploymentPresetSettingPageCreateMutation(
          $input: CreateDeploymentRevisionPresetInput!
        ) {
          adminCreateDeploymentRevisionPreset(input: $input) {
            id
            name
            # Refresh the full preset node in the Relay store so a later
            # edit-page open (store-and-network) hydrates from fresh data —
            # in particular runtimeVariant preset values, which the form
            # section seeds once on mount and would otherwise show stale.
            ...AdminDeploymentPresetSettingPageContent_preset
          }
        }
      `,
    );

  const commitUpdate =
    useMutationWithPromise<AdminDeploymentPresetSettingPageUpdateMutation>(
      graphql`
        mutation AdminDeploymentPresetSettingPageUpdateMutation(
          $id: UUID!
          $input: UpdateDeploymentRevisionPresetInput!
        ) {
          updateDeploymentRevisionPreset(id: $id, input: $input) {
            id
            name
            updatedAt
            runtimeVariant {
              id
              name
            }
            image {
              id
              name
              architecture
            }
            # Refresh the full preset node in the Relay store so re-opening the
            # edit page (store-and-network) hydrates from fresh data — in
            # particular runtimeVariant preset values, which the form section
            # seeds once on mount and would otherwise show the pre-edit value.
            ...AdminDeploymentPresetSettingPageContent_preset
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

    // Resolve whether the selected variant reads vfolder config files so
    // buildModelDefinitionInput can exclude stale command/port data.
    const selectedVariant = runtimeVariantList.find(
      (rt) => rt.entityId === values.runtimeVariantId,
    );
    const reads = selectedVariant?.readsVfolderConfigFiles ?? false;

    setIsSubmitting(true);
    try {
      const resourceSlotInputs = _.compact(
        [
          { resourceType: 'cpu', quantity: values.cpu },
          { resourceType: 'mem', quantity: values.mem },
          ...(values.resourceSlots ?? []),
        ].map((slot) =>
          toResourceSlotQuantityInput(
            slot.resourceType,
            slot.quantity,
            mergedResourceSlots,
          ),
        ),
      );
      const presetValueInputs =
        presetValues?.map((entry) => ({
          runtimeVariantPresetId: entry.presetId,
          value: entry.value,
        })) ?? null;
      const ingressFrontends = values.ingressFrontends?.length
        ? values.ingressFrontends.map((f) => ({
            targetPort: f.targetPort,
            ingressGatewayGroupId: f.ingressGatewayGroupId,
          }))
        : null;
      if (mode === 'edit' && presetId) {
        // Left out unless the groups changed, so the saved value stays as it is.
        const isGroupListChanged =
          _.xor(
            presetFrgmt?.deploymentDefaults.ingressFrontends?.map(
              (f) => f.ingressGatewayGroupId,
            ),
            values.ingressFrontends?.map((f) => f.ingressGatewayGroupId),
          ).length > 0;
        await commitUpdate({
          id: presetId,
          input: {
            name: values.name,
            description: values.description ?? null,
            imageId: values.imageId ?? null,
            clusterMode: values.clusterMode ?? null,
            clusterSize: values.clusterSize ?? null,
            startupCommand: values.startupCommand ?? null,
            bootstrapScript: values.bootstrapScript ?? null,
            // Send an explicit (possibly empty) object so that clearing all
            // env vars actually replaces them server-side. A null `environ`
            // means "leave unchanged" in UpdateDeploymentRevisionPresetInput,
            // so collapsing an empty list to null would silently drop the
            // user's deletion. (FR-3127)
            environ: entriesToJson(
              (values.environ ?? []).map((e) => ({
                name: e.variable,
                value: e.value,
              })),
            ),
            resourceSlots: resourceSlotInputs,
            // Same "null leaves unchanged" semantics as `environ`: send an
            // explicit (possibly empty) object so clearing all resource opts
            // is honored. (FR-3127)
            resourceOpts: entriesToJson(values.resourceOpts ?? []),
            modelDefinition: buildModelDefinitionInput(
              values.modelDefinition,
              !!reads,
            ),
            // An empty list clears the saved values; null keeps them.
            presetValues: presetValueInputs,
            deploymentDefaults: {
              ...(isGroupListChanged ? { ingressFrontends } : {}),
              replicaCount: values.replicaCount ?? null,
              revisionHistoryLimit: values.revisionHistoryLimit ?? null,
            },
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
            environ: values.environ?.length
              ? entriesToJson(
                  values.environ.map((e) => ({
                    name: e.variable,
                    value: e.value,
                  })),
                )
              : null,
            resourceSlots: resourceSlotInputs,
            resourceOpts: values.resourceOpts?.length
              ? entriesToJson(values.resourceOpts)
              : null,
            modelDefinition: buildModelDefinitionInput(
              values.modelDefinition,
              !!reads,
            ),
            presetValues: presetValueInputs?.length ? presetValueInputs : null,
            deploymentDefaults: {
              ingressFrontends,
              replicaCount: values.replicaCount!,
              revisionHistoryLimit: values.revisionHistoryLimit ?? null,
            },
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
              deploymentName: sourceRevision.deployment?.name ?? '-',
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
      {lacksModelValues ? (
        <BAIAlert
          type="warning"
          showIcon
          title={t('adminDeploymentPreset.SourceModelValuesNotFilled')}
        />
      ) : null}

      {isLoadingSlotFormats ? (
        <BAISkeleton />
      ) : (
        <AdminDeploymentPresetSettingPageContent
          mode={mode}
          form={form}
          presetFrgmt={presetFrgmt}
          sourceRevisionFrgmt={sourceRevision}
          sourceModelRevisionFrgmt={sourceModelRevision}
          defaultRuntimeVariantId={defaultRuntimeVariantId}
          runtimeVariants={runtimeVariantList}
          resourceSlotTypes={resourceSlotTypeList}
          slotFormats={mergedResourceSlots}
          collectRuntimePresetValuesRef={collectRuntimePresetValuesRef}
          onCancel={navigateToList}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </BAIFlex>
  );
};

export default AdminDeploymentPresetSettingPage;
