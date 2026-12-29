/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AutoScalingRuleEditorModalCreateMutation } from '../../../__generated__/AutoScalingRuleEditorModalCreateMutation.graphql';
import {
  AutoScalingRuleEditorModalFragment$data,
  AutoScalingRuleEditorModalFragment$key,
} from '../../../__generated__/AutoScalingRuleEditorModalFragment.graphql';
import { AutoScalingRuleEditorModalPresetsQuery } from '../../../__generated__/AutoScalingRuleEditorModalPresetsQuery.graphql';
import { AutoScalingRuleEditorModalUpdateMutation } from '../../../__generated__/AutoScalingRuleEditorModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import { Form, FormInstance } from '../../../form-engine';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import AutoScalingRuleMetricPreview from './AutoScalingRuleMetricPreview';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAINumberInput,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
  type BAISelectOption,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISkeleton,
  useBAILogger,
  SIGNED_32BIT_MAX_INT,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { RefObject, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

const NIL_UUID = '00000000-0000-0000-0000-000000000000';

type ConditionMode = 'scale_in' | 'scale_out' | 'scale_in_out';

interface AutoScalingRuleEditorModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onClose' | 'onCancel'
> {
  deploymentId: string; // deployment UUID for create mutation
  autoScalingRuleFrgmt?: AutoScalingRuleEditorModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
  onComplete?: () => void;
}

type AutoScalingRuleFormValues = {
  metricPresetId?: string;
  conditionMode: ConditionMode;
  threshold?: number;
  minThreshold?: number;
  maxThreshold?: number;
  stepSize: number;
  cooldownSeconds: number;
  minReplicas?: number;
  maxReplicas?: number;
};

/**
 * Determines the initial condition mode from existing rule data.
 *
 *   maxThreshold only set → 'scale_out' (trigger when maxThreshold < metric)
 *   minThreshold only set → 'scale_in'  (trigger when metric < minThreshold)
 *   both set              → 'scale_in_out'
 */
const getInitialConditionMode = (
  rule: AutoScalingRuleEditorModalFragment$data | null | undefined,
): ConditionMode => {
  if (!rule) {
    return 'scale_out';
  }
  if (rule.minThreshold != null && rule.maxThreshold != null) {
    return 'scale_in_out';
  }
  if (rule.maxThreshold != null) {
    return 'scale_out';
  }
  return 'scale_in';
};

/**
 * Inner form content — contains the presetsQuery (which may suspend on first load)
 * and all form UI. Wrapped in a Suspense boundary by the outer modal component
 * so Suspense does not bubble up to the page-level boundary.
 */
const AutoScalingRuleEditorModalContent: React.FC<{
  autoScalingRule: AutoScalingRuleEditorModalFragment$data | null;
  formRef: RefObject<FormInstance<AutoScalingRuleFormValues>>;
  deploymentId: string;
}> = ({ autoScalingRule, formRef, deploymentId }) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();

  const { publicMetricPresets, selectedPreset: storedPreset } =
    useLazyLoadQuery<AutoScalingRuleEditorModalPresetsQuery>(
      graphql`
        query AutoScalingRuleEditorModalPresetsQuery(
          $limit: Int!
          $selectedId: UUID!
          $hasSelected: Boolean!
        ) {
          publicMetricPresets(orderBy: [{ rank: ASC }], limit: $limit) {
            items {
              entityId
              name
              targetType
              queryTemplate
              category {
                entityId
                name
              }
            }
          }
          selectedPreset: metricPreset(id: $selectedId)
            @include(if: $hasSelected) {
            entityId
            name
            queryTemplate
          }
        }
      `,
      {
        limit: CATALOG_FETCH_LIMIT,
        // The variable is required; it is not read while `hasSelected` is false.
        selectedId: autoScalingRule?.metricPresetId ?? NIL_UUID,
        hasSelected: !!autoScalingRule,
      },
    );

  // A rule reads session metrics, so only a preset that targets sessions fits.
  // `MetricPresetFilter` has no `targetType` condition.
  const presetNodes = React.useMemo(
    () =>
      _.filter(
        publicMetricPresets.items,
        (preset) => preset.targetType === 'SESSION',
      ),
    [publicMetricPresets],
  );

  const [conditionMode, setConditionMode] = useState<ConditionMode>(
    getInitialConditionMode(autoScalingRule),
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string | undefined>(
    autoScalingRule?.metricPresetId,
  );

  const selectedQueryTemplate = _.find(
    _.compact([...publicMetricPresets.items, storedPreset]),
    (preset) => preset.entityId === selectedPresetId,
  )?.queryTemplate;

  type PresetOption = {
    label: string;
    value: string;
  };

  // Group presets by category name for optgroup display.
  // Presets without a category are shown in a flat list at the end.
  const presetOptions: BAISelectOption[] = React.useMemo(() => {
    // The query is ordered by rank.
    const sorted = presetNodes;
    const withCategory = sorted.filter((p) => p.category?.name);
    const withoutCategory = sorted.filter((p) => !p.category?.name);

    const toOption = (preset: (typeof sorted)[number]): PresetOption => ({
      label: preset.name,
      value: preset.entityId,
    });

    const grouped = _.groupBy(withCategory, (p) => p.category!.name);
    const groupOptions = Object.entries(grouped).map(([catName, presets]) => ({
      label: catName,
      options: presets.map(toOption),
    }));

    const options = [...groupOptions, ...withoutCategory.map(toOption)];
    // The rule's own preset stays selectable when the page of presets or the
    // session filter leaves it out.
    return storedPreset &&
      !_.some(presetNodes, (p) => p.entityId === storedPreset.entityId)
      ? [{ label: storedPreset.name, value: storedPreset.entityId }, ...options]
      : options;
  }, [presetNodes, storedPreset]);

  // Build initial form values from existing rule data
  const getInitialValues = (): Partial<AutoScalingRuleFormValues> => {
    if (autoScalingRule) {
      const mode = getInitialConditionMode(autoScalingRule);
      // In scale_in/scale_out modes, the single `threshold` field is bound to the
      // corresponding min/max threshold from the rule.
      let threshold: number | undefined;
      if (mode === 'scale_in' && autoScalingRule.minThreshold != null) {
        threshold = Number(autoScalingRule.minThreshold);
      } else if (mode === 'scale_out' && autoScalingRule.maxThreshold != null) {
        threshold = Number(autoScalingRule.maxThreshold);
      }
      return {
        metricPresetId: autoScalingRule.metricPresetId,
        conditionMode: mode,
        threshold,
        minThreshold:
          autoScalingRule.minThreshold != null
            ? Number(autoScalingRule.minThreshold)
            : undefined,
        maxThreshold:
          autoScalingRule.maxThreshold != null
            ? Number(autoScalingRule.maxThreshold)
            : undefined,
        stepSize: Math.abs(autoScalingRule.stepSize),
        cooldownSeconds: autoScalingRule.cooldownSeconds,
        minReplicas: autoScalingRule.minReplicas ?? undefined,
        maxReplicas: autoScalingRule.maxReplicas ?? undefined,
      };
    }
    return {
      conditionMode: 'scale_out',
      stepSize: 1,
      cooldownSeconds: 300,
      minReplicas: 0,
      maxReplicas: 5,
    };
  };

  return (
    <Form ref={formRef} layout={'vertical'} initialValues={getInitialValues()}>
      {/* Metric preset */}
      <Form.Item
        label={t('autoScalingRule.MetricPreset')}
        name="metricPresetId"
        tooltip={t('autoScalingRule.MetricPresetTooltip')}
        rules={[
          {
            required: true,
            message: t('autoScalingRule.MetricPresetRequired'),
          },
        ]}
        extra={
          selectedQueryTemplate ? (
            <AutoScalingRuleMetricPreview
              queryTemplate={selectedQueryTemplate}
              deploymentId={deploymentId}
            />
          ) : undefined
        }
      >
        <BAISelect
          aria-label={t('autoScalingRule.MetricPreset')}
          onChange={(value) => {
            setSelectedPresetId(value ?? undefined);
          }}
          placeholder={t('autoScalingRule.SelectMetricPreset')}
          notFoundContent={t('autoScalingRule.NoMetricPreset')}
          options={presetOptions}
          allowClear
        />
      </Form.Item>

      {/* Condition Mode (Scale In / Scale Out / Scale In & Out) */}
      <Form.Item
        label={t('autoScalingRule.Condition')}
        required
        tooltip={t('autoScalingRule.ConditionTooltip')}
      >
        {/* The `marginBottom` is on a wrapper because Astryx controls take no
            `style` escape hatch for layout. */}
        <div style={{ marginBottom: token('--spacing-3') }}>
          <Form.Item name={'conditionMode'} noStyle>
            <BAISegmentedControl
              aria-label={t('autoScalingRule.Condition')}
              onChange={(value) => {
                setConditionMode(value as ConditionMode);
              }}
            >
              <BAISegmentedControlItem
                value="scale_in"
                label={t('autoScalingRule.ScaleIn')}
              />
              <BAISegmentedControlItem
                value="scale_out"
                label={t('autoScalingRule.ScaleOut')}
              />
              <BAISegmentedControlItem
                value="scale_in_out"
                label={t('autoScalingRule.ScaleInAndOut')}
              />
            </BAISegmentedControl>
          </Form.Item>
        </div>

        {conditionMode === 'scale_in' && (
          <BAIFlex align="center" gap="xs">
            <Text style={{ flexShrink: 0 }}>
              {t('autoScalingRule.Metric')} {'<'}
            </Text>
            <Form.Item
              name={'threshold'}
              noStyle
              rules={[
                {
                  required: true,
                  message: t('autoScalingRule.ThresholdRequired'),
                },
                {
                  type: 'number',
                  min: 0,
                  message: t('autoScalingRule.ThresholdMustBeNonNegative'),
                },
              ]}
            >
              <BAINumberInput
                width="100%"
                aria-label={t('autoScalingRule.MinThreshold')}
                placeholder={t('autoScalingRule.MinThreshold')}
                min={0}
              />
            </Form.Item>
          </BAIFlex>
        )}

        {conditionMode === 'scale_out' && (
          <BAIFlex align="center" gap="xs">
            <Form.Item
              name={'threshold'}
              noStyle
              rules={[
                {
                  required: true,
                  message: t('autoScalingRule.ThresholdRequired'),
                },
                {
                  type: 'number',
                  min: 0,
                  message: t('autoScalingRule.ThresholdMustBeNonNegative'),
                },
              ]}
            >
              <BAINumberInput
                width="100%"
                aria-label={t('autoScalingRule.MaxThreshold')}
                placeholder={t('autoScalingRule.MaxThreshold')}
                min={0}
              />
            </Form.Item>
            <Text style={{ flexShrink: 0 }}>
              {'<'} {t('autoScalingRule.Metric')}
            </Text>
          </BAIFlex>
        )}

        {conditionMode === 'scale_in_out' && (
          <BAIFlex direction="column" gap={'xs'} align="stretch">
            <BAIFlex align="center" gap="xs">
              <Text style={{ flexShrink: 0 }}>
                {t('autoScalingRule.Metric')} {'<'}
              </Text>
              <Form.Item
                name={'minThreshold'}
                noStyle
                rules={[
                  {
                    required: true,
                    message: t('autoScalingRule.MinThresholdRequired'),
                  },
                  {
                    type: 'number',
                    min: 0,
                    message: t('autoScalingRule.ThresholdMustBeNonNegative'),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('autoScalingRule.MinThreshold')}
                  placeholder={t('autoScalingRule.MinThreshold')}
                  min={0}
                />
              </Form.Item>
            </BAIFlex>
            <BAIFlex align="center" gap="xs">
              <Form.Item
                name={'maxThreshold'}
                noStyle
                dependencies={['minThreshold']}
                rules={[
                  {
                    required: true,
                    message: t('autoScalingRule.MaxThresholdRequired'),
                  },
                  {
                    type: 'number',
                    min: 0,
                    message: t('autoScalingRule.ThresholdMustBeNonNegative'),
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const min = getFieldValue('minThreshold');
                      if (min != null && value != null && min >= value) {
                        return Promise.reject(
                          new Error(t('autoScalingRule.MinMustBeLessThanMax')),
                        );
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('autoScalingRule.MaxThreshold')}
                  placeholder={t('autoScalingRule.MaxThreshold')}
                  min={0}
                />
              </Form.Item>
              <Text style={{ flexShrink: 0 }}>
                {'<'} {t('autoScalingRule.Metric')}
              </Text>
            </BAIFlex>
          </BAIFlex>
        )}
      </Form.Item>

      {/* Step Size */}
      {/* PILOT-DECISION: antd `InputNumber prefix` (the ±/+/− sign) has no
          `NumberInput` destination — `startIcon` takes an icon COMPONENT, not
          text (MAPPING §3.17). The sign moves next to the field as its own
          `Text`, the same shape the threshold rows above already use, so the
          information stays on screen without a per-component CSS block. The
          field's `name`/`rules` move to a `noStyle` inner item (antd's own
          pattern for a decorated control, already used by Condition above);
          errors still surface on the outer item through `NoStyleItemContext`. */}
      <Form.Item
        label={t('autoScalingRule.StepSize')}
        required
        tooltip={t('autoScalingRule.StepSizeTooltip')}
      >
        <BAIFlex align="center" gap="xs">
          <Text color="secondary" style={{ flexShrink: 0 }}>
            {conditionMode === 'scale_in_out'
              ? '±'
              : conditionMode === 'scale_out'
                ? '+'
                : '−'}
          </Text>
          <Form.Item
            name={'stepSize'}
            noStyle
            rules={[
              { required: true },
              {
                type: 'number',
                min: 1,
                max: SIGNED_32BIT_MAX_INT,
              },
              {
                validator: (_, value) => {
                  if (value % 1 !== 0) {
                    return Promise.reject(
                      new Error(t('error.OnlyPositiveIntegersAreAllowed')),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <BAINumberInput
              width="100%"
              aria-label={t('autoScalingRule.StepSize')}
              min={1}
              step={1}
            />
          </Form.Item>
        </BAIFlex>
      </Form.Item>

      {/* Cooldown Sec. */}
      <Form.Item
        label={t('autoScalingRule.CoolDownSeconds')}
        name={'cooldownSeconds'}
        tooltip={t('autoScalingRule.CoolDownTooltip')}
        rules={[
          { required: true },
          {
            type: 'number',
            min: 1,
          },
          {
            validator: (_, value) => {
              if (value % 1 !== 0) {
                return Promise.reject(
                  new Error(t('error.OnlyPositiveIntegersAreAllowed')),
                );
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        {/* antd `InputNumber suffix` (a unit string) -> `NumberInput units`
            (MAPPING §3.17 — the one place Astryx is better than antd here). */}
        <BAINumberInput
          width="100%"
          aria-label={t('autoScalingRule.CoolDownSeconds')}
          min={1}
          step={1}
          units={t('autoScalingRule.Seconds')}
        />
      </Form.Item>

      {/* Min Replicas */}
      <Form.Item
        label={t('autoScalingRule.MinReplicas')}
        name={'minReplicas'}
        tooltip={t('autoScalingRule.MinReplicasTooltip')}
        rules={[
          {
            min: 0,
            max: SIGNED_32BIT_MAX_INT,
            type: 'number',
          },
          {
            validator: (_, value) => {
              if (value != null && value % 1 !== 0) {
                return Promise.reject(
                  new Error(t('error.OnlyPositiveIntegersAreAllowed')),
                );
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <BAINumberInput
          width="100%"
          aria-label={t('autoScalingRule.MinReplicas')}
          min={0}
          max={SIGNED_32BIT_MAX_INT}
        />
      </Form.Item>

      {/* Max Replicas */}
      <Form.Item
        label={t('autoScalingRule.MaxReplicas')}
        name={'maxReplicas'}
        tooltip={t('autoScalingRule.MaxReplicasTooltip')}
        dependencies={['minReplicas']}
        rules={[
          {
            min: 0,
            max: SIGNED_32BIT_MAX_INT,
            type: 'number',
          },
          ({ getFieldValue }) => ({
            validator(_, value) {
              const min = getFieldValue('minReplicas');
              if (min != null && value != null && min > value) {
                return Promise.reject(
                  new Error(t('autoScalingRule.MinReplicasMustNotExceedMax')),
                );
              }
              return Promise.resolve();
            },
          }),
          {
            validator: (_, value) => {
              if (value != null && value % 1 !== 0) {
                return Promise.reject(
                  new Error(t('error.OnlyPositiveIntegersAreAllowed')),
                );
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <BAINumberInput
          width="100%"
          aria-label={t('autoScalingRule.MaxReplicas')}
          min={0}
          max={SIGNED_32BIT_MAX_INT}
        />
      </Form.Item>
    </Form>
  );
};

const AutoScalingRuleEditorModal: React.FC<AutoScalingRuleEditorModalProps> = ({
  onRequestClose,
  onComplete,
  deploymentId,
  autoScalingRuleFrgmt,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();

  const autoScalingRule = useFragment(
    graphql`
      fragment AutoScalingRuleEditorModalFragment on DeploymentAutoScalingRule {
        id
        fieldId
        metricPresetId
        minThreshold
        maxThreshold
        stepSize
        cooldownSeconds
        minReplicas
        maxReplicas
      }
    `,
    autoScalingRuleFrgmt ?? null,
  );

  const formRef = useRef<FormInstance<AutoScalingRuleFormValues>>(null);

  const [commitCreateMutation, isInflightCreate] =
    useMutation<AutoScalingRuleEditorModalCreateMutation>(graphql`
      mutation AutoScalingRuleEditorModalCreateMutation(
        $deploymentId: UUID!
        $input: CreateDeploymentAutoScalingRuleInput!
      ) {
        createDeploymentAutoScalingRule(
          deploymentId: $deploymentId
          input: $input
        ) {
          id
          metricPresetId
          minThreshold
          maxThreshold
          stepSize
          cooldownSeconds
          minReplicas
          maxReplicas
        }
      }
    `);

  const [commitUpdateMutation, isInflightUpdate] =
    useMutation<AutoScalingRuleEditorModalUpdateMutation>(graphql`
      mutation AutoScalingRuleEditorModalUpdateMutation(
        $id: UUID!
        $input: UpdateDeploymentAutoScalingRuleInput!
      ) {
        updateDeploymentAutoScalingRule(id: $id, input: $input) {
          id
          metricPresetId
          minThreshold
          maxThreshold
          stepSize
          cooldownSeconds
          minReplicas
          maxReplicas
        }
      }
    `);

  const handleOk = () => {
    return formRef.current
      ?.validateFields()
      .then((values) => {
        // Compute minThreshold / maxThreshold based on condition mode
        let minThreshold: number | null = null;
        let maxThreshold: number | null = null;

        if (values.conditionMode === 'scale_in_out') {
          minThreshold = values.minThreshold ?? null;
          maxThreshold = values.maxThreshold ?? null;
        } else if (values.conditionMode === 'scale_in') {
          // Metric < minThreshold
          minThreshold = values.threshold ?? null;
        } else {
          // 'scale_out': maxThreshold < Metric
          maxThreshold = values.threshold ?? null;
        }

        const metricPresetId = values.metricPresetId;
        if (!metricPresetId) return;

        if (autoScalingRule) {
          // Update existing rule. A field sent as null is cleared, so the
          // threshold of a mode the rule left is cleared with it.
          commitUpdateMutation({
            variables: {
              id: autoScalingRule.fieldId,
              input: {
                metricPresetId,
                minThreshold:
                  minThreshold != null ? String(minThreshold) : null,
                maxThreshold:
                  maxThreshold != null ? String(maxThreshold) : null,
                stepSize: values.stepSize,
                cooldownSeconds: values.cooldownSeconds,
                minReplicas: values.minReplicas ?? null,
                maxReplicas: values.maxReplicas ?? null,
              },
            },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                const errorMsgList = _.map(errors, (error) => error.message);
                for (const error of errorMsgList) {
                  message.error(error);
                }
                // Keep modal open so the user can correct the input and retry
                return;
              }
              message.success(t('autoScalingRule.SuccessfullyUpdated'));
              onComplete?.();
              onRequestClose(true);
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
              // Keep modal open so the user can correct the input and retry
            },
          });
        } else {
          // Create new rule
          commitCreateMutation({
            variables: {
              deploymentId,
              input: {
                metricPresetId,
                minThreshold:
                  minThreshold != null ? String(minThreshold) : null,
                maxThreshold:
                  maxThreshold != null ? String(maxThreshold) : null,
                stepSize: values.stepSize,
                cooldownSeconds: values.cooldownSeconds,
                minReplicas: values.minReplicas ?? null,
                maxReplicas: values.maxReplicas ?? null,
              },
            },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                const errorMsgList = _.map(errors, (error) => error.message);
                for (const error of errorMsgList) {
                  message.error(error);
                }
                // Keep modal open so the user can correct the input and retry
                return;
              }
              message.success(t('autoScalingRule.SuccessfullyCreated'));
              onComplete?.();
              onRequestClose(true);
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
              // Keep modal open so the user can correct the input and retry
            },
          });
        }
      })
      .catch((err) => {
        logger.error(err);
      });
  };

  const handleCancel = () => {
    onRequestClose(false);
  };

  return (
    <BAIModal
      {...baiModalProps}
      onOk={handleOk}
      onCancel={handleCancel}
      centered
      title={
        autoScalingRule
          ? t('autoScalingRule.EditAutoScalingRule')
          : t('autoScalingRule.AddAutoScalingRule')
      }
      confirmLoading={isInflightCreate || isInflightUpdate}
    >
      <ErrorBoundary
        // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
        fallback={null}
      >
        <React.Suspense fallback={<BAISkeleton rows={6} />}>
          <AutoScalingRuleEditorModalContent
            deploymentId={deploymentId}
            autoScalingRule={autoScalingRule ?? null}
            formRef={
              formRef as RefObject<FormInstance<AutoScalingRuleFormValues>>
            }
          />
        </React.Suspense>
      </ErrorBoundary>
    </BAIModal>
  );
};

export default AutoScalingRuleEditorModal;
