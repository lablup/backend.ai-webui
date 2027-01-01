/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  Form,
  type NamePath,
  type Store,
  useFormValidateMessages,
} from '../../form-engine';
import { isUnifiedAcceleratorSlot } from '../../helper/unifiedAcceleratorSlot';
import {
  useResourceSlots,
  useResourceSlotsDetails,
} from '../../hooks/backendai';
import { useCurrentResourcePolicyLazyLoadQuery } from '../../hooks/hooksUsingRelay';
import {
  MergedResourceLimits,
  ResourcePreset,
  useResourceLimitAndRemaining,
} from '../../hooks/useResourceLimitAndRemaining';
import {
  useResourceGroupIdByName,
  useSessionResourcePresets,
} from '../../hooks/useSessionResourcePresets';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import type { Image, ImageEnvironmentFormInput } from '../../types/image';
import { ProjectContext } from '../../types/projectContext';
import type { ResourceAllocationFormValue } from '../../types/resourceAllocation';
import AgentSelect from '../AgentSelect';
import InputNumberWithSlider from '../InputNumberWithSlider';
import ResourcePresetSelect, {
  toSessionResourcePreset,
  getPresetUnavailableReason,
  presetUnavailableReasonText,
  getUnavailableSlotNames,
} from '../ResourcePresetSelect';
import ProjectResourceGroupNameSelect from './ProjectResourceGroupNameSelect';
import SharedMemoryFormItems from './SharedMemoryFormItems';
import {
  AllocationMode,
  applyRule,
  getImageAcceleratorLimits,
  getSupportedAcceleratorTypes,
  acceleratorTypeErrorTarget,
  NON_ACCELERATOR_SLOTS,
  RuleContext,
  RuleEvent,
} from './resourceAllocationRules';
import { Banner } from '@lablup/ui-common/Banner';
// FRONTIER (ticket 17): the launcher's form-visual core. The Form ENGINE and
// `Form.Item` are self-hosted since ticket 34 (live again since ticket 35),
// and every control and every piece of chrome below is Astryx now.
import { Card } from '@lablup/ui-common/Card';
import { IconButton } from '@lablup/ui-common/IconButton';
import { VStack } from '@lablup/ui-common/Stack';
import { useTheme } from '@lablup/ui-common/theme';
import { spacingVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import {
  BAIDynamicUnitInputNumberWithSlider,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISegmentedControlItem,
  BAISelect,
  useUpdatableState,
  BAISegmentedControl,
  formatNumber,
  formatNumberWithUnit,
  compareNumberWithUnits,
  convertToBinaryUnit,
  isBytesResourceSlot,
  toResourceSlotAmount,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCw } from 'lucide-react';
import React, {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useTransition,
} from 'react';
import { Trans, useTranslation } from 'react-i18next';

export {
  getAutomaticShmem,
  pickChangedResourceValues,
} from './resourceAllocationRules';
export const isMinOversMaxValue = (min: number, max: number) => {
  return min >= max;
};

export type MergedResourceAllocationFormValue = ResourceAllocationFormValue &
  ImageEnvironmentFormInput;

interface ResourceAllocationFormItemsProps {
  /**
   * The project that scopes every project-dependent piece of this form
   * fragment: the resource groups of the project, the
   * resource-group select, and the resource limit / remaining / preset
   * lookups. Required and non-null per ADR-0001 (form-fragment tier,
   * FR-3411): this fragment never reads the ambient current project and
   * never embeds a project selector — the parent owns any selector and
   * passes the chosen/derived project down.
   */
  project: ProjectContext;
  enableAgentSelect?: boolean;
  enableResourcePresets?: boolean;
  showRemainingWarning?: boolean;
  hideClusterFormItems?: boolean;
  /**
   * Opt-in: when the form field has no value, auto-select the project's
   * "default" resource group (or the first available one). Forwarded to
   * `ProjectResourceGroupNameSelect`'s `autoSelectDefault` prop. Off by
   * default to preserve existing behavior for shared callers like
   * `SessionLauncherPage` / `ServiceLauncherPageContent` that pre-fill
   * the form themselves.
   */
  autoSelectFirstResourceGroup?: boolean;
  /**
   * Hide the resource group selector while still mounting the underlying
   * `ProjectResourceGroupNameSelect` (so `autoSelectFirstResourceGroup` and
   * any external `form.setFieldValue('resourceGroup', ...)` still flow
   * through). Used by the deployment-revision flow where the resource
   * group is sourced from the parent deployment rather than chosen here.
   */
  hideResourceGroupFormItem?: boolean;
  /**
   * Caller rules on the accelerator quantity. In preset-only mode the
   * accelerator item is hidden, so they report on the Resource Presets item
   * instead (ADR 0016).
   */
  extraAcceleratorRules?: Array<{
    warningOnly?: boolean;
    validator: (rule: unknown, value: number) => Promise<void>;
  }>;
  /**
   * Extra `dependencies` for the item that reports `extraAcceleratorRules`:
   * the exact paths of outside fields those rules read, so they re-validate
   * when one changes.
   */
  extraAcceleratorDependencies?: ReadonlyArray<NamePath>;
  /** Keep a prefilled `allocationPreset: 'custom'` and its values in preset-only mode (a cloned revision). */
  keepRestoredAllocation?: boolean;
}

// FR-3531: hug the content instead of stretching to the parent's width.
const clusterModeSegmentedStyles = stylex.create({
  control: { alignSelf: 'flex-start' },
  label: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacingVars['--spacing-1'],
  },
});

/**
 * Cluster-mode segmented control, local because each option carries a help
 * tooltip.
 */
const ClusterModeSegmented: React.FC<{
  label: string;
  onValueChange: () => void;
  items: Array<{ value: string; label: string; tooltip: React.ReactNode }>;
  /** Injected by `Form.Item`. */
  value?: string;
  /** Injected by `Form.Item`. */
  onChange?: (value: string) => void;
}> = ({ label, onValueChange, items, value, onChange }) => {
  'use memo';
  return (
    <BAISegmentedControl
      aria-label={label}
      value={value ?? items[0]?.value ?? ''}
      xstyle={clusterModeSegmentedStyles.control}
      onChange={(next) => {
        onChange?.(next);
        onValueChange();
      }}
    >
      {items.map((item) => (
        // FR-3531: the help affordance is a small view that trails the label,
        // not a leading `icon` — Astryx renders the `icon` slot first.
        <BAISegmentedControlItem
          key={item.value}
          value={item.value}
          label={
            <span {...stylex.props(clusterModeSegmentedStyles.label)}>
              {item.label}
              <BAIQuestionIconWithTooltip
                title={item.tooltip}
                focusable={false}
              />
            </span>
          }
        />
      ))}
    </BAISegmentedControl>
  );
};

const ResourceAllocationFormItems: React.FC<
  ResourceAllocationFormItemsProps
> = ({
  project,
  enableAgentSelect = false,
  enableResourcePresets,
  showRemainingWarning = false,
  hideClusterFormItems = false,
  autoSelectFirstResourceGroup = false,
  hideResourceGroupFormItem = false,
  extraAcceleratorRules,
  extraAcceleratorDependencies,
  keepRestoredAllocation = false,
}) => {
  const form = Form.useFormInstance<MergedResourceAllocationFormValue>();
  const { t } = useTranslation();
  const { token } = useTheme();

  const loginConfig = useEffectiveLoginConfig();

  const [{ resourcePolicy }] = useCurrentResourcePolicyLazyLoadQuery();

  const [agentFetchKey, updateAgentFetchKey] = useUpdatableState('first');
  const [isPendingAgentList, startAgentListTransition] = useTransition();

  const currentResourceGroupInForm =
    Form.useWatch(['resourceGroup'], {
      form,
      preserve: true,
    }) || form.getFieldValue('resourceGroup');

  const currentImage = Form.useWatch(['environments', 'image'], {
    form,
    preserve: true,
  });
  const currentAllocationPreset = Form.useWatch(['allocationPreset'], {
    form,
    preserve: true,
  });
  const currentEnvironmentManual = Form.useWatch(['environments', 'manual'], {
    form,
    preserve: true,
  });

  // The preset check suspends per resource group; deferring the group keeps the
  // launcher on screen while a group's first check loads, not a page fallback.
  const deferredResourceGroup = useDeferredValue(currentResourceGroupInForm);
  const [{ currentImageMinM, remaining, resourceLimits }] =
    useResourceLimitAndRemaining({
      currentProjectId: project.id,
      currentResourceGroup: deferredResourceGroup || undefined, // global currentResourceGroup can be null
      currentImage: currentImage,
      usableOnly: !hideResourceGroupFormItem,
    });
  // Shares its request with `ResourcePresetSelect`, which reads the same query.
  const sessionPresets = useSessionResourcePresets({
    projectId: project.id,
    resourceGroupName: deferredResourceGroup,
    usableOnly: !hideResourceGroupFormItem,
    skip: !deferredResourceGroup,
  }).map(toSessionResourcePreset);
  // Shares its request with `useSessionResourcePresets`.
  const deferredResourceGroupId = useResourceGroupIdByName({
    projectId: project.id,
    resourceGroupName: deferredResourceGroup,
    usableOnly: !hideResourceGroupFormItem,
  });

  const [resourceSlots] = useResourceSlots();
  const validateMessages = useFormValidateMessages();

  const { mergedResourceSlots, resourceSlotsInRG } = useResourceSlotsDetails(
    currentResourceGroupInForm || undefined,
  );

  // When undefined, it means that the resourceSlots are not loaded yet.
  const slotNamesInRG = resourceSlotsInRG
    ? _.keys(resourceSlotsInRG)
    : undefined;
  const acceleratorSlotsInRG = resourceSlotsInRG
    ? _.omitBy(resourceSlotsInRG, (_value, key) =>
        NON_ACCELERATOR_SLOTS.includes(key),
      )
    : undefined;
  const isManualImage = !_.isEmpty(currentEnvironmentManual);
  const currentResourceValue = Form.useWatch(['resource'], {
    form,
    preserve: true,
  });

  // `resourceLimits` is rebuilt on every render, so key the array by its
  // contents; a fresh identity would re-run the data effect each render.
  const allocatablePresetIdsKey = JSON.stringify(
    getAllocatablePresetIds(
      sessionPresets,
      resourceLimits,
      currentImage,
      slotNamesInRG,
      mergedResourceSlots,
    ),
  );
  const allocatablePresetIds: string[] = JSON.parse(allocatablePresetIdsKey);

  const mode: AllocationMode = loginConfig.allowCustomResourceAllocation
    ? 'free'
    : 'preset-only';
  // Same item choice as `acceleratorTypeErrorTarget` (ADR 0016).
  const extraAcceleratorRulesTarget =
    mode === 'free' || !enableResourcePresets ? 'accelerator' : 'preset';
  const ruleContext: RuleContext = {
    mode,
    enableResourcePresets: !!enableResourcePresets,
    image: currentImage,
    manualImage: isManualImage,
    slotsInRG: slotNamesInRG,
    acceleratorSlotsInRG: _.keys(acceleratorSlotsInRG),
    slots: mergedResourceSlots,
    // Unknown, not none, while the group to be auto-selected is not settled.
    presets:
      autoSelectFirstResourceGroup && !deferredResourceGroupId
        ? undefined
        : sessionPresets,
    allocatablePresetIds,
    resourceLimits,
    imageMinMem: currentImageMinM,
    keepRestoredAllocation,
  };
  // When undefined, it means that the image is not determined yet.
  const currentImageAcceleratorLimits = getImageAcceleratorLimits(currentImage);
  const supportedAcceleratorTypesInRGByImage =
    getSupportedAcceleratorTypes(ruleContext);

  // Writes what a rule decides and says whether anything was written.
  const runRule = (
    event: RuleEvent,
    values = form.getFieldsValue(true),
  ): boolean => {
    const patch = applyRule(values, event, ruleContext);
    if (_.isEmpty(patch)) return false;
    // `allocationPreset: null` clears the select; the form type only knows `string | undefined`.
    form.setFieldsValue(patch as Store);
    return true;
  };
  const validateResource = () => {
    form
      .validateFields(['resource'], {
        recursive: true,
      })
      .catch(() => {});
  };

  // Keyed by content: the query data is re-fetched per resource group.
  const slotNamesInRGKey = JSON.stringify(slotNamesInRG ?? null);
  const presetsKey = JSON.stringify(sessionPresets);
  // Values written past the rules (a template restore) still get the
  // invariants; the settled patch is empty, so the effect's own write stops it.
  const resourceKey = JSON.stringify(currentResourceValue ?? null);
  const syncWithData = useEffectEvent(() => {
    if (runRule({ type: 'data.changed' })) validateResource();
    // A group or image change can invalidate the preset or the accelerator type
    // without writing anything, and `dependencies` see only form fields.
    const names: NamePath[] = [];
    const label = form.getFieldValue('allocationPreset');
    // In preset-only mode the type item is hidden; with a preset item its
    // error goes there instead (`acceleratorTypeErrorTarget`).
    if (mode === 'free' || !enableResourcePresets) {
      names.push(['resource', 'acceleratorType']);
    }
    // A restored accelerator shows the caller's warning on load, not on first edit.
    if (
      !_.isEmpty(extraAcceleratorRules) &&
      extraAcceleratorRulesTarget === 'accelerator' &&
      Number(form.getFieldValue(['resource', 'accelerator'])) > 0
    ) {
      names.push(['resource', 'accelerator']);
    }
    if (label) names.push('allocationPreset');
    if (names.length > 0) form.validateFields(names).catch(() => {});
  });
  // The preset validator's data follows the deferred group; re-validate once it lands.
  useEffect(() => {
    syncWithData();
  }, [
    currentImage,
    isManualImage,
    deferredResourceGroup,
    slotNamesInRGKey,
    presetsKey,
    allocatablePresetIdsKey,
    currentAllocationPreset,
    resourceKey,
    enableResourcePresets,
    mode,
  ]);

  return (
    <>
      <Form.Item
        name="resourceGroup"
        label={t('session.ResourceGroup')}
        hidden={hideResourceGroupFormItem}
        rules={[
          {
            required: true,
          },
        ]}
      >
        <ProjectResourceGroupNameSelect
          projectId={project.id}
          autoSelectDefault={autoSelectFirstResourceGroup}
          // A hidden group is the deployment's own: it must not be cleared.
          usableOnly={!hideResourceGroupFormItem}
        />
      </Form.Item>

      {enableResourcePresets ? (
        <Form.Item
          label={t('resourcePreset.ResourcePresets')}
          name="allocationPreset"
          style={{ marginBottom: token('--spacing-2') }}
          dependencies={
            extraAcceleratorRulesTarget === 'preset'
              ? [...(extraAcceleratorDependencies ?? [])]
              : undefined
          }
          rules={[
            {
              required: true,
            },
            ({ getFieldValue }) => ({
              // A group or image change keeps the chosen preset and reports why
              // it no longer fits, never re-picks (#10628); the data effect re-runs this.
              validator: async (_rule, value: string) => {
                const preset = _.find(
                  sessionPresets,
                  (preset) => preset?.id === value,
                );
                if (!preset) {
                  // Values that are not a preset's, in preset-only mode: the
                  // type item is hidden, so its D3 error shows here instead.
                  const type = getFieldValue(['resource', 'acceleratorType']);
                  if (
                    acceleratorTypeErrorTarget(
                      type,
                      value,
                      ruleContext,
                      supportedAcceleratorTypesInRGByImage,
                    ) === 'preset'
                  ) {
                    return Promise.reject(
                      t('session.launcher.AcceleratorTypeNotSupportedByImage', {
                        type:
                          mergedResourceSlots?.[type]?.human_readable_name ||
                          type,
                      }),
                    );
                  }
                  return;
                }
                const reason = getPresetUnavailableReason(
                  {
                    ...preset,
                    scaling_group_name: preset.resource_group_name,
                    resource_slots: preset.resource_slots,
                  },
                  {
                    resourceGroup: getFieldValue('resourceGroup'),
                    slotsInRG: slotNamesInRG,
                    allocatablePresetIds,
                  },
                );
                const message = presetUnavailableReasonText(
                  reason,
                  t,
                  (key) =>
                    mergedResourceSlots?.[key]?.human_readable_name ?? key,
                  preset.name ?? undefined,
                );
                if (message) return Promise.reject(message);
              },
            }),
            // The CPU item is hidden in preset-only mode, so its minimum error shows here.
            ({ getFieldValue }) => ({
              validator: async (_rule, value: string) => {
                const cpu = getFieldValue(['resource', 'cpu']);
                const min = resourceLimits.cpu?.min;
                if (
                  mode === 'free' ||
                  !value ||
                  value === 'auto-select' ||
                  !_.isNumber(cpu) ||
                  !_.isNumber(min) ||
                  cpu >= min
                ) {
                  return;
                }
                // `_.result` reads a template given as a function too.
                return Promise.reject(
                  _.result<string>(validateMessages.number, 'min')
                    .replace(
                      '${label}',
                      mergedResourceSlots?.cpu?.human_readable_name || 'CPU',
                    )
                    .replace('${min}', String(min)),
                );
              },
            }),
            ...(extraAcceleratorRulesTarget === 'preset'
              ? _.map(extraAcceleratorRules, (rule) => ({
                  warningOnly: rule.warningOnly,
                  validator: (validatorRule: unknown) =>
                    rule.validator(
                      validatorRule,
                      form.getFieldValue(['resource', 'accelerator']),
                    ),
                }))
              : []),
          ]}
        >
          <ResourcePresetSelect
            usableOnly={!hideResourceGroupFormItem}
            showCustom={loginConfig.allowCustomResourceAllocation}
            showMinimumRequired={loginConfig.allowCustomResourceAllocation}
            onChange={(value) => {
              runRule({ type: 'user.selectPreset', id: value });
              if (value !== 'custom') validateResource();
            }}
            projectId={project.id}
            allocatablePresetIds={allocatablePresetIds}
            // Deferred, as for `sessionPresets`: one request, and no page fallback on a group change.
            resourceGroup={deferredResourceGroup || undefined}
            availableSlotNames={
              resourceSlotsInRG ? _.keys(resourceSlotsInRG) : undefined
            }
          />
        </Form.Item>
      ) : null}
      {/* MAPPING §5.1: antd `Card` -> Astryx `Card`, a bare container. This
          call site passes no `title`/`extra`/`tabList`, so nothing needs
          composing around it — only the bottom margin, which stays. */}
      {resourceSlotsInRG && _.isEmpty(resourceSlotsInRG) && (
        <BAIFlex
          direction="column"
          align="stretch"
          style={{ marginBottom: token('--spacing-4') }}
        >
          <Banner
            role="alert"
            status="warning"
            title={t('resourcePreset.NoResourceSlotsAvailable')}
          />
        </BAIFlex>
      )}
      <Card style={{ marginBottom: token('--spacing-4') }}>
        <Form.Item
          shouldUpdate={(prev, cur) =>
            prev.allocationPreset !== cur.allocationPreset
          }
          noStyle
        >
          {() => {
            return (
              // getFieldValue('allocationPreset') === 'custom' && (
              <>
                {resourceSlotsInRG?.cpu && (
                  <Form.Item
                    name={['resource', 'cpu']}
                    hidden={!loginConfig.allowCustomResourceAllocation}
                    // initialValue={0}
                    label={
                      mergedResourceSlots?.cpu?.human_readable_name || 'CPU'
                    }
                    tooltip={{
                      placement: 'right',
                      title: <Trans i18nKey={'session.launcher.DescCPU'} />,
                    }}
                    required
                    rules={[
                      {
                        required: true,
                      },
                      {
                        type: 'number',
                        min: resourceLimits.cpu?.min,
                        // TODO: set message
                      },
                      {
                        type: 'number',
                        max: resourceLimits.cpu?.max,
                        // The default message prints the limit unrounded.
                        message: t('general.MaxValueNotification', {
                          name:
                            mergedResourceSlots?.cpu?.human_readable_name ||
                            'CPU',
                          max: formatNumber(resourceLimits.cpu?.max ?? '', {
                            rounding: 'floor',
                          }),
                        }),
                      },
                      {
                        warningOnly: true,
                        validator: async (_rule, value: number) => {
                          if (
                            _.isNumber(resourceLimits.cpu?.min) &&
                            _.isNumber(resourceLimits.cpu?.max) &&
                            // A cap equal to the minimum can still run.
                            resourceLimits.cpu.min > resourceLimits.cpu.max
                          ) {
                            return Promise.reject(
                              t(
                                'session.launcher.InsufficientAllocationOfResourcesWarning',
                              ),
                            );
                          }
                          if (showRemainingWarning) {
                            if (
                              _.isNumber(remaining.cpu) &&
                              value > remaining.cpu
                            ) {
                              return Promise.reject(
                                t(
                                  'session.launcher.EnqueueComputeSessionWarning',
                                ),
                              );
                            }
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumberWithSlider
                      inputNumberProps={{
                        suffix:
                          mergedResourceSlots?.cpu?.display_unit ||
                          t('session.launcher.Core'),
                      }}
                      inputContainerMinWidth={190}
                      sliderProps={{
                        marks: {
                          // remaining mark code should be located before max mark code to prevent overlapping when it is same value
                          ...(remaining.cpu && showRemainingWarning
                            ? {
                                [remaining.cpu]: null,
                              }
                            : {}),
                          ...(resourceLimits.cpu?.min
                            ? {
                                [resourceLimits.cpu?.min]: formatNumber(
                                  resourceLimits.cpu.min,
                                  { rounding: 'ceil' },
                                ),
                              }
                            : {}),
                          ...(resourceLimits.cpu?.max
                            ? {
                                [resourceLimits.cpu?.max]: formatNumber(
                                  resourceLimits.cpu.max,
                                  { rounding: 'floor' },
                                ),
                              }
                            : {}),
                        },
                        tooltip: {
                          formatter: (value = 0) => formatNumber(value),
                        },
                      }}
                      min={resourceLimits.cpu?.min}
                      max={resourceLimits.cpu?.max}
                      step={1}
                      onChange={(value) => {
                        runRule({
                          type: 'user.setResource',
                          field: 'cpu',
                          value,
                        });
                      }}
                    />
                  </Form.Item>
                )}
                {resourceSlotsInRG?.mem && (
                  <Form.Item
                    label={t('session.launcher.Memory')}
                    tooltip={{
                      placement: 'right',
                      props: {
                        onClick: (e: any) => e.preventDefault(),
                      },
                      title: (
                        <BAIFlex
                          direction="column"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Trans i18nKey={'session.launcher.DescMemory'} />
                        </BAIFlex>
                      ),
                    }}
                    required
                  >
                    <Form.Item
                      noStyle
                      shouldUpdate={(prev, next) =>
                        prev.resource?.shmem !== next.resource?.shmem
                      }
                      hidden={!loginConfig.allowCustomResourceAllocation}
                    >
                      {() => {
                        return (
                          <Form.Item
                            name={['resource', 'mem']}
                            noStyle
                            // A noStyle item has no label, so default messages would name the path ("resource,mem").
                            messageVariables={{
                              label: t('session.launcher.Memory'),
                            }}
                            rules={[
                              {
                                required: true,
                                message: t('general.ValueRequired', {
                                  name: t('session.launcher.Memory'),
                                }),
                              },
                              {
                                validator: async (_rule, value: string) => {
                                  if (
                                    _.isString(value) &&
                                    resourceLimits.mem?.max &&
                                    compareNumberWithUnits(
                                      value || '0g',
                                      resourceLimits.mem?.max,
                                    ) > 0
                                  ) {
                                    return Promise.reject(
                                      t('general.MaxValueNotification', {
                                        name: t('session.launcher.Memory'),
                                        max:
                                          _.toUpper(
                                            formatNumberWithUnit(
                                              resourceLimits.mem?.max || '0g',
                                              { rounding: 'floor' },
                                            ),
                                          ) + 'iB',
                                      }),
                                      // t('session.launcher.MinMemory', {
                                      //   size: _.toUpper(
                                      //     resourceLimits.mem?.min || '0g',
                                      //   ),
                                      // }),
                                    );
                                  } else {
                                    return Promise.resolve();
                                  }
                                },
                              },
                              {
                                // TODO: min of mem should be shmem + image's mem limit??
                                validator: async (_rule, value: string) => {
                                  // const memMinPlusShmem =
                                  //   addNumberWithUnits(
                                  //     resourceLimits.mem?.min,
                                  //     form.getFieldValue(['resource', 'shmem']),
                                  //   ) || '0b';

                                  if (
                                    !_.isEmpty(value) &&
                                    resourceLimits.mem?.min &&
                                    compareNumberWithUnits(
                                      value || '0g',
                                      resourceLimits.mem?.min || '0g',
                                    ) < 0
                                  ) {
                                    return Promise.reject(
                                      t('session.launcher.MinMemory', {
                                        size: _.toUpper(
                                          formatNumberWithUnit(
                                            resourceLimits.mem?.min || '0g',
                                            { rounding: 'ceil' },
                                          ),
                                        ),
                                      }),
                                    );
                                  } else {
                                    return Promise.resolve();
                                  }
                                },
                              },
                              {
                                warningOnly: true,
                                validator: async (_rule, value: string) => {
                                  if (
                                    compareNumberWithUnits(
                                      resourceLimits.mem?.min as string,
                                      resourceLimits.mem?.max as string,
                                    ) > 0
                                  ) {
                                    return Promise.reject(
                                      t(
                                        'session.launcher.InsufficientAllocationOfResourcesWarning',
                                      ),
                                    );
                                  }
                                  // Show remaining warning only when remaining.mem is a valid number
                                  if (
                                    showRemainingWarning &&
                                    _.isNumber(remaining.mem) &&
                                    !_.isNaN(remaining.mem)
                                  ) {
                                    if (
                                      !_.isElement(value) &&
                                      resourceLimits.mem &&
                                      compareNumberWithUnits(
                                        value || '0g',
                                        remaining.mem,
                                      ) > 0
                                    ) {
                                      return Promise.reject(
                                        t(
                                          'session.launcher.EnqueueComputeSessionWarning',
                                        ),
                                      );
                                    }
                                  }
                                  return Promise.resolve();
                                },
                              },
                            ]}
                          >
                            <BAIDynamicUnitInputNumberWithSlider
                              defaultUnit="g"
                              max={resourceLimits.mem?.max}
                              min={resourceLimits.mem?.min}
                              extraMarks={{
                                ...(remaining.mem && showRemainingWarning
                                  ? {
                                      //@ts-ignore
                                      [convertToBinaryUnit(
                                        remaining.mem,
                                        'g',
                                        3,
                                      )?.numberFixed]: null,
                                    }
                                  : {}),
                              }}
                              onChange={(M_plus_S) => {
                                runRule({
                                  type: 'user.setResource',
                                  field: 'mem',
                                  value: M_plus_S,
                                });
                              }}
                            />
                          </Form.Item>
                        );
                      }}
                    </Form.Item>
                    <SharedMemoryFormItems
                      min={resourceLimits.shmem?.min}
                      max={resourceLimits.shmem?.max}
                      onChangeResourceShmem={(value) => {
                        runRule({
                          type: 'user.setResource',
                          field: 'shmem',
                          value,
                        });
                      }}
                      onChangeAutomaticShmem={(checked) => {
                        runRule({ type: 'user.toggleAutoShmem', on: checked });
                      }}
                    />
                  </Form.Item>
                )}

                <Form.Item
                  noStyle
                  shouldUpdate={(prev, next) => {
                    return (
                      prev.resource?.acceleratorType !==
                        next.resource?.acceleratorType ||
                      // ref: https://github.com/lablup/backend.ai-webui/issues/868
                      // change gpu step to 1 when cluster_size > 1
                      prev.cluster_size !== next.cluster_size
                    );
                  }}
                  hidden={!loginConfig.allowCustomResourceAllocation}
                >
                  {({ getFieldValue }) => {
                    const currentAcceleratorType = getFieldValue([
                      'resource',
                      'acceleratorType',
                    ]);

                    // Determine the accelerator step size based on the type and cluster settings
                    const isSharesType = _.endsWith(
                      currentAcceleratorType,
                      'shares',
                    );

                    const isUniqueType =
                      resourceSlots[
                        currentAcceleratorType as keyof typeof resourceSlots
                      ] === 'unique';

                    const isUnifiedType = isUnifiedAcceleratorSlot(
                      currentAcceleratorType,
                    );

                    // For unified slots, surface the device's own description
                    // (from resource-slot metadata) instead of a generic note.
                    const unifiedAcceleratorDescription = isUnifiedType
                      ? mergedResourceSlots?.[currentAcceleratorType]
                          ?.description
                      : undefined;

                    const isSingleCluster =
                      form.getFieldValue('cluster_size') < 2;
                    // The resource group has no accelerator quantum size in v2.
                    let currentAcceleratorStep;
                    if (
                      currentAcceleratorType &&
                      isBytesResourceSlot(
                        currentAcceleratorType,
                        mergedResourceSlots,
                      )
                    ) {
                      // GiB of memory: any amount, and no step to round it to.
                      currentAcceleratorStep = undefined;
                    } else if (isSharesType && isSingleCluster) {
                      // For single cluster with shares type, use a step of 0.1
                      currentAcceleratorStep = 0.1;
                    } else {
                      // For non-shares accelerators, always use step of 1
                      currentAcceleratorStep = 1;
                    }

                    // Calculates the adjusted remaining value for a specific accelerator type,
                    // aligned to the accelerator's step size.
                    const remainingAccelerator =
                      remaining.accelerators[currentAcceleratorType];
                    const adjustedRemainingMarkValue =
                      _.isNumber(remainingAccelerator) && currentAcceleratorStep
                        ? Math.floor(
                            remainingAccelerator / currentAcceleratorStep,
                          ) * currentAcceleratorStep
                        : remainingAccelerator;

                    const maxAccelerator = isUniqueType
                      ? 1
                      : resourceLimits.accelerators[currentAcceleratorType]
                          ?.max;

                    return (
                      <Form.Item
                        name={['resource', 'accelerator']}
                        label={t(`session.launcher.AIAccelerator`)}
                        tooltip={{
                          placement: 'right',
                          title: (
                            <Trans
                              i18nKey={'session.launcher.DescAIAccelerator'}
                            />
                          ),
                        }}
                        extra={
                          unifiedAcceleratorDescription
                            ? t(
                                'session.launcher.UnifiedAcceleratorMemoryNote',
                                {
                                  description: unifiedAcceleratorDescription,
                                },
                              )
                            : undefined
                        }
                        dependencies={[
                          ['resource', 'acceleratorType'],
                          'cluster_size',
                          ['resource', 'mem'],
                          ...(extraAcceleratorDependencies ?? []),
                        ]}
                        // Unified-memory slots clear the accelerator field
                        // (it stays empty, not mirrored) and disable direct
                        // edits, so none of the discrete accelerator
                        // constraints (required, min/max, step,
                        // remaining/unique warnings, caller-provided rules)
                        // apply. Skip all validation in that mode.
                        rules={
                          isUnifiedType
                            ? []
                            : [
                                {
                                  required:
                                    currentImageAcceleratorLimits &&
                                    currentImageAcceleratorLimits.length > 0,
                                },
                                {
                                  type: 'number',
                                  min:
                                    resourceLimits.accelerators[
                                      currentAcceleratorType
                                    ]?.min || 0,
                                },
                                {
                                  type: 'number',
                                  // Unique type should only allow 0 or 1
                                  max: maxAccelerator,
                                  // The default message prints the limit unrounded.
                                  message: t('general.MaxValueNotification', {
                                    name: t('session.launcher.AIAccelerator'),
                                    max: formatNumber(maxAccelerator ?? '', {
                                      rounding: 'floor',
                                    }),
                                  }),
                                },
                                {
                                  validator: async (
                                    _rule: any,
                                    value: number,
                                  ) => {
                                    if (
                                      _.endsWith(
                                        currentAcceleratorType,
                                        'shares',
                                      ) &&
                                      form.getFieldValue('cluster_size') >= 2 &&
                                      value % 1 !== 0
                                    ) {
                                      return Promise.reject(
                                        t(
                                          'session.launcher.OnlyAllowsDiscreteNumberByClusterSize',
                                        ),
                                      );
                                    } else {
                                      return Promise.resolve();
                                    }
                                  },
                                },
                                {
                                  validator: async (
                                    _rule: any,
                                    value: number,
                                  ) => {
                                    if (
                                      _.isNumber(currentAcceleratorStep) &&
                                      ![0, currentAcceleratorStep].includes(
                                        _.round(
                                          value % currentAcceleratorStep,
                                          5,
                                        ),
                                      )
                                    ) {
                                      return Promise.reject(
                                        t(
                                          'session.launcher.OnlyAllowsDiscreteNumberByQuantumSize',
                                          {
                                            stepSize: currentAcceleratorStep,
                                          },
                                        ),
                                      );
                                    } else {
                                      return Promise.resolve();
                                    }
                                  },
                                },
                                {
                                  warningOnly: true,
                                  validator: async (
                                    _rule: any,
                                    value: number,
                                  ) => {
                                    if (
                                      _.isNumber(
                                        resourceLimits.accelerators[
                                          currentAcceleratorType
                                        ]?.min,
                                      ) &&
                                      _.isNumber(
                                        resourceLimits.accelerators[
                                          currentAcceleratorType
                                        ]?.max,
                                      ) &&
                                      isMinOversMaxValue(
                                        resourceLimits.accelerators[
                                          currentAcceleratorType
                                        ]?.min,
                                        resourceLimits.accelerators[
                                          currentAcceleratorType
                                        ]?.max,
                                      )
                                    ) {
                                      return Promise.reject(
                                        t(
                                          'session.launcher.InsufficientAllocationOfResourcesWarning',
                                        ),
                                      );
                                    }
                                    if (showRemainingWarning) {
                                      if (
                                        _.isNumber(
                                          remaining.accelerators[
                                            currentAcceleratorType
                                          ],
                                        ) &&
                                        value >
                                          remaining.accelerators[
                                            currentAcceleratorType
                                          ]
                                      ) {
                                        return Promise.reject(
                                          t(
                                            'session.launcher.EnqueueComputeSessionWarning',
                                          ),
                                        );
                                      }
                                    }
                                    return Promise.resolve();
                                  },
                                },
                                {
                                  warningOnly: true,
                                  validator: async (_rule, _value) => {
                                    if (isUniqueType) {
                                      return Promise.reject(
                                        t(
                                          'session.launcher.CurrentAcceleratorTypeAllowsMaxOne',
                                          {
                                            accelerator: currentAcceleratorType,
                                          },
                                        ),
                                      );
                                    }
                                    return Promise.resolve();
                                  },
                                },
                                ...(extraAcceleratorRulesTarget ===
                                'accelerator'
                                  ? (extraAcceleratorRules ?? [])
                                  : []),
                              ]
                        }
                      >
                        <InputNumberWithSlider
                          inputContainerMinWidth={190}
                          sliderProps={{
                            marks: {
                              0: 0,
                              // remaining mark code should be located before max mark code to prevent overlapping when it is same value
                              ...(adjustedRemainingMarkValue &&
                              showRemainingWarning
                                ? {
                                    [adjustedRemainingMarkValue]: null,
                                  }
                                : {}),
                              ...(_.isNumber(
                                resourceLimits.accelerators[
                                  currentAcceleratorType
                                ]?.max,
                              )
                                ? {
                                    // @ts-ignore
                                    [resourceLimits.accelerators[
                                      currentAcceleratorType
                                    ]?.max]: formatNumber(
                                      resourceLimits.accelerators[
                                        currentAcceleratorType
                                      ]!.max!,
                                      { rounding: 'floor' },
                                    ),
                                  }
                                : {}),
                              ...(isUniqueType ? { 1: 1 } : {}),
                            },
                            tooltip: {
                              formatter: (value = 0) => {
                                return `${formatNumber(value)} ${mergedResourceSlots?.[currentAcceleratorType]?.display_unit || ''}`;
                              },
                              open:
                                supportedAcceleratorTypesInRGByImage?.length ===
                                0
                                  ? false
                                  : undefined,
                            },
                          }}
                          disabled={
                            supportedAcceleratorTypesInRGByImage?.length === 0
                          }
                          disableMode={isUnifiedType ? 'empty' : 'normal'}
                          min={0}
                          max={
                            // Unique type should only allow 0 or 1
                            isUniqueType
                              ? 1
                              : resourceLimits.accelerators[
                                  currentAcceleratorType
                                ]?.max
                          }
                          step={currentAcceleratorStep}
                          onChange={(value) => {
                            runRule({
                              type: 'user.setResource',
                              field: 'accelerator',
                              value,
                            });
                          }}
                          inputNumberProps={{
                            addonAfter:
                              (supportedAcceleratorTypesInRGByImage?.length ??
                                0) > 0 ? (
                                <Form.Item
                                  noStyle
                                  name={['resource', 'acceleratorType']}
                                  initialValue={_.first(
                                    _.keys(acceleratorSlotsInRG),
                                  )}
                                  // Several supported types leave the choice to
                                  // the user; the data effect re-runs this.
                                  rules={[
                                    {
                                      validator: async (
                                        _rule,
                                        value: string,
                                      ) => {
                                        if (
                                          acceleratorTypeErrorTarget(
                                            value,
                                            currentAllocationPreset,
                                            ruleContext,
                                            supportedAcceleratorTypesInRGByImage,
                                          ) === 'type'
                                        ) {
                                          return Promise.reject(
                                            t(
                                              'session.launcher.AcceleratorTypeNotSupportedByImage',
                                              {
                                                type:
                                                  mergedResourceSlots?.[value]
                                                    ?.human_readable_name ||
                                                  value,
                                              },
                                            ),
                                          );
                                        }
                                      },
                                    },
                                  ]}
                                >
                                  <BAISelect
                                    // In an InputGroup the trigger resolves to
                                    // width:100%; size it to content, bounded,
                                    // so the number field keeps the row.
                                    style={{
                                      flex: '0 0 auto',
                                      width: 'auto',
                                      maxWidth: 100,
                                    }}
                                    autoSelectOption
                                    tabIndex={-1}
                                    suffixIcon={
                                      _.size(acceleratorSlotsInRG) > 1
                                        ? undefined
                                        : null
                                    }
                                    popupMatchSelectWidth={false}
                                    options={_.map(
                                      acceleratorSlotsInRG,
                                      (_value, name) => {
                                        return {
                                          value: name,
                                          label:
                                            mergedResourceSlots?.[name]
                                              ?.display_unit || 'UNIT',
                                          disabled: _.includes(
                                            supportedAcceleratorTypesInRGByImage,
                                            name,
                                          )
                                            ? false
                                            : {
                                                reason: t(
                                                  'session.launcher.AcceleratorNotSupportedByImage',
                                                ),
                                              },
                                        };
                                      },
                                    )}
                                    onChange={(nextType: string) => {
                                      runRule({
                                        type: 'user.setAcceleratorType',
                                        next: nextType,
                                        prev: currentAcceleratorType,
                                      });
                                    }}
                                  />
                                </Form.Item>
                              ) : undefined,
                          }}
                        />
                      </Form.Item>
                    );
                  }}
                </Form.Item>
              </>
            );
          }}
        </Form.Item>
      </Card>
      {/* TODO: Support cluster mode */}
      {enableAgentSelect && (
        <Form.Item
          label={t('session.launcher.SelectAgent')}
          required
          tooltip={<Trans i18nKey={'session.launcher.DescSelectAgent'} />}
        >
          <BAIFlex gap={'xs'}>
            <Suspense>
              <Form.Item required noStyle style={{ flex: 1 }} name="agent">
                <AgentSelect
                  resourceGroup={currentResourceGroupInForm}
                  fetchKey={agentFetchKey}
                  mode="multiple"
                  fallbackToAuto
                  labelRender={({ label, value }) => {
                    return value === 'auto' ? label : value;
                  }}
                ></AgentSelect>
              </Form.Item>
            </Suspense>
            <Form.Item noStyle>
              {/* MAPPING §3.3: icon-only, no children -> `IconButton`, whose
                  required `label` finally names this refresh control. */}
              <IconButton
                isLoading={isPendingAgentList}
                onClick={() => {
                  startAgentListTransition(() => updateAgentFetchKey());
                }}
                icon={<RotateCw size="1em" />}
                label={t('button.Refresh')}
                tooltip={t('button.Refresh')}
              />
            </Form.Item>
          </BAIFlex>
        </Form.Item>
      )}
      {!hideClusterFormItems && (
        <Form.Item label={t('session.launcher.ClusterMode')} required>
          <VStack gap={5} align="stretch">
            <Form.Item name={'cluster_mode'} required noStyle>
              <ClusterModeSegmented
                label={t('session.launcher.ClusterMode')}
                onValueChange={() => {
                  form.validateFields().catch(() => {});
                }}
                items={[
                  {
                    value: 'multi-node',
                    label: t('session.launcher.MultiNode'),
                    tooltip: (
                      <Trans i18nKey={'session.launcher.DescMultiNode'} />
                    ),
                  },
                  {
                    value: 'single-node',
                    label: t('session.launcher.SingleNode'),
                    tooltip: (
                      <Trans i18nKey={'session.launcher.DescSingleNode'} />
                    ),
                  },
                ]}
              />
            </Form.Item>
            <>
              <Form.Item
                noStyle
                shouldUpdate={(prev, next) =>
                  prev.cluster_mode !== next.cluster_mode ||
                  prev.cluster_size !== next.cluster_size ||
                  prev.resource?.cpu !== next.resource?.cpu ||
                  prev.resource?.mem !== next.resource?.mem ||
                  prev.resource?.accelerator !== next.resource?.accelerator ||
                  prev.resource?.acceleratorType !==
                    next.resource?.acceleratorType
                }
              >
                {() => {
                  const derivedClusterSizeMaxLimit =
                    resourcePolicy?.maxContainersPerSession ?? undefined;

                  const clusterUnit =
                    form.getFieldValue('cluster_mode') === 'single-node'
                      ? t('session.launcher.Container')
                      : t('session.launcher.Node');

                  // Calculate max cluster size that can start immediately
                  // based on current resource allocation and remaining resources
                  const currentResource = form.getFieldValue('resource');
                  const maxClusterCandidates: number[] = [];
                  if (
                    Number.isFinite(remaining.cpu) &&
                    currentResource?.cpu > 0
                  ) {
                    maxClusterCandidates.push(
                      Math.floor(remaining.cpu! / currentResource.cpu),
                    );
                  }
                  if (Number.isFinite(remaining.mem) && currentResource?.mem) {
                    const memBytes =
                      convertToBinaryUnit(currentResource.mem, '')?.number || 0;
                    if (memBytes > 0) {
                      maxClusterCandidates.push(
                        Math.floor(remaining.mem! / memBytes),
                      );
                    }
                  }
                  const accelType = currentResource?.acceleratorType;
                  const accelValue = currentResource?.accelerator || 0;
                  if (
                    accelType &&
                    accelValue > 0 &&
                    Number.isFinite(remaining.accelerators[accelType])
                  ) {
                    maxClusterCandidates.push(
                      Math.floor(
                        remaining.accelerators[accelType]! / accelValue,
                      ),
                    );
                  }
                  const maxImmediateClusterSize =
                    maxClusterCandidates.length > 0
                      ? _.min(maxClusterCandidates)
                      : undefined;

                  // Use resource-aware remaining mark instead of raw remaining.cpu
                  // Clamp to slider max so the mark doesn't render outside the range
                  const remainingMarkValue =
                    _.isNumber(maxImmediateClusterSize) &&
                    maxImmediateClusterSize >= 1
                      ? _.isNumber(derivedClusterSizeMaxLimit)
                        ? Math.min(
                            maxImmediateClusterSize,
                            derivedClusterSizeMaxLimit,
                          )
                        : maxImmediateClusterSize
                      : undefined;

                  return (
                    <Form.Item
                      name={'cluster_size'}
                      noStyle
                      required
                      dependencies={[
                        ['resource', 'cpu'],
                        ['resource', 'mem'],
                        ['resource', 'accelerator'],
                        ['resource', 'acceleratorType'],
                      ]}
                      rules={[
                        {
                          warningOnly: true,
                          validator: async (_rule, value: number) => {
                            if (
                              form.getFieldValue('cluster_mode') ===
                                'multi-node' &&
                              value === 1
                            ) {
                              return Promise.reject(
                                t(
                                  'session.launcher.ClusterSizeOneMultiNodeConvertInfo',
                                ),
                              );
                            }
                            return Promise.resolve();
                          },
                        },
                        {
                          warningOnly: true,
                          validator: async (_rule, value: number) => {
                            if (showRemainingWarning && value > 1) {
                              if (
                                _.isNumber(maxImmediateClusterSize) &&
                                maxImmediateClusterSize >= 1 &&
                                value > maxImmediateClusterSize
                              ) {
                                return Promise.reject(
                                  t(
                                    'session.launcher.ClusterSizeExceedsImmediateCapacity',
                                    {
                                      maxClusterSize: maxImmediateClusterSize,
                                      unit: clusterUnit,
                                    },
                                  ),
                                );
                              }
                            }
                            return Promise.resolve();
                          },
                        },
                      ]}
                    >
                      <InputNumberWithSlider
                        inputContainerMinWidth={190}
                        min={1}
                        step={1}
                        // TODO: max cluster size
                        max={
                          _.isNumber(derivedClusterSizeMaxLimit)
                            ? derivedClusterSizeMaxLimit
                            : undefined
                        }
                        disabled={derivedClusterSizeMaxLimit === 1}
                        sliderProps={{
                          marks: {
                            1: '1',
                            // remaining mark code should be located before max mark code to prevent overlapping when it is same value
                            ...(remainingMarkValue && showRemainingWarning
                              ? {
                                  [remainingMarkValue]: null,
                                }
                              : {}),
                            ...(_.isNumber(derivedClusterSizeMaxLimit)
                              ? {
                                  [derivedClusterSizeMaxLimit]:
                                    derivedClusterSizeMaxLimit,
                                }
                              : {}),
                          },
                          tooltip: {
                            formatter: (value = 0) => {
                              return `${value} ${clusterUnit}`;
                            },
                          },
                        }}
                        inputNumberProps={{
                          suffix: clusterUnit,
                        }}
                      />
                    </Form.Item>
                  );
                }}
              </Form.Item>
            </>
          </VStack>
        </Form.Item>
      )}
    </>
  );
};

export default ResourceAllocationFormItems;

export const getAllocatablePresetIds = (
  presets: Array<ResourcePreset> | undefined,
  resourceLimits: MergedResourceLimits,
  currentImage: Image | undefined,
  // Slots the resource group's agents provide; `undefined` skips the check.
  slotNamesInRG?: string[],
  slots?: RuleContext['slots'],
) => {
  const currentImageAcceleratorLimits =
    getImageAcceleratorLimits(currentImage) ?? [];

  const bySliderLimit = _.filter(presets, (preset) => {
    // A slot the group lacks is not "no limit": the session could never get it.
    if (
      slotNamesInRG &&
      getUnavailableSlotNames(preset.resource_slots, slotNamesInRG).length > 0
    ) {
      return false;
    }
    // After allow pending session, we don't need to check allocatable field.
    // if (_.has(preset, 'allocatable')) {
    //   return !!preset.allocatable;
    // }

    const shmemMax = resourceLimits.shmem?.max;
    // A byte count, 0 meaning automatic.
    if (
      shmemMax &&
      Number(preset.shared_memory) > 0 &&
      compareNumberWithUnits(preset.shared_memory as string, shmemMax) > 0
    ) {
      return false;
    }

    // Check if all resource slots in the preset are less than or equal to resourceLimits
    // Be careful with the type of values in resourceLimits, they are string or number
    return _.every(preset.resource_slots, (_value, key) => {
      if (key === 'mem') {
        // if mem resource limit is not defined, it is UNLIMITED
        const isNoLimit = typeof resourceLimits[key]?.max !== 'string';
        return isNoLimit
          ? true
          : typeof preset.resource_slots[key] === 'string' &&
              typeof resourceLimits[key]?.max === 'string' &&
              compareNumberWithUnits(
                preset.resource_slots[key],
                resourceLimits[key]?.max,
              ) <= 0;
      } else if (key === 'shmem') {
        // checked from `shared_memory` above
        return true;
      } else if (key === 'cpu') {
        // if cpu resource limit is not defined, it is UNLIMITED
        const isNoLimit = _.isNaN(_.toNumber(resourceLimits[key]?.max));
        return isNoLimit
          ? true
          : (_.toNumber(preset.resource_slots[key]) || 0) <=
              _.toNumber(resourceLimits[key]?.max);
      } else {
        // if accelerator resource limit is not defined, it is UNLIMITED
        const isNoLimit = _.isNaN(
          _.toNumber(resourceLimits.accelerators[key]?.max),
        );
        return isNoLimit
          ? true
          : toResourceSlotAmount(key, preset.resource_slots[key] || 0, slots) <=
              _.toNumber(resourceLimits.accelerators[key]?.max);
      }
    });
  }).map((preset) => preset.id);

  const byImageAcceleratorLimits = _.filter(presets, (preset) => {
    const acceleratorResourceOfPreset = _.omitBy(
      preset.resource_slots,
      (_value, key) => NON_ACCELERATOR_SLOTS.includes(key),
    );
    if (currentImageAcceleratorLimits.length === 0) {
      // When current image doesn't require any accelerator,
      // It's available if the preset doesn't have any accelerator
      if (_.isEmpty(acceleratorResourceOfPreset)) {
        return true;
      } else {
        return false;
      }
    } else {
      // When current image requires some accelerator,
      // It's available if the preset has a required accelerator value that is larger than the current image's minimum value
      return (
        currentImageAcceleratorLimits &&
        _.some(currentImageAcceleratorLimits, (limit) => {
          return (
            limit?.key &&
            acceleratorResourceOfPreset[limit?.key] &&
            toResourceSlotAmount(
              limit.key,
              acceleratorResourceOfPreset[limit.key] as string,
              slots,
            ) >= toResourceSlotAmount(limit.key, limit.min || 0, slots)
          );
        })
      );
    }
  }).map((preset) => preset.id);
  return currentImageAcceleratorLimits.length === 0
    ? bySliderLimit
    : _.intersection(bySliderLimit, byImageAcceleratorLimits);
};
