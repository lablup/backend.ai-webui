/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminDeploymentPresetSettingPageContentSourceImageQuery } from '../../../__generated__/AdminDeploymentPresetSettingPageContentSourceImageQuery.graphql';
import type { AdminDeploymentPresetSettingPageContent_preset$key } from '../../../__generated__/AdminDeploymentPresetSettingPageContent_preset.graphql';
import type { AdminDeploymentPresetSettingPageContent_sourceRevision$key } from '../../../__generated__/AdminDeploymentPresetSettingPageContent_sourceRevision.graphql';
import {
  STEP_KEYS,
  type AdminDeploymentPresetFormValue,
  type ResourceSlotTypeInfo,
  type StepKey,
} from '../../../components/AdminDeploymentPresetFormTypes';
import BAIFormItem from '../../../components/BAIFormItem';
import EnvVarFormList from '../../../components/EnvVarFormList';
import ModelServiceHealthCheckFormItems from '../../../components/ModelServiceFormItems/ModelServiceHealthCheckFormItems';
import PreStartActionsFormList from '../../../components/ModelServiceFormItems/PreStartActionsFormList';
import ServiceConfigurationFormItems from '../../../components/ModelServiceFormItems/ServiceConfigurationFormItems';
import RuntimeParameterFormSection, {
  RUNTIME_CUSTOM_PARAMS_NAMESPACE,
  RUNTIME_PARAM_INPUT_FIELD,
  RUNTIME_PARAMS_NAMESPACE,
  type RuntimeCustomParamRow,
  type RuntimeParameterValues,
} from '../../../components/RuntimeParameterFormSection';
import '../../../components/collapsible-section.css';
import { Form, type FormInstance } from '../../../form-engine';
import { resolvesReadsVfolderConfigFiles } from '../../../helper/modelServiceCommand';
import {
  formatExtraArgs,
  getExtraArgsEnvName,
  parseStoredExtraArgs,
  type RuntimeArg,
} from '../../../helper/runtimeParameterArgs';
import { useSuspendedBackendaiClient, useCurrentDomain } from '../../../hooks';
import {
  buildRuntimeVariantPresetValues,
  collectTouchedRuntimePresetParams,
  type RuntimeParameterGroup,
  type RuntimeVariantPresetValueEntry,
} from '../../../hooks/useRuntimeParameterSchema';
import { useCommonEnvVarConfigs } from '../../../hooks/useVariantConfigs';
import {
  clearPresetDraftValues,
  readPresetDraftValues,
  restoreCustomArgValues,
  writePresetDraftValues,
} from '../helper/presetDraftValues';
import {
  EMPTY_MODEL_SEED,
  environWithCustomArgs,
  mergeURLFormValues,
  modelDefinitionToFormValue,
  resourceSlotsToFormValue,
  restoreBlankedEnvironValues,
  restoreBlankedPreStartArgs,
  revisionToPresetFormValues,
  splitExtraArgsFromEnviron,
} from '../helper/presetFormValues';
import ModelConfigItem from './AdminDeploymentPresetModelConfigItem';
import {
  FixedResourceSlotField,
  ResourceSlotRow,
} from './AdminDeploymentPresetResourceFields';
import PresetReviewSummary from './AdminDeploymentPresetReviewSummary';
import PresetValidationTour from './AdminDeploymentPresetValidationTour';
import { Button } from '@lablup/ui-common/Button';
import { Step, Stepper } from '@lablup/ui-common/Stepper';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIScopedImageSelect,
  BAIButton,
  BAICard,
  BAIFlex,
  BAISkeleton,
  useBAIBreakpoint,
  useDebounceFn,
  BAICheckboxInput,
  BAIDynamicList,
  BAINumberInput,
  BAISelect,
  BAISwitch,
  BAITextArea,
  BAITextInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  PlusIcon,
} from 'lucide-react';
import { parseAsJson, parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// Re-export form types for backward compatibility with existing consumers.
export type {
  AdminDeploymentPresetFormValue,
  ModelConfigFormValue,
  ModelDefinitionFormValue,
  ModelHealthCheckFormValue,
  ModelMetadataFormValue,
  ModelServiceFormValue,
  PreStartActionFormValue,
  ResourceSlotTypeInfo,
} from '../../../components/AdminDeploymentPresetFormTypes';

// ---------------------------------------------------------------------------
// Component props
// ---------------------------------------------------------------------------

export interface AdminDeploymentPresetSettingPageContentProps {
  mode: 'create' | 'edit';
  form: FormInstance<AdminDeploymentPresetFormValue>;
  presetFrgmt?: AdminDeploymentPresetSettingPageContent_preset$key | null;
  /** Create mode only: a revision whose configuration seeds the form. */
  sourceRevisionFrgmt?: AdminDeploymentPresetSettingPageContent_sourceRevision$key | null;
  /** Runtime variants fetched by the parent page layout. */
  runtimeVariants?: ReadonlyArray<{
    entityId: string;
    name: string;
    // `readsVfolderConfigFiles` (26.8.0+) is stripped on older managers →
    // undefined; call sites fall back to the legacy `name === 'custom'`
    // heuristic — NEVER `?? false`.
    readsVfolderConfigFiles?: boolean | null;
  }>;
  /** Resource slot type definitions for dynamic slot key selector. */
  resourceSlotTypes?: ReadonlyArray<ResourceSlotTypeInfo>;
  /**
   * Populated with a getter that returns the current runtime-variant preset
   * values (`{ presetId, value }`). Runtime parameter state is owned here (so
   * it can be URL-synced and shown in the review step); the parent page reads
   * the collected values at submit time through this ref without re-rendering
   * on every slider/input change.
   */
  collectRuntimePresetValuesRef?: React.RefObject<
    () => RuntimeVariantPresetValueEntry[]
  >;
  /**
   * Populated with a function that returns the env list to submit: the given
   * list plus the custom arguments, in the runtime's extra-args variable.
   */
  mergeCustomArgsIntoEnvironRef?: React.RefObject<
    (
      environ: AdminDeploymentPresetFormValue['environ'],
    ) => NonNullable<AdminDeploymentPresetFormValue['environ']>
  >;
  onCancel?: () => void;
  onSubmit?: () => Promise<void>;
  isSubmitting?: boolean;
}

// ---------------------------------------------------------------------------
// ImageSelectField — thin Suspense wrapper around BAIScopedImageSelect
// ---------------------------------------------------------------------------

/** The images the preset form's image select offers. */
const imageSelectScope = (domainId: string) => ({
  domain: [{ value: domainId }],
  public: true,
});

const ImageSelectField: React.FC<{
  value?: string;
  // Widened to the Astryx sibling's emit type (`multiple` is off here, so the
  // array arm never occurs in practice) — `Form.Item` injects this untyped.
  onChange?: (value: string | Array<string> | undefined) => void;
}> = ({ value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const { id: currentDomainId } = useCurrentDomain();
  return (
    <Suspense
      fallback={
        <BAISelect
          aria-label={t('general.Loading')}
          disabled
          options={[]}
          placeholder={t('general.Loading')}
          style={{ width: '100%' }}
          showSearch={false}
        />
      }
    >
      <BAIScopedImageSelect
        scope={imageSelectScope(currentDomainId)}
        label={t('adminDeploymentPreset.Image')}
        isLabelHidden
        value={value}
        onChange={onChange}
      />
    </Suspense>
  );
};

// ---------------------------------------------------------------------------
// URL state sanitization
// ---------------------------------------------------------------------------

/**
 * Sanitize the preset form values before writing them to the (shareable) URL.
 *
 * The URL persists the form *structure* and non-secret config so a half-filled
 * form survives a reload or can be shared, but it must never carry secret-prone
 * free-text. We keep field names / ids / resource shape / model + service config
 * / metadata, and blank out the values that could hold credentials or tokens:
 *   - `environ[].value`            → blanked (variable name kept)
 *   - `modelDefinition` per model  → `service.preStartActions[].args` blanked
 *                                    (action kept)
 *
 * `service.startCommand` is kept: it is the model launch command (service
 * config), not a credential, so persisting it lets a shared link restore the
 * full service definition.
 */
const sanitizeFormValuesForURL = (
  values: Partial<AdminDeploymentPresetFormValue>,
): Partial<AdminDeploymentPresetFormValue> => {
  const next = _.cloneDeep(values);
  if (next.environ) {
    next.environ = next.environ.map((e) => ({
      variable: e?.variable ?? '',
      value: '',
    }));
  }
  if (next.modelDefinition?.models) {
    next.modelDefinition = {
      ...next.modelDefinition,
      models: next.modelDefinition.models.map((m) =>
        m
          ? {
              ...m,
              service: m.service
                ? {
                    ...m.service,
                    preStartActions: (m.service.preStartActions ?? []).map(
                      (a) => ({ action: a?.action ?? '', args: '' }),
                    ),
                  }
                : m.service,
            }
          : m,
      ),
    };
  }
  return next;
};

// ---------------------------------------------------------------------------
// Main content component
// ---------------------------------------------------------------------------

const AdminDeploymentPresetSettingPageContent: React.FC<
  AdminDeploymentPresetSettingPageContentProps
> = ({
  mode,
  form,
  presetFrgmt,
  sourceRevisionFrgmt,
  runtimeVariants = [],
  resourceSlotTypes = [],
  collectRuntimePresetValuesRef,
  mergeCustomArgsIntoEnvironRef,
  onSubmit,
  isSubmitting,
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();
  const screens = useBAIBreakpoint();
  const baiClient = useSuspendedBackendaiClient();
  // BA-7210 / FR-3481: newer managers resolve an omitted model name/modelPath,
  // so the form can stop requiring them.
  const supportsNullableModelDefinition =
    baiClient.isManagerVersionCompatibleWith('26.9.0');
  const commonEnvVars = useCommonEnvVarConfigs();

  const preset = useFragment(
    graphql`
      fragment AdminDeploymentPresetSettingPageContent_preset on DeploymentRevisionPreset {
        id
        name
        description
        runtimeVariantId
        runtimeVariant {
          name
          readsVfolderConfigFiles @since(version: "26.8.0")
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
            modelPath
            service {
              preStartActions {
                action
                args
              }
              command @since(version: "26.7.0")
              startCommand
              shell
              port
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
            metadata {
              author
              title
              version
              created
              lastModified
              description
              task
              category
              architecture
              framework
              label
              license
              minResource
            }
          }
        }
      }
    `,
    presetFrgmt ?? null,
  );
  const sourceRevision = useFragment(
    graphql`
      fragment AdminDeploymentPresetSettingPageContent_sourceRevision on ModelRevision {
        revisionNumber
        clusterConfig {
          mode
          size
        }
        resourceConfig {
          resourceOpts {
            entries {
              name
              value
            }
          }
        }
        resourceSlots {
          slotName
          quantity
        }
        modelRuntimeConfig {
          runtimeVariantId
          runtimeVariant {
            name
            readsVfolderConfigFiles @since(version: "26.8.0")
          }
          environ {
            entries {
              name
              value
            }
          }
          runtimeVariantPresetValues {
            presetId
            value
          }
        }
        modelDefinition {
          models {
            name
            modelPath
            service {
              preStartActions {
                action
                args
              }
              command @since(version: "26.7.0")
              startCommand
              shell @since(version: "26.7.0")
              port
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
            metadata {
              author
              title
              version
              description
              task
              category
              architecture
              framework
              label
              license
            }
          }
        }
        imageV2 {
          entityId @since(version: "26.9.0")
        }
        deployment {
          metadata {
            name
          }
          networkAccess {
            openToPublic
          }
          replicaState {
            replicaCount @since(version: "26.10.0")
            desiredReplicaCount
          }
        }
      }
    `,
    sourceRevisionFrgmt ?? null,
  );
  // The revision's image may sit outside the image select's scope (it was
  // picked under the deployment's project); such an image is not seeded, so
  // the required field asks for one instead of showing a raw UUID.
  const { id: currentDomainId } = useCurrentDomain();
  const sourceImageId = sourceRevision?.imageV2?.entityId;
  const { scopedImagesV2: sourceImageInScope } =
    useLazyLoadQuery<AdminDeploymentPresetSettingPageContentSourceImageQuery>(
      graphql`
        query AdminDeploymentPresetSettingPageContentSourceImageQuery(
          $ids: [UUID!]
          $scope: ImageSearchScope!
          $skip: Boolean!
        ) {
          scopedImagesV2(scope: $scope, filter: { id: { in: $ids } }, limit: 1)
            @skip(if: $skip) {
            edges {
              node {
                entityId
              }
            }
          }
        }
      `,
      {
        ids: sourceImageId ? [sourceImageId] : [],
        scope: imageSelectScope(currentDomainId),
        skip: !sourceImageId,
      },
      { fetchPolicy: sourceImageId ? 'store-or-network' : 'store-only' },
    );
  const isSourceImageSelectable = !!sourceImageInScope?.edges?.length;

  // URL-synced step + form values (create mode only; sensitive fields excluded)
  const [
    {
      step: currentStepKey,
      formValues: formValuesFromURL,
      runtimeParams: runtimeParamsFromURL,
      runtimeCustomArgNames: runtimeCustomArgNamesFromURL,
    },
    setQuery,
  ] = useQueryStates({
    step: parseAsStringLiteral(STEP_KEYS).withDefault('basic'),
    formValues: parseAsJson<Partial<AdminDeploymentPresetFormValue>>(
      (v) => v as Partial<AdminDeploymentPresetFormValue>,
    ).withDefault({} as Partial<AdminDeploymentPresetFormValue>),
    // Runtime-variant preset values ({ presetId, value }) live outside the antd
    // form, so they get their own URL key (create mode only). The values are
    // blanked; `presetDraftValues` keeps them.
    runtimeParams: parseAsJson<RuntimeVariantPresetValueEntry[]>(
      (v) => v as RuntimeVariantPresetValueEntry[],
    ).withDefault([] as RuntimeVariantPresetValueEntry[]),
    // Custom argument names (create mode only); the values are not in the URL.
    // No default: an empty list means every row was removed.
    runtimeCustomArgNames: parseAsJson<string[]>((v) => v as string[]),
  });

  const currentStepIndex = STEP_KEYS.indexOf(currentStepKey);
  const isLastStep = currentStepIndex === STEP_KEYS.length - 1;
  const isFirstStep = currentStepIndex === 0;

  const runtimeVariantOptions = runtimeVariants.map((rt) => ({
    value: rt.entityId,
    label: rt.name,
  }));

  // Snapshot the create-mode URL values once at mount (lazy state initializer).
  // Later edits flow through the section's own state and re-write the URL, so
  // re-seeding from the live URL value would fight the user's input.
  const [initialRuntimeParamsFromURL] = useState(() => runtimeParamsFromURL);
  // Values the URL does not carry, as they were when this tab last synced.
  const [draftValues] = useState(() =>
    mode === 'create' ? readPresetDraftValues() : null,
  );
  const sourceRuntimePresetValues =
    sourceRevision?.modelRuntimeConfig?.runtimeVariantPresetValues?.map(
      (pv) => ({ presetId: pv.presetId, value: pv.value }),
    ) ?? undefined;

  // Seed the runtime parameters section: in edit mode from the preset's saved
  // values, in create mode from the URL snapshot. Both are `{ presetId, value
  // }`, the shape the section's `initialPresetValues` expects. No explicit
  // useMemo — the React Compiler ('use memo') memoizes this derivation.
  const initialRuntimePresetValues:
    ReadonlyArray<RuntimeVariantPresetValueEntry> | undefined =
    mode === 'edit'
      ? (preset?.presetValues?.map((pv) => ({
          presetId: pv.presetId,
          value: pv.value,
        })) ?? undefined)
      : initialRuntimeParamsFromURL.length > 0
        ? initialRuntimeParamsFromURL.map((pv) => ({
            presetId: pv.presetId,
            value:
              draftValues?.runtimeParams[pv.presetId] ??
              sourceRuntimePresetValues?.find(
                (source) => source.presetId === pv.presetId,
              )?.value ??
              pv.value,
          }))
        : sourceRuntimePresetValues;

  // The env var that carries custom arguments for a runtime variant, if any.
  const extraArgsEnvNameOf = (variantId: string | null | undefined) => {
    const variant = runtimeVariants.find((rt) => rt.entityId === variantId);
    return resolvesReadsVfolderConfigFiles(variant)
      ? undefined
      : getExtraArgsEnvName(variant?.name);
  };

  // The saved preset's (edit) or the source revision's (create) env list, with
  // the extra-args variable taken out to seed the custom argument rows.
  const seedSource =
    mode === 'edit'
      ? preset && {
          runtimeVariantId: preset.runtimeVariantId,
          environ: preset.execution?.environ?.map((e) => ({
            variable: e.key,
            value: e.value,
          })),
        }
      : sourceRevision && revisionToPresetFormValues(sourceRevision);
  // Read from the fragment, not from `runtimeVariants`: that list can resolve
  // the variant a render late, after the form took its initial env list.
  const seedVariant =
    mode === 'edit'
      ? preset?.runtimeVariant
      : sourceRevision?.modelRuntimeConfig?.runtimeVariant;
  const seedExtraArgsEnvName =
    (seedVariant?.readsVfolderConfigFiles ?? seedVariant?.name === 'custom')
      ? undefined
      : getExtraArgsEnvName(seedVariant?.name);
  const seedEnviron = splitExtraArgsFromEnviron(
    seedSource?.environ ?? undefined,
    seedExtraArgsEnvName,
  );

  const [initialCustomArgNamesFromURL] = useState(
    () => runtimeCustomArgNamesFromURL,
  );
  const sourceCustomArgs = parseStoredExtraArgs(seedEnviron.extraArgs ?? '');
  // `envName` undefined: from the URL, valid for whichever runtime is selected.
  const initialCustomArgs: { envName?: string; value: string } | undefined =
    mode === 'create' && initialCustomArgNamesFromURL
      ? {
          value: formatExtraArgs(
            restoreCustomArgValues(
              initialCustomArgNamesFromURL,
              draftValues?.customArgs,
              sourceCustomArgs,
            ),
          ),
        }
      : seedEnviron.extraArgs !== undefined
        ? { envName: seedExtraArgsEnvName, value: seedEnviron.extraArgs }
        : undefined;

  // Runtime parameter state. The values themselves live in the enclosing antd
  // form under the `runtimeParams` namespace (written by the section); only the
  // touched-keys set and the loaded preset groups are tracked here in refs so
  // they can be read at submit/review time without forcing re-renders.
  const runtimeParamTouchedKeysRef = useRef<Set<string>>(new Set());
  const runtimeParamGroupsRef = useRef<RuntimeParameterGroup[] | null>(null);
  const runtimeCustomParamRowsRef = useRef<RuntimeCustomParamRow[]>([]);

  // Custom argument rows as plain arguments; none when the selected runtime
  // has no extra-args variable (the rows of a previous runtime may linger).
  const collectRuntimeCustomArgs = (): RuntimeArg[] => {
    if (!extraArgsEnvNameOf(form.getFieldValue('runtimeVariantId'))) return [];
    return runtimeCustomParamRowsRef.current.map((row) => ({
      name: row.name,
      value:
        (form.getFieldValue([RUNTIME_CUSTOM_PARAMS_NAMESPACE, row.id]) as
          string | undefined) ?? '',
    }));
  };
  const mergeCustomArgsIntoEnviron = (
    environ: AdminDeploymentPresetFormValue['environ'],
  ) =>
    environWithCustomArgs(
      environ,
      extraArgsEnvNameOf(form.getFieldValue('runtimeVariantId')),
      collectRuntimeCustomArgs(),
    );

  // Read the form's runtime parameter namespace (native-typed values) and
  // stringify each touched, non-empty value into the API's string encoding,
  // the shape the schema helpers operate on.
  const readRuntimeParamStringValues = (): Record<string, string> => {
    const runtimeParams = form.getFieldValue([RUNTIME_PARAMS_NAMESPACE]) as
      RuntimeParameterValues | undefined;
    const stringValues: Record<string, string> = {};
    if (!runtimeParams) return stringValues;
    for (const [key, val] of Object.entries(runtimeParams)) {
      if (val === undefined || val === null || val === '') continue;
      stringValues[key] = String(val);
    }
    return stringValues;
  };

  // Collect the touched, non-default runtime parameter values as a standalone
  // list keyed by preset id. Exposed to the parent page (for submit) via ref.
  const collectRuntimePresetValues = (): RuntimeVariantPresetValueEntry[] => {
    const groups = runtimeParamGroupsRef.current;
    if (!groups) return [];
    return buildRuntimeVariantPresetValues(
      groups,
      readRuntimeParamStringValues(),
      runtimeParamTouchedKeysRef.current,
    );
  };
  // Expose the collector to the parent page via ref (assigned in an effect — a
  // ref must not be mutated during render). The collector reads refs lazily at
  // call time, so a per-render reassignment is harmless.
  useEffect(() => {
    if (collectRuntimePresetValuesRef) {
      collectRuntimePresetValuesRef.current = collectRuntimePresetValues;
    }
    if (mergeCustomArgsIntoEnvironRef) {
      mergeCustomArgsIntoEnvironRef.current = mergeCustomArgsIntoEnviron;
    }
  });

  // Human-readable rows (label + value) for the touched, non-default runtime
  // parameters, used by the review summary. Read from the refs at render time
  // (the section stays mounted across steps, so the refs are current when the
  // review step renders).
  const getRuntimeParamReviewRows = (): Array<{
    key: string;
    label: string;
    value: string;
  }> => {
    const groups = runtimeParamGroupsRef.current;
    const definedRows = groups
      ? collectTouchedRuntimePresetParams(
          groups,
          readRuntimeParamStringValues(),
          runtimeParamTouchedKeysRef.current,
        ).map(({ param, value }) => ({
          key: param.key,
          label: param.displayName ?? param.name,
          value,
        }))
      : [];
    return [
      ...definedRows,
      ...collectRuntimeCustomArgs().map((arg, index) => ({
        key: `custom:${index}`,
        label: arg.name,
        value: arg.value,
      })),
    ];
  };

  // Model definition is gated by a switch; when off the card shows only its
  // header (no divider, no body).
  const modelDefinitionEnabled = Form.useWatch(
    ['modelDefinition', 'enabled'],
    form,
  );

  // Legacy managers (`PresetModelConfigInput.name`/`modelPath` are required,
  // non-empty strings pre-BA-7210) cannot submit Service Configuration
  // (Command/Port/etc.) independently of Model Definition — see
  // `buildModelDefinitionInput` in AdminDeploymentPresetSettingPage.tsx.
  // Used below to nest Service Configuration inside the Model Definition
  // card for legacy managers, instead of showing it in Step 1 where it
  // would silently be dropped on submit if the switch is off.
  const runtimeVariantIdWatched = Form.useWatch('runtimeVariantId', form);
  const selectedRuntimeVariantForServiceConfig = runtimeVariants.find(
    (rt) => rt.entityId === runtimeVariantIdWatched,
  );
  const readsVfolderConfigFiles = resolvesReadsVfolderConfigFiles(
    selectedRuntimeVariantForServiceConfig,
  );

  // Shared between the two render sites below (Step 1 for nullable-capable
  // managers, nested in the Model Definition card for legacy managers).
  // Health Check and Pre-Start Actions have the same constraint as Service
  // Configuration — all three live inside `PresetModelServiceConfigInput`,
  // nested inside `PresetModelConfigInput` which requires a real name/
  // modelPath pre-BA-7210 — so all three move together.
  const renderServiceConfigurationFormItems = () => (
    <ServiceConfigurationFormItems
      namePrefix={['modelDefinition', 'models', 0, 'service']}
      placeholders={{
        command: t('adminDeploymentPreset.modelDef.StartCommandPlaceholder'),
        port: t('general.Example', { value: '8080' }),
      }}
      portTooltipExtra={
        supportsNullableModelDefinition
          ? t('adminDeploymentPreset.modelDef.PortInheritTooltip')
          : undefined
      }
    />
  );
  const renderHealthCheckAndPreStartActionsFormItems = () => (
    <>
      <ModelServiceHealthCheckFormItems
        namePrefix={['modelDefinition', 'models', 0, 'service']}
        placeholders={{ initialDelay: 1800 }}
      />
      <PreStartActionsFormList
        namePrefix={['modelDefinition', 'models', 0, 'service']}
      />
    </>
  );

  const initialValues: Partial<AdminDeploymentPresetFormValue> = useMemo(() => {
    if (mode === 'edit' && preset) {
      return {
        name: preset.name,
        description: preset.description ?? undefined,
        runtimeVariantId: preset.runtimeVariantId,
        imageId: preset.execution?.imageId ?? undefined,
        clusterMode:
          (preset.cluster?.clusterMode as
            'SINGLE_NODE' | 'MULTI_NODE' | undefined) ?? undefined,
        clusterSize: preset.cluster?.clusterSize ?? undefined,
        ...resourceSlotsToFormValue(preset.resourceSlots),
        startupCommand: preset.execution?.startupCommand ?? undefined,
        bootstrapScript: preset.execution?.bootstrapScript ?? undefined,
        environ: seedEnviron.environ ?? [],
        resourceOpts:
          preset.resource?.resourceOpts?.map((o) => ({
            name: o.name,
            value: o.value,
          })) ?? [],
        openToPublic: preset.deploymentDefaults?.openToPublic ?? undefined,
        replicaCount: preset.deploymentDefaults?.replicaCount ?? undefined,
        revisionHistoryLimit:
          preset.deploymentDefaults?.revisionHistoryLimit ?? undefined,
        modelDefinition: modelDefinitionToFormValue(
          preset.modelDefinition?.models,
        ),
      };
    }
    return {
      // Single-node by default: multi-node needs an overlay network that
      // all-in-one deployments may not have (FR-3677).
      clusterMode: 'SINGLE_NODE' as const,
      clusterSize: 1,
      // Model definition is off by default (optional). Seed one empty model so
      // it renders once the switch is turned on.
      modelDefinition: { enabled: false, models: [EMPTY_MODEL_SEED] },
      ...(sourceRevision
        ? _.omitBy(
            {
              ...revisionToPresetFormValues(sourceRevision),
              environ: seedEnviron.environ,
              ...(isSourceImageSelectable ? {} : { imageId: undefined }),
            },
            _.isUndefined,
          )
        : {}),
    };
  }, [mode, preset, sourceRevision, isSourceImageSelectable, seedEnviron]);

  const applyInitialValues = useEffectEvent(() => {
    if (mode === 'edit') {
      // Edit mode: `initialValues` is computed from the Relay fragment via
      // useMemo and passed as the Form's `initialValues` prop, which antd
      // applies on mount. resetFields() re-applies those values when the
      // preset data changes (e.g. after a Relay store update from a mutation).
      if (!preset) return;
      form.resetFields();
    } else {
      // Create mode: merge URL-synced values on top of defaults so a
      // half-filled form survives a reload.
      form.resetFields();
      const merged = mergeURLFormValues(initialValues, formValuesFromURL);
      form.setFieldsValue({
        ...merged,
        environ: restoreBlankedEnvironValues(
          restoreBlankedEnvironValues(
            merged.environ,
            Object.entries(draftValues?.environ ?? {}).map(
              ([variable, value]) => ({ variable, value }),
            ),
          ),
          initialValues.environ,
        ),
        modelDefinition: restoreBlankedPreStartArgs(
          merged.modelDefinition,
          initialValues.modelDefinition,
        ),
      });
    }
  });

  useEffect(() => {
    applyInitialValues();
  }, [preset]);

  // Debounced URL sync, create mode only. The URL keeps the layout; values that
  // may hold a secret (env vars, runtime parameters, custom arguments) go to
  // `presetDraftValues` instead, so a reload restores them and a link does not.
  // The debounced sync can fire after the page is left; it must not write then.
  const isUnmountedRef = useRef(false);
  useEffect(() => {
    isUnmountedRef.current = false;
    // StrictMode's extra cleanup clears the storage; put the snapshot back.
    if (draftValues) writePresetDraftValues(draftValues);
    return () => {
      isUnmountedRef.current = true;
      clearPresetDraftValues();
    };
  }, [draftValues]);

  const { run: syncFormToURL } = useDebounceFn(
    () => {
      if (mode !== 'create' || isUnmountedRef.current) return;
      const currentValue = form.getFieldsValue();
      const runtimePresetValues = collectRuntimePresetValues();
      const customArgs = collectRuntimeCustomArgs();
      writePresetDraftValues({
        environ: Object.fromEntries(
          (
            (currentValue.environ ??
              []) as AdminDeploymentPresetFormValue['environ'] & object
          )
            .filter((e) => e?.variable)
            .map((e) => [e.variable, e.value ?? '']),
        ),
        runtimeParams: Object.fromEntries(
          runtimePresetValues.map((pv) => [pv.presetId, pv.value]),
        ),
        customArgs,
      });
      setQuery(
        {
          formValues: _.omit(sanitizeFormValuesForURL(currentValue), [
            // Runtime params and custom arguments are persisted separately
            // below; exclude the raw form namespaces to avoid double-storing
            // and a conflicting restore path.
            RUNTIME_PARAMS_NAMESPACE,
            RUNTIME_CUSTOM_PARAMS_NAMESPACE,
            RUNTIME_PARAM_INPUT_FIELD,
          ]) as Partial<AdminDeploymentPresetFormValue>,
          runtimeParams: runtimePresetValues.map((pv) => ({
            presetId: pv.presetId,
            value: '',
          })),
          runtimeCustomArgNames: customArgs.map((arg) => arg.name),
        },
        { history: 'replace' },
      );
    },
    { leading: false, wait: 500, trailing: true },
  );

  const [validationTourOpen, setValidationTourOpen] = useState(false);
  const [reviewHasError, setReviewHasError] = useState(false);
  const [errorFieldNames, setErrorFieldNames] = useState<string[]>([]);

  // Trigger full form validation and update review-step error state.
  // Called both when navigating to the review step (synchronous, before render)
  // and in a useEffect as a safety net for URL-based navigation.
  const triggerValidation = () => {
    form
      .validateFields()
      .then(() => {
        setReviewHasError(false);
        setErrorFieldNames([]);
      })
      .catch((errorInfo) => {
        const hasErrors = (errorInfo?.errorFields?.length ?? 0) > 0;
        const names: string[] = (errorInfo?.errorFields ?? []).map(
          (ef: { name: (string | number)[] }) => String(ef.name[0]),
        );
        setValidationTourOpen(hasErrors);
        setReviewHasError(hasErrors);
        setErrorFieldNames(names);
      });
  };

  const onEnterReview = useEffectEvent(() => {
    triggerValidation();
  });

  useEffect(() => {
    if (currentStepKey === 'review') {
      onEnterReview();
    }
  }, [currentStepKey]);

  const setCurrentStep = (nextKey: StepKey) => {
    setQuery({ step: nextKey }, { history: 'push' });
  };

  const goToStep = (nextIndex: number) => {
    const clamped = _.clamp(nextIndex, 0, STEP_KEYS.length - 1);
    const nextKey = STEP_KEYS[clamped];
    if (nextKey) {
      if (nextKey === 'review') {
        // Validate before navigating so errors are visible on first render.
        triggerValidation();
      }
      setCurrentStep(nextKey);
    }
  };

  // `getFieldError` only reports MOUNTED fields, so a step the user has
  // navigated away from always read as clean; `errorFieldNames` comes from the
  // full `validateFields()` sweep and covers every step (FR-3520).
  const stepHasError = (fields: string[]) =>
    fields.some(
      (f) =>
        form.getFieldError(f as never).length > 0 ||
        errorFieldNames.includes(f),
    );

  const stepErrors = [
    stepHasError([
      'name',
      'runtimeVariantId',
      'imageId',
      'cpu',
      'mem',
      'clusterMode',
      'clusterSize',
      'replicaCount',
      'resourceOpts',
    ]),
    stepHasError([
      'startupCommand',
      'bootstrapScript',
      'modelDefinition',
      'environ',
    ]),
    reviewHasError,
  ];

  // PILOT-DECISION: antd Steps item titles could be ReactNodes, which let the
  // review step tint its title `colorError` without an error icon. Astryx
  // `Step.label` is a plain string, so the review step now reports errors the
  // same way as the other steps — `status="error"` on the Step (color + glyph;
  // note the *current* step always keeps its current-step indicator).
  const stepTitles: string[] = [
    t('adminDeploymentPreset.step.BasicInfo'),
    t('adminDeploymentPreset.step.ModelAndExecution'),
    t('adminDeploymentPreset.step.Review'),
  ];

  return (
    <BAIFlex direction="row" gap="md" align="start" style={{ width: '100%' }}>
      <BAIFlex
        direction="column"
        align="stretch"
        style={{ flex: 1, maxWidth: 800 }}
      >
        <Form<AdminDeploymentPresetFormValue>
          form={form}
          initialValues={initialValues}
          layout="vertical"
          onValuesChange={() => {
            // No Basic/Advanced toggle: submit already ignores a stale Shell
            // value when Execution is Exec (resolveCommandShell()), and
            // PresetReviewSummary gates its Shell display on `execution !==
            // 'exec'` instead of relying on the stored value being cleared,
            // so there's nothing left to reset here.
            syncFormToURL();
          }}
          scrollToFirstError
        >
          {/* ----------------------------------------------------------------
              Step 1 — Basic Info
          ---------------------------------------------------------------- */}
          <BAICard
            id="preset-form-card-basic"
            title={t('adminDeploymentPreset.step.BasicInfo')}
            style={{ display: currentStepKey === 'basic' ? 'block' : 'none' }}
            showDivider
          >
            <BAIFormItem
              name="name"
              label={t('adminDeploymentPreset.Name')}
              rules={[
                {
                  required: true,
                  message: t('adminDeploymentPreset.NameRequired'),
                },
                {
                  pattern: /^\S+$/,
                  message: t(
                    'adminDeploymentPreset.NameCannotContainWhitespace',
                  ),
                },
              ]}
            >
              <BAITextInput
                aria-label={t('adminDeploymentPreset.Name')}
                placeholder={t('adminDeploymentPreset.NamePlaceholder')}
              />
            </BAIFormItem>
            <BAIFormItem
              name="description"
              label={t('adminDeploymentPreset.Description')}
            >
              <BAITextArea
                aria-label={t('adminDeploymentPreset.Description')}
                rows={2}
                placeholder={t('adminDeploymentPreset.DescriptionPlaceholder')}
              />
            </BAIFormItem>
            <BAIFormItem
              name="runtimeVariantId"
              label={t('adminDeploymentPreset.Runtime')}
              tooltip={t('adminDeploymentPreset.RuntimeTooltip')}
              rules={[
                {
                  required: true,
                  message: t('adminDeploymentPreset.RuntimeRequired'),
                },
              ]}
            >
              <BAISelect
                aria-label={t('adminDeploymentPreset.Runtime')}
                options={runtimeVariantOptions}
                placeholder={t('adminDeploymentPreset.SelectRuntimeVariant')}
              />
            </BAIFormItem>

            {/* Runtime parameters — appear once a (non-custom) runtime variant
                is selected, directly under the Runtime selector and before the
                Image field. Reuses the Add Revision modal's section so the
                preset can pre-seed runtime-variant preset values; values live
                in the section's own state and are read at submit time. */}
            <BAIFormItem dependencies={['runtimeVariantId']} noStyle>
              {(formArg) => {
                const { getFieldValue } =
                  formArg as FormInstance<AdminDeploymentPresetFormValue>;
                const variantId = getFieldValue('runtimeVariantId');
                const variant = runtimeVariants.find(
                  (rt) => rt.entityId === variantId,
                );
                const variantName = variant?.name;
                // Runtime-parameter presets apply only to variants that do NOT
                // read the vfolder config files. `readsVfolderConfigFiles`
                // (26.8.0+) is stripped on older managers → undefined; fall back
                // to the legacy `name === 'custom'` heuristic — NEVER `?? false`.
                const reads =
                  variant?.readsVfolderConfigFiles ?? variantName === 'custom';
                if (!variantName || reads) return null;
                return (
                  // Pull the section up under the Runtime selector (the
                  // selector's default Form.Item marginBottom leaves too large a
                  // gap) and restore a normal field gap before the Image field.
                  <div
                    style={{
                      // Bottom gap comes from the component itself.
                      marginTop: `calc(-1 * ${token('--spacing-4')})`,
                    }}
                  >
                    <Suspense fallback={<BAISkeleton />}>
                      <RuntimeParameterFormSection
                        runtimeVariant={variantName}
                        onTouchedKeysChange={(keys) => {
                          runtimeParamTouchedKeysRef.current = keys;
                          syncFormToURL();
                        }}
                        onGroupsLoaded={(groups) => {
                          runtimeParamGroupsRef.current = groups;
                          syncFormToURL();
                        }}
                        onCustomRowsChange={(rows) => {
                          runtimeCustomParamRowsRef.current = rows;
                          syncFormToURL();
                        }}
                        initialPresetValues={initialRuntimePresetValues}
                        initialCustomArgs={
                          initialCustomArgs &&
                          (!initialCustomArgs.envName ||
                            initialCustomArgs.envName ===
                              getExtraArgsEnvName(variantName))
                            ? initialCustomArgs.value
                            : undefined
                        }
                      />
                    </Suspense>
                  </div>
                );
              }}
            </BAIFormItem>

            {/* Service Configuration (port, command, shell) — shown only when
                the selected runtime variant reads vfolder config files
                (custom) AND the manager supports submitting it independently
                of Model Definition (manager 26.9.0+).
                Legacy managers require a real name/modelPath alongside any
                service data (`PresetModelConfigInput.name`/`modelPath` were
                required, non-empty strings pre-BA-7210) — showing this here
                would let a user "set" values that silently never get
                submitted unless Model Definition is also on. For legacy
                managers it's rendered nested inside the Model Definition
                card instead (below). Matches the revision modal's Collapse
                pattern (FR-3205). Reuses the `readsVfolderConfigFiles`
                already watched above instead of re-deriving it here. */}
            {readsVfolderConfigFiles && supportsNullableModelDefinition && (
              <div
                style={{
                  marginTop: `calc(-1 * ${token('--spacing-4')})`,
                  marginBottom: token('--spacing-6'),
                }}
              >
                {renderServiceConfigurationFormItems()}
              </div>
            )}

            {/* Health Check + Pre-Start Actions — regardless of runtime
                variant, but (like Service Configuration above) only
                independently of Model Definition on managers that can
                submit them without a real name/modelPath (26.9.0+). Legacy
                managers get these nested inside the Model Definition card
                instead (below). */}
            {supportsNullableModelDefinition &&
              renderHealthCheckAndPreStartActionsFormItems()}

            <BAIFormItem
              name="imageId"
              label={t('adminDeploymentPreset.Image')}
              rules={[{ required: true }]}
              style={{ marginTop: token('--spacing-5') }}
            >
              <ImageSelectField />
            </BAIFormItem>
          </BAICard>

          {/* ----------------------------------------------------------------
              Step 1 (cont.) — Resources card
          ---------------------------------------------------------------- */}
          <BAICard
            id="preset-form-card-resources"
            title={t('adminDeploymentPreset.step.Resources')}
            style={{
              display: currentStepKey === 'basic' ? 'block' : 'none',
              marginTop: token('--spacing-5'),
            }}
            showDivider
          >
            <BAIFormItem
              label={t('adminDeploymentPreset.ResourceSlots')}
              style={{ marginBottom: 0 }}
              required
            >
              <BAIFlex direction="column" gap="xs" align="stretch">
                <FixedResourceSlotField
                  slotName="cpu"
                  resourceSlotTypes={resourceSlotTypes}
                  required={mode === 'create'}
                />
                <FixedResourceSlotField
                  slotName="mem"
                  resourceSlotTypes={resourceSlotTypes}
                  required={mode === 'create'}
                />
                <Form.List name="resourceSlots">
                  {(fields, { add, remove }) => (
                    <>
                      {fields.map(({ key, name, ...rest }) => (
                        <ResourceSlotRow
                          key={key}
                          listItemName={name}
                          restField={rest}
                          resourceSlotTypes={resourceSlotTypes}
                          onRemove={() => remove(name)}
                        />
                      ))}
                      <BAIFormItem noStyle>
                        <BAIButton
                          type="dashed"
                          onClick={() => add()}
                          icon={<PlusIcon />}
                          block
                        >
                          {t('adminDeploymentPreset.AddResourceSlot')}
                        </BAIButton>
                      </BAIFormItem>
                    </>
                  )}
                </Form.List>
              </BAIFlex>
            </BAIFormItem>
            <BAIFormItem
              label={t('adminDeploymentPreset.ResourceOpts')}
              style={{ marginBottom: 0, marginTop: token('--spacing-5') }}
            >
              <Form.List name="resourceOpts">
                {(fields, { add, remove }) => (
                  <BAIDynamicList
                    items={fields}
                    addButton={{
                      onClick: () => add(),
                      label: t('adminDeploymentPreset.AddResourceOpt'),
                    }}
                    onRemove={(field) => remove(field.name)}
                    columns={[
                      {
                        key: 'name',
                        header: t('adminDeploymentPreset.Name'),
                        render: ({ key: _key, name, ...rest }, index) => (
                          <BAIFormItem
                            {...rest}
                            name={[name, 'name']}
                            style={{ marginBottom: 0 }}
                            rules={[
                              {
                                required: true,
                                message: t(
                                  'adminDeploymentPreset.ResourceOptNameRequired',
                                ),
                              },
                            ]}
                            validateTrigger={['onChange', 'onBlur']}
                          >
                            <BAITextInput
                              aria-label={`${t('adminDeploymentPreset.Name')} ${index + 1}`}
                              placeholder={t('general.Example', {
                                value: 'shmem',
                              })}
                            />
                          </BAIFormItem>
                        ),
                      },
                      {
                        key: 'value',
                        header: t('session.launcher.EnvironmentVariableValue'),
                        render: ({ key: _key, name, ...rest }, index) => (
                          <BAIFormItem
                            {...rest}
                            name={[name, 'value']}
                            style={{ marginBottom: 0 }}
                            rules={[
                              {
                                required: true,
                                message: t(
                                  'session.launcher.EnvironmentVariableValueRequired',
                                ),
                              },
                            ]}
                            validateTrigger={['onChange', 'onBlur']}
                          >
                            <BAITextInput
                              aria-label={`${t('session.launcher.EnvironmentVariableValue')} ${index + 1}`}
                              placeholder={t('general.Example', {
                                value: '64m',
                              })}
                            />
                          </BAIFormItem>
                        ),
                      },
                    ]}
                  />
                )}
              </Form.List>
            </BAIFormItem>
            {/* Top-aligned: bottom alignment would push Cluster Size down by
                the height of Cluster Mode's validation message. */}
            <BAIFlex
              gap="md"
              wrap="wrap"
              style={{
                alignItems: 'flex-start',
                marginTop: token('--spacing-5'),
              }}
            >
              <BAIFormItem
                name="clusterMode"
                label={t('adminDeploymentPreset.ClusterMode')}
                style={{ flex: 1, minWidth: 160 }}
                required
                rules={[
                  {
                    required: true,
                    message: t('adminDeploymentPreset.ClusterModeRequired'),
                  },
                  {
                    warningOnly: true,
                    validator: async (_rule, value: string) =>
                      value === 'MULTI_NODE'
                        ? Promise.reject(
                            t(
                              'adminDeploymentPreset.MultiNodeNotConfiguredWarning',
                            ),
                          )
                        : Promise.resolve(),
                  },
                ]}
              >
                <BAISelect
                  showSearch={false}
                  aria-label={t('adminDeploymentPreset.ClusterMode')}
                  placeholder={t('adminDeploymentPreset.SelectClusterMode')}
                  options={[
                    {
                      value: 'SINGLE_NODE',
                      label: t('adminDeploymentPreset.SingleNode'),
                    },
                    {
                      value: 'MULTI_NODE',
                      label: t('adminDeploymentPreset.MultiNode'),
                    },
                  ]}
                />
              </BAIFormItem>
              <BAIFormItem
                name="clusterSize"
                label={t('adminDeploymentPreset.ClusterSize')}
                style={{ flex: 1, minWidth: 120 }}
                required
                rules={[
                  {
                    required: true,
                    message: t('adminDeploymentPreset.ClusterSizeRequired'),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('adminDeploymentPreset.ClusterSize')}
                  min={1}
                  placeholder={t(
                    'adminDeploymentPreset.ClusterSizePlaceholder',
                  )}
                />
              </BAIFormItem>
            </BAIFlex>
          </BAICard>

          {/* ----------------------------------------------------------------
              Step 2 — Model & Execution
          ---------------------------------------------------------------- */}
          <BAICard
            id="preset-form-card-model"
            title={t('adminDeploymentPreset.step.ModelAndExecution')}
            style={{
              display: currentStepKey === 'model' ? 'block' : 'none',
            }}
            showDivider
          >
            <BAIFormItem
              name="startupCommand"
              label={t('adminDeploymentPreset.StartupCommand')}
              tooltip={t('adminDeploymentPreset.StartupCommandTooltip')}
              extra={
                <BAIFlex direction="column" align="start">
                  <span>{t('modelService.StartCommandHelperShell')}</span>
                  <span>{t('modelService.CommandJsonArgumentHelper')}</span>
                </BAIFlex>
              }
            >
              <BAITextArea
                aria-label={t('adminDeploymentPreset.StartupCommand')}
                rows={2}
                placeholder={t(
                  'adminDeploymentPreset.StartupCommandPlaceholder',
                )}
              />
            </BAIFormItem>
            <BAIFormItem
              name="bootstrapScript"
              label={t('adminDeploymentPreset.BootstrapScript')}
            >
              <BAITextArea
                aria-label={t('adminDeploymentPreset.BootstrapScript')}
                rows={3}
                placeholder={t(
                  'adminDeploymentPreset.BootstrapScriptPlaceholder',
                )}
              />
            </BAIFormItem>
            <BAIFormItem
              label={t('adminDeploymentPreset.EnvironmentVariables')}
              style={{ marginBottom: 0 }}
            >
              <EnvVarFormList name="environ" optionalEnvVars={commonEnvVars} />
            </BAIFormItem>
          </BAICard>

          {/* ----------------------------------------------------------------
              Step 2 (cont.) — Model Definition (its own card; single model)
          ---------------------------------------------------------------- */}
          <BAICard
            id="preset-form-card-model-definition"
            title={t('adminDeploymentPreset.ModelDefinition')}
            style={{
              display: currentStepKey === 'model' ? 'block' : 'none',
              marginTop: token('--spacing-5'),
              // `.ant-card` clips with overflow:hidden, which cuts the header
              // switch's focus glow. Allow it to render fully.
              overflow: 'visible',
            }}
            extra={
              <BAIFormItem
                name={['modelDefinition', 'enabled']}
                valuePropName="checked"
                noStyle
              >
                <BAISwitch
                  aria-label={t('adminDeploymentPreset.ModelDefinition')}
                />
              </BAIFormItem>
            }
            // When off, show only the header: hide the divider and zero-pad the
            // (still-mounted) body to avoid a toggle flicker. `title` overflow
            // stays visible so the switch's focus glow isn't clipped.
            showDivider={!!modelDefinitionEnabled}
            styles={{
              title: { overflow: 'visible' },
              ...(modelDefinitionEnabled ? {} : { body: { padding: 0 } }),
            }}
          >
            {modelDefinitionEnabled ? (
              <ModelConfigItem
                readsVfolderConfigFiles={readsVfolderConfigFiles}
              />
            ) : null}
          </BAICard>

          {/* ----------------------------------------------------------------
              Step 1 (cont.) — Deployment Defaults card (within basic step)
          ---------------------------------------------------------------- */}
          <BAICard
            id="preset-form-card-deployment"
            title={t('adminDeploymentPreset.step.Deployment')}
            style={{
              display: currentStepKey === 'basic' ? 'block' : 'none',
              marginTop: token('--spacing-5'),
            }}
            showDivider
          >
            <BAIFlex gap="md" wrap="wrap" style={{ alignItems: 'flex-start' }}>
              <BAIFormItem
                name="replicaCount"
                label={t('adminDeploymentPreset.Replicas')}
                tooltip={t('adminDeploymentPreset.ReplicasTooltip')}
                style={{ flex: 1, minWidth: 120 }}
                rules={[{ required: true }]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('adminDeploymentPreset.Replicas')}
                  min={1}
                  placeholder={t('adminDeploymentPreset.ReplicasPlaceholder')}
                />
              </BAIFormItem>
              <BAIFormItem
                name="revisionHistoryLimit"
                label={t('adminDeploymentPreset.RevisionHistoryLimit')}
                tooltip={t('adminDeploymentPreset.RevisionHistoryLimitTooltip')}
                style={{ flex: 1, minWidth: 120 }}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('adminDeploymentPreset.RevisionHistoryLimit')}
                  min={1}
                  placeholder={t(
                    'adminDeploymentPreset.RevisionHistoryLimitPlaceholder',
                  )}
                />
              </BAIFormItem>
            </BAIFlex>
            <BAIFormItem
              name="openToPublic"
              valuePropName="checked"
              tooltip={t('adminDeploymentPreset.OpenToPublicTooltip')}
            >
              <BAICheckboxInput>
                {t('adminDeploymentPreset.OpenToPublic')}
              </BAICheckboxInput>
            </BAIFormItem>
          </BAICard>

          {/* ----------------------------------------------------------------
              Step 3 — Review
          ---------------------------------------------------------------- */}
          {currentStepKey === 'review' && (
            <BAIFormItem noStyle shouldUpdate>
              {() => (
                <Suspense fallback={<BAISkeleton />}>
                  <PresetReviewSummary
                    form={form}
                    onGoToStep={goToStep}
                    runtimeVariants={runtimeVariants}
                    errorFieldNames={errorFieldNames}
                    runtimeParamRows={getRuntimeParamReviewRows()}
                  />
                </Suspense>
              )}
            </BAIFormItem>
          )}

          {/* ----------------------------------------------------------------
              Footer navigation — mirrors DeploymentLauncherPageContent.
              No Cancel; Previous / Next + SkipToReview / Submit.
          ---------------------------------------------------------------- */}
          <BAIFlex
            direction="row"
            justify="end"
            gap="sm"
            style={{ marginTop: token('--spacing-5') }}
            data-test-id="deployment-preset-step-navigation"
          >
            {!isFirstStep && (
              <Button
                variant="secondary"
                icon={<ChevronLeft size="1em" />}
                label={t('button.Previous')}
                onClick={() => goToStep(currentStepIndex - 1)}
              />
            )}
            {isLastStep ? (
              onSubmit && (
                <BAIButton
                  type="primary"
                  loading={isSubmitting}
                  disabled={reviewHasError}
                  action={onSubmit}
                >
                  {mode === 'edit' ? t('button.Save') : t('button.Create')}
                </BAIButton>
              )
            ) : (
              <>
                {/* PILOT-DECISION: antd `type="primary" ghost` (outlined
                    primary) has no Astryx variant; `variant="primary"` is the
                    nearest expression — Next is the main action on non-final
                    steps, so solid primary reads correctly. */}
                <Button
                  variant="primary"
                  label={t('button.Next')}
                  endContent={<ChevronRight size="1em" />}
                  onClick={() => goToStep(currentStepIndex + 1)}
                />
                <Button
                  variant="secondary"
                  label={t('adminDeploymentPreset.nav.SkipToReview')}
                  endContent={<ChevronsRight size="1em" />}
                  onClick={() => goToStep(STEP_KEYS.length - 1)}
                />
              </>
            )}
          </BAIFlex>
        </Form>
      </BAIFlex>

      {/* Right-side vertical Steps panel — mirrors DeploymentLauncherPageContent.
          Hidden below lg so the form gets the full viewport width on small screens. */}
      {screens.lg && (
        <BAIFlex style={{ position: 'sticky', top: 20 }}>
          {/* Only completed and current steps are clickable; forward jumps go
              through the Next / Skip-to-Review buttons. */}
          <Stepper
            activeStep={currentStepIndex}
            orientation="vertical"
            density="compact"
            // FR-3596: on-track puts each indicator on the connector line.
            // Keep in sync with the Session Launcher rail this one mirrors.
            indicatorPosition="on-track"
            onStepClick={(nextIndex) => goToStep(nextIndex)}
          >
            {stepTitles.map((title, idx) => (
              <Step
                key={title}
                step={idx}
                // Only `auto` draws the error glyph on a step not yet reached.
                indicator={stepErrors[idx] ? 'auto' : 'number'}
                label={title}
                status={stepErrors[idx] ? 'error' : undefined}
              />
            ))}
          </Stepper>
        </BAIFlex>
      )}

      {currentStepKey === 'review' && (
        <PresetValidationTour
          open={validationTourOpen}
          onClose={() => setValidationTourOpen(false)}
        />
      )}
    </BAIFlex>
  );
};

export default AdminDeploymentPresetSettingPageContent;
